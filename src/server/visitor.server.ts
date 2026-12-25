import { appFromUserAgent, parseTag } from "#/lib/traffic-source";

// Added to the links on the bio page, so a click keeps the tags and source that
// brought the visitor there. The browser only reports the bio page itself.
const BIO_PARAMS = {
	source: "bio_from",
	medium: "bio_medium",
	campaign: "bio_campaign",
};

export type Device = "mobile" | "desktop" | "tablet";

const BOT =
	/bot|crawl|spider|slurp|preview|facebookexternalhit|whatsapp|curl|wget|python-|headless|monitor/i;

export function deviceFrom(userAgent: string): Device {
	if (/iPad|Tablet|Android(?!.*Mobile)/i.test(userAgent)) return "tablet";
	if (/Mobi|iPhone|Android/i.test(userAgent)) return "mobile";
	return "desktop";
}

export type Visit = {
	counts: boolean;
	viaBio: boolean;
	source: string | null;
	medium: string | null;
	campaign: string | null;
	country: string | null;
	device: Device;
};

export function readVisit(request: Request): Visit {
	const headers = request.headers;
	const userAgent = headers.get("user-agent") ?? "";
	const referer = URL.parse(headers.get("referer") ?? "");
	const url = new URL(request.url);
	const tag = (name: string) => parseTag(url.searchParams.get(name));
	const isInternal = referer?.host === url.host;
	const isOwnerClick =
		isInternal && /^\/+dashboard(\/|$)/i.test(referer.pathname);
	const isPrefetch = /prefetch|prerender/i.test(
		headers.get("sec-purpose") ?? headers.get("purpose") ?? "",
	);
	const cf = (request as { cf?: { country?: string } }).cf;

	return {
		counts:
			request.method === "GET" &&
			!isPrefetch &&
			!isOwnerClick &&
			userAgent !== "" &&
			!BOT.test(userAgent),
		viaBio: isInternal && !isOwnerClick,
		source:
			(isInternal
				? tag(BIO_PARAMS.source)
				: (tag("from") ??
					tag("utm_source") ??
					referer?.hostname.replace(/^www\./, ""))) ||
			appFromUserAgent(userAgent),
		medium: tag(isInternal ? BIO_PARAMS.medium : "utm_medium"),
		campaign: tag(isInternal ? BIO_PARAMS.campaign : "utm_campaign"),
		country: cf?.country ?? headers.get("cf-ipcountry"),
		device: deviceFrom(userAgent),
	};
}

export type Origin = Pick<Visit, "source" | "medium" | "campaign">;

export function bioLinkQuery({ source, medium, campaign }: Origin): string {
	const params = new URLSearchParams();
	if (source) params.set(BIO_PARAMS.source, source);
	if (medium) params.set(BIO_PARAMS.medium, medium);
	if (campaign) params.set(BIO_PARAMS.campaign, campaign);
	return params.size > 0 ? `?${params}` : "";
}

export async function visitorId(
	request: Request,
	secret: string | undefined,
): Promise<string | null> {
	if (!secret) return null;
	const encoder = new TextEncoder();
	const key = await crypto.subtle.importKey(
		"raw",
		encoder.encode(secret),
		{ name: "HMAC", hash: "SHA-256" },
		false,
		["sign"],
	);
	const ip = request.headers.get("cf-connecting-ip") ?? "local";
	const userAgent = request.headers.get("user-agent") ?? "";
	const digest = await crypto.subtle.sign(
		"HMAC",
		key,
		encoder.encode(`${ip}|${userAgent}`),
	);
	return Array.from(new Uint8Array(digest).slice(0, 12), (byte) =>
		byte.toString(16).padStart(2, "0"),
	).join("");
}
