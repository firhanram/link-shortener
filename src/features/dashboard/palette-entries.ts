import type { BioLinkItem } from "#/features/bio/bio.schema";
import type { LinkItem } from "#/features/links/links.schema";
import { toSlug } from "#/lib/slug";
import { displayUrl } from "#/lib/url";

export type PaletteAction =
	| { type: "link"; url: string }
	| { type: "new-link"; slug?: string }
	| { type: "add-bio-link" }
	| { type: "utm-link" }
	| {
			type: "go";
			to: "/dashboard" | "/dashboard/bio" | "/dashboard/analytics";
	  };

export type PaletteEntry = {
	id: string;
	label: string;
	detail: string;
	action: PaletteAction;
};

export type PaletteGroup = { label: string; entries: PaletteEntry[] };

const MAX_PER_GROUP = 6;

function matches(entry: PaletteEntry, words: string[]): boolean {
	const text = `${entry.label} ${entry.detail}`.toLowerCase();
	return words.every((word) => text.includes(word));
}

export function buildPalette({
	query,
	links,
	bioLinks,
	origin,
}: {
	query: string;
	links: LinkItem[];
	bioLinks: BioLinkItem[];
	origin: string;
}): PaletteGroup[] {
	const words = query.toLowerCase().split(/\s+/).filter(Boolean);
	const groups: PaletteGroup[] = [
		{
			label: "short links",
			entries: links.map((link) => ({
				id: `link:${link.id}`,
				label: `/${link.slug}`,
				detail:
					link.destination.kind === "url"
						? displayUrl(link.destination.url)
						: link.destination.name,
				action: { type: "link", url: `${origin}/${link.slug}` },
			})),
		},
		{
			label: "bio links",
			entries: bioLinks.map((link) => ({
				id: `bio:${link.id}`,
				label: link.label,
				detail: link.href.startsWith("/") ? link.href : displayUrl(link.href),
				action: { type: "link", url: new URL(link.href, origin).href },
			})),
		},
		{
			label: "actions",
			entries: [
				{
					id: "new-link",
					label: "Create short link",
					detail: "N",
					action: { type: "new-link" },
				},
				{
					id: "add-bio-link",
					label: "Add bio link",
					detail: "B",
					action: { type: "add-bio-link" },
				},
				{
					id: "utm-link",
					label: "Create UTM link",
					detail: "",
					action: { type: "utm-link" },
				},
				{
					id: "copy-bio",
					label: "Copy bio page URL",
					detail: "",
					action: { type: "link", url: origin },
				},
				{
					id: "go-analytics",
					label: "Open analytics",
					detail: "",
					action: { type: "go", to: "/dashboard/analytics" },
				},
			],
		},
	];

	const found = groups
		.map((group) => ({
			...group,
			entries: group.entries
				.filter((entry) => matches(entry, words))
				.slice(0, MAX_PER_GROUP),
		}))
		.filter((group) => group.entries.length > 0);
	if (found.length > 0) return found;

	const slug = toSlug(query);
	return slug
		? [
				{
					label: "actions",
					entries: [
						{
							id: "create-from-query",
							label: `Create short link /${slug}`,
							detail: "",
							action: { type: "new-link", slug },
						},
					],
				},
			]
		: [];
}
