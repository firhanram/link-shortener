type KnownSource = { name: string; group: string; hosts: string[] };

// Android apps send their package name as the referrer host.
export const KNOWN_SOURCES: KnownSource[] = [
	{
		name: "linkedin",
		group: "social",
		hosts: ["linkedin.com", "lnkd.in", "com.linkedin.android"],
	},
	{
		name: "instagram",
		group: "social",
		hosts: ["instagram.com", "com.instagram.android"],
	},
	{
		name: "threads",
		group: "social",
		hosts: ["threads.net", "threads.com", "com.instagram.barcelona"],
	},
	{
		name: "facebook",
		group: "social",
		hosts: ["facebook.com", "fb.com", "fb.me", "com.facebook.katana"],
	},
	{
		name: "x",
		group: "social",
		hosts: ["x.com", "t.co", "twitter.com", "com.twitter.android"],
	},
	{
		name: "tiktok",
		group: "social",
		hosts: ["tiktok.com", "com.zhiliaoapp.musically"],
	},
	{
		name: "youtube",
		group: "social",
		hosts: ["youtube.com", "youtu.be", "com.google.android.youtube"],
	},
	{
		name: "bluesky",
		group: "social",
		hosts: ["bsky.app", "xyz.blueskyweb.app"],
	},
	{ name: "mastodon", group: "social", hosts: ["mastodon.social"] },
	{
		name: "pinterest",
		group: "social",
		hosts: ["pinterest.com", "pin.it", "com.pinterest"],
	},
	{
		name: "snapchat",
		group: "social",
		hosts: ["snapchat.com", "com.snapchat.android"],
	},
	{
		name: "reddit",
		group: "social",
		hosts: ["reddit.com", "com.reddit.frontpage"],
	},
	{ name: "tumblr", group: "social", hosts: ["tumblr.com", "com.tumblr"] },
	{
		name: "twitch",
		group: "social",
		hosts: ["twitch.tv", "tv.twitch.android.app"],
	},
	{ name: "quora", group: "social", hosts: ["quora.com", "com.quora.android"] },
	{ name: "strava", group: "social", hosts: ["strava.com", "com.strava"] },
	{
		name: "whatsapp",
		group: "messaging",
		hosts: ["whatsapp.com", "wa.me", "com.whatsapp"],
	},
	{
		name: "telegram",
		group: "messaging",
		hosts: ["telegram.org", "t.me", "org.telegram.messenger"],
	},
	{
		name: "messenger",
		group: "messaging",
		hosts: ["messenger.com", "m.me", "com.facebook.orca"],
	},
	{
		name: "discord",
		group: "messaging",
		hosts: ["discord.com", "com.discord"],
	},
	{ name: "slack", group: "messaging", hosts: ["slack.com", "com.slack"] },
	{
		name: "teams",
		group: "messaging",
		hosts: ["teams.microsoft.com", "com.microsoft.teams"],
	},
	{
		name: "line",
		group: "messaging",
		hosts: ["line.me", "jp.naver.line.android"],
	},
	{
		name: "wechat",
		group: "messaging",
		hosts: ["weixin.qq.com", "com.tencent.mm"],
	},
	{
		name: "signal",
		group: "messaging",
		hosts: ["signal.org", "signal.me", "org.thoughtcrime.securesms"],
	},
	{
		name: "github",
		group: "work and writing",
		hosts: ["github.com", "com.github.android"],
	},
	{
		name: "medium",
		group: "work and writing",
		hosts: ["medium.com", "com.medium.reader"],
	},
	{ name: "substack", group: "work and writing", hosts: ["substack.com"] },
	{ name: "dev.to", group: "work and writing", hosts: ["dev.to"] },
	{
		name: "hackernews",
		group: "work and writing",
		hosts: ["news.ycombinator.com"],
	},
	{
		name: "producthunt",
		group: "work and writing",
		hosts: ["producthunt.com"],
	},
	{
		name: "stackoverflow",
		group: "work and writing",
		hosts: ["stackoverflow.com"],
	},
	{ name: "dribbble", group: "work and writing", hosts: ["dribbble.com"] },
	{ name: "behance", group: "work and writing", hosts: ["behance.net"] },
	{
		name: "gmail",
		group: "email and search",
		hosts: ["mail.google.com", "com.google.android.gm"],
	},
];

export const TAG_ALIASES: Record<string, string> = {
	twitter: "x",
	ig: "instagram",
	fb: "facebook",
	wa: "whatsapp",
	yt: "youtube",
	tg: "telegram",
	bsky: "bluesky",
	hn: "hackernews",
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
