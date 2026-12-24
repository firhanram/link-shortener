import iconNodes from "lucide-static/icon-nodes.json";
import iconTags from "lucide-static/tags.json";
import type {
	IconData,
	IconGroup,
	IconImage,
	IconNode,
	IconPickerKind,
} from "./icon";
import { FAVICON } from "./icon";

const nodes = iconNodes as unknown as Record<string, IconNode>;
const tags = iconTags as Record<string, string[]>;

const GROUPS: Record<IconPickerKind, { label: string; names: string[] }[]> = {
	link: [
		{
			label: "dev",
			names: [
				"github",
				"gitlab",
				"terminal",
				"code",
				"braces",
				"git-branch",
				"bug",
				"cpu",
				"database",
				"server",
				"package",
				"boxes",
				"container",
				"cloud",
				"square-terminal",
				"file-text",
			],
		},
		{
			label: "social & media",
			names: [
				"twitter",
				"linkedin",
				"youtube",
				"instagram",
				"facebook",
				"twitch",
				"at-sign",
				"mail",
			],
		},
		{
			label: "content",
			names: [
				"pen-line",
				"book-open",
				"newspaper",
				"rss",
				"play",
				"mic",
				"camera",
				"calendar",
			],
		},
	],
	badge: [
		{
			label: "icon",
			names: [
				"circle",
				"circle-dot",
				"map-pin",
				"globe",
				"briefcase-business",
				"coffee",
				"rocket",
				"zap",
				"timer",
				"calendar",
				"mic",
				"sparkles",
				"heart",
				"flame",
				"laptop",
				"moon",
			],
		},
	],
};

export const ICON_COUNT = Object.keys(nodes).length;

export function iconExists(name: string): boolean {
	return Object.hasOwn(nodes, name);
}

export function getIcon(name: string | null): IconData | null {
	const node = name && iconExists(name) ? nodes[name] : undefined;
	return name && node ? { name, node } : null;
}

export function toIconImage(
	name: string | null,
	faviconKey: string | null = null,
): IconImage {
	if (name === FAVICON) {
		return faviconKey ? { type: "favicon", src: `/files/${faviconKey}` } : null;
	}
	const icon = getIcon(name);
	return icon ? { type: "icon", icon } : null;
}

export function getIconGroups(kind: IconPickerKind): IconGroup[] {
	return GROUPS[kind].map(({ label, names }) => ({
		label,
		icons: names.map(getIcon).filter((icon) => icon !== null),
	}));
}

function matchScore(name: string, query: string): number {
	if (name === query) return 4;
	if (name.startsWith(query)) return 3;
	if (name.includes(query)) return 2;
	return tags[name]?.some((tag) => tag.includes(query)) ? 1 : 0;
}

export function searchIcons(text: string, limit = 64): IconData[] {
	const query = text.trim().toLowerCase().replace(/\s+/g, "-");
	return Object.keys(nodes)
		.map((name) => ({ name, score: matchScore(name, query) }))
		.filter(({ score }) => score > 0)
		.sort((a, b) => b.score - a.score || a.name.localeCompare(b.name))
		.slice(0, limit)
		.map(({ name }) => getIcon(name))
		.filter((icon) => icon !== null);
}
