import type { LinkItem } from "#/features/links/links.schema";
import { KNOWN_SOURCES, parseTag, TAG_ALIASES } from "#/lib/traffic-source";

export const BIO_TARGET = "bio";

// The host its clicks are reported under without a tag, so both add up.
export const PERSONAL_SITE = "firhanram.com";

const OTHER_SOURCES: SourceSuggestion[] = [
	{ value: PERSONAL_SITE, group: "yours", keywords: ["personal site"] },
	{ value: "newsletter", group: "email and search", keywords: ["email"] },
	{ value: "email", group: "email and search", keywords: ["signature"] },
	{ value: "google", group: "email and search", keywords: ["search"] },
	{ value: "resume", group: "offline", keywords: ["cv"] },
	{ value: "qr", group: "offline", keywords: ["print", "card"] },
];

type SourceSuggestion = { value: string; group: string; keywords: string[] };

const GROUPS = [
	"yours",
	"social",
	"messaging",
	"work and writing",
	"email and search",
	"offline",
];

export const SOURCE_GROUPS = GROUPS.map((label) => ({
	label,
	items: [
		...KNOWN_SOURCES.map(({ name, group }) => ({
			value: name,
			group,
			keywords: Object.keys(TAG_ALIASES).filter(
				(alias) => TAG_ALIASES[alias] === name,
			),
		})),
		...OTHER_SOURCES,
	].filter(({ group }) => group === label),
}));

const TAGS = ["source", "medium", "campaign"] as const;
type Tag = (typeof TAGS)[number];

export type UtmValues = { target: string } & Record<Tag, string>;
export type UtmErrors = Partial<Record<Tag, string>>;

export type UtmTarget = { value: string; label: string; path: string };

export function utmTargets(links: LinkItem[], now: number): UtmTarget[] {
	return [
		{ value: BIO_TARGET, label: "bio page", path: "/" },
		...links
			.filter((link) => link.expiresAt === null || link.expiresAt > now)
			.map(({ id, slug }) => ({
				value: id,
				label: `/${slug}`,
				path: `/${slug}`,
			})),
	];
}

export function utmErrors(values: UtmValues): UtmErrors | undefined {
	const errors: UtmErrors = {};
	for (const tag of TAGS) {
		if (values[tag].trim() && !parseTag(values[tag])) {
			errors[tag] =
				"use up to 100 letters, numbers, dots, hyphens and underscores, starting with a letter or number";
		}
	}
	if (!values.source.trim()) errors.source = "enter a source";
	return Object.keys(errors).length > 0 ? errors : undefined;
}

export function utmUrl(
	origin: string,
	path: string,
	values: Record<Tag, string>,
): string {
	const url = new URL(path, origin);
	for (const tag of TAGS) {
		const value = parseTag(values[tag]);
		if (value) url.searchParams.set(`utm_${tag}`, value);
	}
	return url.href;
}
