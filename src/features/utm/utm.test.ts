import { describe, expect, it } from "vitest";
import type { LinkItem } from "#/features/links/links.schema";
import { readVisit } from "#/server/visitor.server";
import { utmErrors, utmTargets, utmUrl } from "./utm-link";

const ORIGIN = "https://hello.example.com";
const tags = (source: string, medium = "", campaign = "") => ({
	source,
	medium,
	campaign,
});

describe("UTM link", () => {
	it("tidies the values and leaves out the empty ones", () => {
		expect(utmUrl(ORIGIN, "/gh", tags(" LinkedIn ", "", "Job Search"))).toBe(
			"https://hello.example.com/gh?utm_source=linkedin&utm_campaign=job-search",
		);
		expect(utmUrl(ORIGIN, "/", tags("x"))).toBe(
			"https://hello.example.com/?utm_source=x",
		);
	});

	it("makes links that are read back as they were entered", () => {
		const url = utmUrl(ORIGIN, "/gh", tags("linkedin", "social", "Job Search"));
		expect(readVisit(new Request(url))).toMatchObject({
			source: "linkedin",
			medium: "social",
			campaign: "job-search",
		});
	});

	it("needs a source, and refuses what wouldn't be counted", () => {
		const target = "bio";
		expect(utmErrors({ target, ...tags("") })).toHaveProperty("source");
		expect(utmErrors({ target, ...tags("x", "", "50%") })).toHaveProperty(
			"campaign",
		);
		expect(utmErrors({ target, ...tags("x", "social") })).toBeUndefined();
	});

	it("offers the bio page and the links that still work", () => {
		const link: LinkItem = {
			id: "1",
			slug: "gh",
			title: "GitHub",
			destination: { kind: "url", url: "https://github.com" },
			expiresAt: null,
			createdAt: 0,
			clicks: 0,
			inBio: false,
		};
		const expired = { ...link, id: "2", slug: "old", expiresAt: 5 };
		expect(utmTargets([link, expired], 5).map(({ path }) => path)).toEqual([
			"/",
			"/gh",
		]);
	});
});
