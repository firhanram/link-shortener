import { expect, it } from "vitest";
import type { LinkItem } from "#/features/links/links.schema";
import { buildPalette } from "./palette-entries";

const link: LinkItem = {
	id: "1",
	slug: "gh",
	title: "GitHub",
	destination: { kind: "url", url: "https://github.com/firhan" },
	expiresAt: null,
	createdAt: 0,
	clicks: 0,
	inBio: false,
};
const search = (query: string) =>
	buildPalette({
		query,
		links: [link],
		bioLinks: [],
		origin: "https://hello.example.com",
	});

it("finds links by slug and destination", () => {
	expect(search("firhan")[0]?.entries[0]?.action).toEqual({
		type: "link",
		url: "https://hello.example.com/gh",
	});
});

it("offers to create a link when nothing matches", () => {
	expect(search("Figma File")).toMatchObject([
		{ entries: [{ action: { type: "new-link", slug: "figma-file" } }] },
	]);
});
