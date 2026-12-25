import { describe, expect, it } from "vitest";
import { discardFile, storeLinkFile } from "#/features/files/files.server";
import {
	findActiveLink,
	recordClick,
	respondWithDestination,
} from "#/features/redirect/redirect.server";
import { useBindings } from "#/test/bindings";
import { linkFormErrors, linkFormValues, toSaveLinkInput } from "./link-form";
import type { SaveLinkInput } from "./links.schema";
import {
	createLink,
	deleteLink,
	getLinksOverview,
	getSlugStatus,
	setLinkInBio,
	updateLink,
} from "./links.server";

const NOW = Date.UTC(2026, 11, 24, 12);
const DAY = 86_400_000;

const input = (overrides: Partial<SaveLinkInput> = {}): SaveLinkInput => ({
	slug: "gh",
	title: "GitHub",
	destination: { kind: "url", url: "https://github.com/firhan" },
	expiresAt: null,
	inBio: false,
	...overrides,
});

const PDF = new File(["%PDF-1.7\n<< /Type /Pages /Count 3 >>"], "cv.pdf", {
	type: "application/pdf",
});

describe("links", () => {
	const env = useBindings();
	const create = async (overrides?: Partial<SaveLinkInput>) => {
		const result = await createLink(env.DB, input(overrides), NOW);
		if (!result.ok) throw new Error(result.message);
		return result.id;
	};
	const click = (id: string, at: number) =>
		recordClick(
			env.DB,
			id,
			{
				counts: true,
				viaBio: false,
				source: null,
				medium: null,
				campaign: null,
				country: "ID",
				device: "mobile",
			},
			"v",
			at,
		);

	it("creates a link and refuses its slug a second time", async () => {
		await create();
		expect(await createLink(env.DB, input(), NOW)).toMatchObject({
			ok: false,
			field: "slug",
		});
		const status = await getSlugStatus(env.DB, {
			slug: "gh",
			url: "https://github.com/firhan/dotfiles",
			exceptId: null,
		});
		expect(status).toMatchObject({ available: false });
		if (!status.available) expect(status.suggestions).toContain("dotfiles");
	});

	it("counts clicks this week and the week before", async () => {
		const id = await create();
		await click(id, NOW);
		await click(id, NOW - 2.4 * DAY);
		await click(id, NOW - 9.7 * DAY);
		const overview = await getLinksOverview(env.DB, NOW);
		expect(overview.links[0]?.clicks).toBe(3);
		expect(overview.clicksThisWeek).toBe(2);
		expect(overview.clicksLastWeek).toBe(1);
		expect(overview.dailyClicks).toEqual([0, 0, 0, 0, 1, 0, 1]);
	});

	it("adds and removes a link from the bio page", async () => {
		const id = await create({ inBio: true });
		const inBio = async () =>
			(await getLinksOverview(env.DB, NOW)).links[0]?.inBio;
		expect(await inBio()).toBe(true);
		await setLinkInBio(env.DB, id, false, NOW);
		expect(await inBio()).toBe(false);
	});

	it("redirects until the link expires", async () => {
		await create({ expiresAt: NOW + 1000 });
		const link = await findActiveLink(env.DB, "GH", NOW);
		expect(link).not.toBeNull();
		if (!link) return;
		const response = await respondWithDestination(env.FILES, link.destination);
		expect(response?.status).toBe(302);
		expect(response?.headers.get("location")).toBe("https://github.com/firhan");
		expect(await findActiveLink(env.DB, "gh", NOW + 1000)).toBeNull();
	});

	it("serves a file, and deletes it with its link", async () => {
		const file = await storeLinkFile(env, PDF, NOW);
		expect(file.pages).toBe(3);
		const id = await create({
			slug: "cv",
			destination: { kind: "file", fileId: file.id, disposition: "download" },
		});
		await discardFile(env, file.id);
		const link = await findActiveLink(env.DB, "cv", NOW);
		const response =
			link && (await respondWithDestination(env.FILES, link.destination));
		expect(response?.headers.get("content-disposition")).toBe(
			"attachment; filename*=UTF-8''cv.pdf",
		);
		expect(await response?.text()).toContain("%PDF");

		await click(id, NOW);
		await deleteLink(env, id, NOW);
		expect((await env.FILES.list()).objects).toHaveLength(0);
		expect((await getLinksOverview(env.DB, NOW)).links).toHaveLength(0);
	});

	it("rejects a file whose content isn't what it claims", async () => {
		const fake = new File(["<script>"], "x.png", { type: "image/png" });
		await expect(storeLinkFile(env, fake, NOW)).rejects.toThrow();
	});

	it("deletes the old file when a link stops using it", async () => {
		const file = await storeLinkFile(env, PDF, NOW);
		const id = await create({
			destination: { kind: "file", fileId: file.id, disposition: "view" },
		});
		expect(await updateLink(env, id, input(), NOW)).toMatchObject({ ok: true });
		expect((await env.FILES.list()).objects).toHaveLength(0);
	});
});

describe("link form", () => {
	it("reports every problem at once", () => {
		const values = { ...linkFormValues(null), url: "htps://x.co", slug: "-" };
		expect(Object.keys(linkFormErrors(values, NOW) ?? {})).toEqual([
			"url",
			"slug",
		]);
	});
	it("uses the slug when there's no title, and resolves the expiry", () => {
		const values = {
			...linkFormValues(null),
			url: "github.com",
			slug: "gh",
			expiry: { choice: "7d" as const, date: "" },
		};
		expect(linkFormErrors(values, NOW)).toBeUndefined();
		expect(toSaveLinkInput(values, null, NOW)).toMatchObject({
			title: "gh",
			destination: { kind: "url", url: "https://github.com/" },
			expiresAt: NOW + 7 * DAY,
		});
	});
	it("refuses a day that has passed", () => {
		const values = {
			...linkFormValues(null, "a"),
			url: "a.co",
			expiry: { choice: "date" as const, date: "2020-01-01" },
		};
		expect(linkFormErrors(values, NOW)).toHaveProperty("expiry");
	});
});
