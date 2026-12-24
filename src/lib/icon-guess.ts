const BY_HOST: [RegExp, string][] = [
	[/(^|\.)github\.com$/, "github"],
	[/(^|\.)gitlab\.com$/, "gitlab"],
	[/(^|\.)linkedin\.com$/, "linkedin"],
	[/(^|\.)(x|twitter)\.com$|^t\.co$/, "twitter"],
	[/(^|\.)(youtube\.com|youtu\.be|vimeo\.com)$/, "youtube"],
	[/(^|\.)instagram\.com$/, "instagram"],
	[/(^|\.)facebook\.com$/, "facebook"],
	[/(^|\.)twitch\.tv$/, "twitch"],
	[/(^|\.)dribbble\.com$/, "dribbble"],
	[/(^|\.)figma\.com$/, "figma"],
	[/(^|\.)(spotify\.com|soundcloud\.com)$/, "music"],
	[/(^|\.)(cal\.com|calendly\.com)$/, "calendar"],
	[/(^|\.)(speakerdeck\.com|slideshare\.net)$/, "presentation"],
	[/(^|\.)(buttondown\.com|substack\.com)$/, "mail"],
	[/(^|\.)(npmjs\.com|crates\.io|pypi\.org)$/, "package"],
];

const BY_PATH: [RegExp, string][] = [
	[/\/(rss|feed)(\/|\.xml|$)|\.rss$/, "rss"],
	[/\/(blog|posts|articles|writing)(\/|$)/, "pen-line"],
	[/\.pdf$/, "file-text"],
];

export function guessIcon(url: string): string {
	if (url.startsWith("mailto:")) return "mail";
	const parsed = URL.parse(url);
	if (!parsed) return "globe";
	const path = parsed.pathname.toLowerCase();
	const match =
		BY_HOST.find(([pattern]) => pattern.test(parsed.hostname)) ??
		BY_PATH.find(([pattern]) => pattern.test(path));
	return match?.[1] ?? "globe";
}

export function guessFileIcon(contentType: string): string {
	return contentType.startsWith("image/") ? "image" : "file-text";
}
