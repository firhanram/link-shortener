import type { LinkItem } from "#/features/links/links.schema";
import { parseTag } from "#/lib/traffic-source";

export const BIO_TARGET = "bio";

export const SOURCE_SUGGESTIONS = [
	"linkedin",
	"instagram",
	"whatsapp",
	"x",
	"newsletter",
];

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
