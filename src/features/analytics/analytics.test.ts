import { describe, expect, it } from "vitest";
import { recordBioView } from "#/features/bio/bio.server";
import { createLink } from "#/features/links/links.server";
import { recordClick } from "#/features/redirect/redirect.server";
import { useBindings } from "#/test/bindings";
import { RANGES } from "./analytics.schema";
import { getAnalytics, getClickLog } from "./analytics.server";
import { axisTicks, isLabelShown } from "./chart-scale";

const NOW = Date.UTC(2026, 11, 24, 12, 34, 56);
const HOUR = 3_600_000;
const DAY = 24 * HOUR;

describe("analytics", () => {
	const env = useBindings();
	const createSlug = async (slug: string) => {
		const result = await createLink(
			env.DB,
			{
				slug,
				title: slug,
				destination: { kind: "url", url: "https://example.com" },
				expiresAt: null,
				inBio: false,
			},
			NOW - 40 * DAY,
		);
		if (!result.ok) throw new Error(result.message);
		return result.id;
	};
	const click = (
		linkId: string,
		at: number,
		{
			viaBio = false,
			source = null as string | null,
			medium = null as string | null,
			campaign = null as string | null,
			visitor = "a",
		} = {},
	) =>
		recordClick(
			env.DB,
			linkId,
			{
				counts: true,
				viaBio,
				source,
				medium,
				campaign,
				country: "ID",
				device: "mobile",
			},
			visitor,
			at,
		);

	it("adds up one period and compares it with the one before", async () => {
		const gh = await createSlug("gh");
		const cv = await createSlug("cv");
		await click(gh, NOW, { source: "t.co" });
		await click(gh, NOW - DAY, { viaBio: true, visitor: "b" });
		await click(cv, NOW - 2 * DAY);
		await click(gh, NOW - 8 * DAY);
		await recordBioView(env.DB, "b", NOW - DAY);

		const all = await getAnalytics(
			env.DB,
			{ range: "7d", linkId: null },
			NOW,
			"Asia/Jakarta",
		);
		expect(all.clicks).toEqual({ value: 3, previous: 1 });
		expect(all.visitors.value).toBe(2);
		expect(all.bioViews.value).toBe(1);
		expect(all.bioClicks).toBe(1);
		expect(all.buckets).toHaveLength(7);
		expect(all.buckets.at(-1)).toMatchObject({ direct: 1, viaBio: 0 });
		expect(all.buckets.at(-2)).toMatchObject({ direct: 0, viaBio: 1 });
		expect(all.topLinks.map((link) => link.slug)).toEqual(["gh", "cv"]);
		expect(all.sources.map((share) => share.label).sort()).toEqual([
			"bio page",
			"unknown",
			"x",
		]);
		expect(all.countries).toEqual([
			{ key: "Indonesia", label: "Indonesia", clicks: 3 },
		]);

		const one = await getAnalytics(
			env.DB,
			{ range: "7d", linkId: cv },
			NOW,
			"UTC",
		);
		expect(one.clicks.value).toBe(1);
	});

	it("adds up one site's hosts, app and tag, with or without the bio page", async () => {
		const gh = await createSlug("gh");
		await click(gh, NOW, { source: "linkedin.com" });
		await click(gh, NOW, { source: "lnkd.in" });
		await click(gh, NOW, { source: "com.linkedin.android" });
		await click(gh, NOW, { source: "linkedin", viaBio: true });
		await click(gh, NOW);
		const { sources, bioClicks } = await getAnalytics(
			env.DB,
			{ range: "7d", linkId: gh },
			NOW,
			"UTC",
		);
		expect(sources.map(({ label, clicks }) => [label, clicks])).toEqual([
			["linkedin", 4],
			["unknown", 1],
		]);
		expect(bioClicks).toBe(1);
	});

	it("adds up mediums and campaigns, without the clicks that have none", async () => {
		const gh = await createSlug("gh");
		await click(gh, NOW, { medium: "social", campaign: "job-search" });
		await click(gh, NOW, { campaign: "job-search", viaBio: true });
		await click(gh, NOW);
		const { mediums, campaigns } = await getAnalytics(
			env.DB,
			{ range: "7d", linkId: null },
			NOW,
			"UTC",
		);
		expect(mediums).toEqual([{ key: "social", label: "social", clicks: 1 }]);
		expect(campaigns).toEqual([
			{ key: "job-search", label: "job-search", clicks: 2 },
		]);
	});

	it.each(RANGES)("puts every click of %s in a bucket", async (range) => {
		const gh = await createSlug("gh");
		for (const age of [0, HOUR, 5 * DAY, 20 * DAY, 60 * DAY]) {
			await click(gh, NOW - age);
		}
		const result = await getAnalytics(
			env.DB,
			{ range, linkId: null },
			NOW,
			"Asia/Jakarta",
		);
		const inBuckets = result.buckets.reduce(
			(sum, bucket) => sum + bucket.direct + bucket.viaBio,
			0,
		);
		expect(inBuckets).toBe(result.clicks.value);
	});

	it("works with no data", async () => {
		const result = await getAnalytics(
			env.DB,
			{ range: "all", linkId: null },
			NOW,
			"UTC",
		);
		expect(result.clicks.value).toBe(0);
		expect(result.buckets.length).toBeGreaterThan(0);
	});

	it("lists the latest clicks in local time", async () => {
		const gh = await createSlug("gh");
		await click(gh, NOW - HOUR);
		await click(gh, NOW, { viaBio: true });
		const log = await getClickLog(env.DB, null, "Asia/Jakarta", NOW);
		expect(log.map(({ time, source }) => [time, source])).toEqual([
			["19:34:56", "bio page"],
			["18:34:56", "unknown"],
		]);
	});
});

describe("chart scale", () => {
	it.each([
		[0, 4],
		[3, 4],
		[525, 800],
		[9, 20],
		[4000, 4000],
	])("fits %d under %d", (max, top) => {
		expect(axisTicks(max)[0]).toBe(top);
	});
	it("always labels the latest bucket", () => {
		expect(isLabelShown(29, 30)).toBe(true);
	});
});
