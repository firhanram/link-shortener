// Android apps send their package name as the referrer host.
const KNOWN_SOURCES: { name: string; hosts: string[] }[] = [
	{
		name: "linkedin",
		hosts: ["linkedin.com", "lnkd.in", "com.linkedin.android"],
	},
	{
		name: "threads",
		hosts: ["threads.net", "threads.com", "com.instagram.barcelona"],
	},
	{ name: "instagram", hosts: ["instagram.com", "com.instagram.android"] },
	{
		name: "messenger",
		hosts: ["messenger.com", "m.me", "com.facebook.orca"],
	},
	{
		name: "facebook",
		hosts: ["facebook.com", "fb.com", "fb.me", "com.facebook.katana"],
	},
	{ name: "x", hosts: ["x.com", "t.co", "twitter.com", "com.twitter.android"] },
	{ name: "whatsapp", hosts: ["whatsapp.com", "wa.me", "com.whatsapp"] },
	{
		name: "telegram",
		hosts: ["telegram.org", "t.me", "org.telegram.messenger"],
	},
	{ name: "tiktok", hosts: ["tiktok.com", "com.zhiliaoapp.musically"] },
	{
		name: "youtube",
		hosts: ["youtube.com", "youtu.be", "com.google.android.youtube"],
	},
	{ name: "gmail", hosts: ["mail.google.com", "com.google.android.gm"] },
	{ name: "github", hosts: ["github.com", "com.github.android"] },
	{ name: "reddit", hosts: ["reddit.com", "com.reddit.frontpage"] },
	{ name: "discord", hosts: ["discord.com", "com.discord"] },
	{ name: "slack", hosts: ["slack.com", "com.slack"] },
	{ name: "pinterest", hosts: ["pinterest.com", "pin.it", "com.pinterest"] },
	{ name: "snapchat", hosts: ["snapchat.com", "com.snapchat.android"] },
];

const TAG_ALIASES: Record<string, string> = {
	twitter: "x",
	ig: "instagram",
	fb: "facebook",
	wa: "whatsapp",
};

const IN_APP_BROWSERS: [RegExp, string][] = [
	[/LinkedInApp/i, "linkedin"],
	[/\bBarcelona\b/, "threads"],
	[/\bInstagram\b/i, "instagram"],
	[/FBAN\/Messenger|FB_IAB\/(Messenger|Orca)/i, "messenger"],
	[/FBAN|FBAV|FB_IAB/, "facebook"],
	[/musical_ly/i, "tiktok"],
	[/\bTwitter/i, "x"],
	[/\bSnapchat\b/i, "snapchat"],
	[/\bPinterest\b/i, "pinterest"],
];

export function appFromUserAgent(userAgent: string): string | null {
	return IN_APP_BROWSERS.find(([app]) => app.test(userAgent))?.[1] ?? null;
}

export function parseTag(value: string | null): string | null {
	const tag = value?.trim().toLowerCase().replace(/\s+/g, "-") ?? "";
	return /^[a-z0-9][a-z0-9._-]{0,99}$/.test(tag) ? tag : null;
}

export function sourceName(source: string): string {
	const known = KNOWN_SOURCES.find(
		({ name, hosts }) =>
			source === name ||
			hosts.some((host) => source === host || source.endsWith(`.${host}`)),
	);
	if (known) return known.name;
	if (/(^|\.)google\.[a-z.]+$/.test(source)) return "google";
	return TAG_ALIASES[source] ?? source;
}
