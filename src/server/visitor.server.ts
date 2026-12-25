import { appFromUserAgent, parseSourceTag } from "#/lib/traffic-source";

// Added to the links on the bio page, so a click keeps the source that brought
// the visitor there. The browser only reports the bio page itself.
export const BIO_SOURCE_PARAM = "bio_from";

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
	country: string | null;
	device: Device;
};

export function readVisit(request: Request): Visit {
	const headers = request.headers;
	const userAgent = headers.get("user-agent") ?? "";
	const referer = URL.parse(headers.get("referer") ?? "");
	const url = new URL(request.url);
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
				? parseSourceTag(url.searchParams.get(BIO_SOURCE_PARAM))
				: (parseSourceTag(url.searchParams.get("from")) ??
					parseSourceTag(url.searchParams.get("utm_source")) ??
					referer?.hostname.replace(/^www\./, ""))) ||
			appFromUserAgent(userAgent),
		country: cf?.country ?? headers.get("cf-ipcountry"),
		device: deviceFrom(userAgent),
	};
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
