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
	referrer: string | null;
	country: string | null;
	device: Device;
};

export function readVisit(request: Request): Visit {
	const headers = request.headers;
	const userAgent = headers.get("user-agent") ?? "";
	const referer = URL.parse(headers.get("referer") ?? "");
	const isInternal = referer?.host === new URL(request.url).host;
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
		referrer:
			referer && !isInternal ? referer.hostname.replace(/^www\./, "") : null,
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
