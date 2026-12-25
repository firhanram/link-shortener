import { describe, expect, it } from "vitest";
import { createLink } from "#/features/links/links.server";
import { useBindings } from "#/test/bindings";
import {
	addBioLink,
	editBioLink,
	getBioOverview,
	getPublicBio,
	removeBioLink,
	reorderBioLinks,
	updateBadges,
	updateSocials,
	updateTheme,
} from "./bio.server";
import { applyOrder, moveBy } from "./bio-order";
import { resolveSocial } from "./social";

const NOW = Date.UTC(2026, 11, 24, 12);

describe("bio page", () => {
	const env = useBindings();
	const addUrl = (label: string, slug: string | null = null) =>
		addBioLink(
			env,
			{ from: "url", url: "https://example.com/a", label, icon: "globe", slug },
			NOW,
		);
	const labels = async () =>
		(await getPublicBio(env.DB, NOW)).links.map((link) => link.label);

	it("adds links in order and reorders them", async () => {
		await addUrl("One");
		await addUrl("Two", "two");
		expect(await labels()).toEqual(["One", "Two"]);
		const { links } = await getBioOverview(env.DB, NOW);
		expect(links.map((link) => link.href)).toEqual([
			"https://example.com/a",
			"/two",
		]);
		const ids = links.map((link) => link.id);
		await reorderBioLinks(env.DB, ids.toReversed(), NOW);
		expect(await labels()).toEqual(["Two", "One"]);
		await expect(reorderBioLinks(env.DB, ids.slice(1), NOW)).rejects.toThrow();
	});

	it("passes the visitor's source on to short links only", async () => {
		await addUrl("One");
		await addUrl("Two", "two");
		const { links } = await getPublicBio(env.DB, NOW, {
			source: "linkedin.com",
			medium: null,
			campaign: "job-search",
		});
		expect(links.map((link) => link.href)).toEqual([
			"https://example.com/a",
			"/two?bio_from=linkedin.com&bio_campaign=job-search",
		]);
	});

	it("reports a taken slug without adding anything", async () => {
		await addUrl("One", "one");
		expect(await addUrl("Two", "one")).toMatchObject({ ok: false });
		expect(await labels()).toEqual(["One"]);
	});

	it("hides hidden and expired links from visitors", async () => {
		await addUrl("Hidden");
		const [hidden] = (await getBioOverview(env.DB, NOW)).links;
		if (!hidden) throw new Error("missing link");
		await editBioLink(env, { id: hidden.id, visible: false }, NOW);
		await createLink(
			env.DB,
			{
				slug: "old",
				title: "Old",
				destination: { kind: "url", url: "https://example.com" },
				expiresAt: NOW - 1,
				inBio: true,
			},
			NOW,
		);
		expect(await labels()).toEqual([]);
		expect((await getBioOverview(env.DB, NOW)).links).toHaveLength(2);
	});

	it("renames and removes a link", async () => {
		await addUrl("One");
		const [link] = (await getBioOverview(env.DB, NOW)).links;
		if (!link) throw new Error("missing link");
		await editBioLink(env, { id: link.id, label: "New", icon: "rss" }, NOW);
		const { links } = await getPublicBio(env.DB, NOW);
		expect(links[0]).toMatchObject({
			label: "New",
			image: { type: "icon", icon: { name: "rss" } },
		});
		await removeBioLink(env, link.id, NOW);
		expect(await labels()).toEqual([]);
	});

	it("saves badges and socials", async () => {
		const id = crypto.randomUUID();
		await updateBadges(
			env.DB,
			[{ id, label: "Jakarta", icon: "map-pin", color: "green" }],
			NOW,
		);
		await updateSocials(
			env.DB,
			[{ id, value: "github.com/firhan", icon: null }],
			NOW,
		);
		const { profile } = await getPublicBio(env.DB, NOW);
		expect(profile.badges[0]).toMatchObject({ label: "Jakarta" });
		expect(profile.socials[0]).toMatchObject({
			label: "firhan",
			url: "https://github.com/firhan",
		});
		await expect(
			updateSocials(env.DB, [{ id, value: "firhan", icon: null }], NOW),
		).rejects.toThrow();
	});

	it("saves the theme and falls back to the default for unknown ones", async () => {
		const theme = async () => (await getPublicBio(env.DB, NOW)).profile.theme;
		expect(await theme()).toBe("default");
		await updateTheme(env.DB, "catppuccin-mocha", NOW + 1);
		expect(await theme()).toBe("catppuccin-mocha");
		expect((await getBioOverview(env.DB, NOW + 2)).publishedAt).toBe(NOW + 1);
		await env.DB.prepare(
			"UPDATE profile SET theme = 'retired' WHERE id = 1",
		).run();
		expect(await theme()).toBe("default");
	});
});

describe("order", () => {
	it("moves an item and stops at the ends", () => {
		expect(moveBy(["a", "b", "c"], "a", 1)).toEqual(["b", "a", "c"]);
		expect(moveBy(["a", "b"], "a", -1)).toEqual(["a", "b"]);
	});
	it("keeps items the order doesn't know about", () => {
		const items = [{ id: "a" }, { id: "b" }, { id: "new" }];
		expect(
			applyOrder(items, ["b", "gone", "a"]).map((item) => item.id),
		).toEqual(["b", "a", "new"]);
	});
});

describe("resolveSocial", () => {
	it.each([
		["me@example.com", null, "mailto:me@example.com"],
		["@firhan", "twitter", "https://x.com/firhan"],
		["github.com/firhan", null, "https://github.com/firhan"],
	])("%s with %s", (value, icon, url) => {
		expect(resolveSocial(value, icon)).toMatchObject({ ok: true, url });
	});
	it("asks for an icon when a handle has no site", () => {
		expect(resolveSocial("@firhan", null).ok).toBe(false);
	});
});
