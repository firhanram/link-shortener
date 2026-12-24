import { guessIcon } from "#/lib/icon-guess";
import { displayUrl, parseWebUrl } from "#/lib/url";

const PROFILE_URLS: Record<string, (handle: string) => string> = {
	github: (handle) => `https://github.com/${handle}`,
	gitlab: (handle) => `https://gitlab.com/${handle}`,
	twitter: (handle) => `https://x.com/${handle}`,
	linkedin: (handle) => `https://www.linkedin.com/in/${handle}`,
	youtube: (handle) => `https://www.youtube.com/@${handle}`,
	instagram: (handle) => `https://www.instagram.com/${handle}`,
	facebook: (handle) => `https://www.facebook.com/${handle}`,
	twitch: (handle) => `https://www.twitch.tv/${handle}`,
	dribbble: (handle) => `https://dribbble.com/${handle}`,
};

const EMAIL = /^[^\s@/]+@[^\s@/]+\.[^\s@/]+$/;
const HANDLE = /^@?[\w-][\w.-]*$/;

export type ResolvedSocial =
	| { ok: true; url: string; label: string; icon: string }
	| { ok: false; error: string };

// A handle only becomes a link when its icon says which site it belongs to.
export function resolveSocial(
	value: string,
	icon: string | null,
): ResolvedSocial {
	const text = value.trim();
	if (EMAIL.test(text)) {
		return {
			ok: true,
			url: `mailto:${text}`,
			label: text,
			icon: icon ?? "mail",
		};
	}
	const profileUrl = icon ? PROFILE_URLS[icon] : undefined;
	if (profileUrl && HANDLE.test(text)) {
		const handle = text.replace(/^@/, "");
		return { ok: true, url: profileUrl(handle), label: text, icon: icon ?? "" };
	}
	if (!text.includes(".")) {
		return {
			ok: false,
			error: "paste a URL or email, or pick a social icon to use a handle",
		};
	}
	const parsed = parseWebUrl(text);
	if (!parsed.ok) return parsed;
	const guessed = guessIcon(parsed.url);
	const isProfile = guessed in PROFILE_URLS;
	const lastSegment = new URL(parsed.url).pathname
		.split("/")
		.filter(Boolean)
		.at(-1);
	return {
		ok: true,
		url: parsed.url,
		label:
			isProfile && lastSegment
				? decodeURIComponent(lastSegment)
				: displayUrl(parsed.url),
		icon: icon ?? guessed,
	};
}
