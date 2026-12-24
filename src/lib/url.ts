import { z } from "zod";

export type ParsedUrl =
	| { ok: true; url: string }
	| { ok: false; error: string };

const SCHEME = /^([a-z][a-z0-9+.-]*):/i;
const HOST_WITH_PORT = /^[a-z0-9.-]+:\d+(\/|$)/i;

export function parseWebUrl(input: string): ParsedUrl {
	const text = input.trim();
	if (!text) return { ok: false, error: "enter a URL" };

	const scheme = HOST_WITH_PORT.test(text)
		? undefined
		: SCHEME.exec(text)?.[1]?.toLowerCase();
	if (scheme && scheme !== "http" && scheme !== "https") {
		const looksMistyped = /^h?t+p?s?$/.test(scheme) || text.includes("://");
		return {
			ok: false,
			error: looksMistyped
				? "invalid URL — did you mean https://?"
				: "only http and https URLs work here",
		};
	}

	const url = URL.parse(scheme ? text : `https://${text}`);
	if (!url || !isPublicLookingHost(url.hostname)) {
		return { ok: false, error: "invalid URL — check the address" };
	}
	return { ok: true, url: url.href };
}

function isPublicLookingHost(hostname: string): boolean {
	return hostname === "localhost" || /^[^.]+(\.[^.]+)+$/.test(hostname);
}

export const webUrlSchema = z.string().transform((value, context) => {
	const parsed = parseWebUrl(value);
	if (parsed.ok) return parsed.url;
	context.addIssue({ code: "custom", message: parsed.error });
	return z.NEVER;
});

export function hostOf(url: string): string {
	return new URL(url).hostname.replace(/^www\./, "");
}

export function displayUrl(url: string): string {
	const parsed = new URL(url);
	return `${parsed.host.replace(/^www\./, "")}${parsed.pathname}${parsed.search}`.replace(
		/\/$/,
		"",
	);
}
