import { describe, expect, it } from "vitest";
import { guessIcon } from "./icon-guess";
import { randomSlug, slugCandidates, slugError, slugFromUrl } from "./slug";
import { parseWebUrl } from "./url";

describe("slugs", () => {
	it.each(["gh", "talk-rsc", "2026", "a"])("accepts %s", (slug) => {
		expect(slugError(slug)).toBeNull();
	});
	it.each([
		"",
		"-a",
		"GH",
		"a/b",
		"é",
		"a b",
		"a".repeat(65),
	])("rejects %j", (slug) => {
		expect(slugError(slug)).not.toBeNull();
	});
	it.each([
		"dashboard",
		"assets",
		"cdn-cgi",
		"api",
		"files",
	])("reserves %s", (slug) => {
		expect(slugError(slug)).toBe("this name is reserved");
	});
	it("suggests a slug from a URL", () => {
		expect(slugFromUrl("https://github.com/firhan/Link_Kit.git")).toBe(
			"link-kit",
		);
		expect(slugFromUrl("https://www.figma.com/")).toBe("figma");
	});
	it("only offers usable alternatives", () => {
		const slugs = slugCandidates("gh", "https://github.com/firhan/dotfiles");
		expect(slugs).toContain("dotfiles");
		expect(slugs).not.toContain("gh");
		expect(slugs.every((slug) => slugError(slug) === null)).toBe(true);
	});
	it("makes valid random slugs", () => {
		expect(slugError(randomSlug())).toBeNull();
	});
});

describe("parseWebUrl", () => {
	it("adds https when the scheme is missing", () => {
		expect(parseWebUrl("github.com/firhan")).toEqual({
			ok: true,
			url: "https://github.com/firhan",
		});
		expect(parseWebUrl("example.com:8080/a")).toEqual({
			ok: true,
			url: "https://example.com:8080/a",
		});
	});
	it.each([
		"",
		"htps://example.com",
		"javascript:alert(1)",
		"data:text/html,x",
		"mailto:a@b.co",
		"hello",
	])("rejects %j", (text) => {
		expect(parseWebUrl(text).ok).toBe(false);
	});
});

describe("guessIcon", () => {
	it.each([
		["https://github.com/a", "github"],
		["https://notgithub.com/a", "globe"],
		["https://x.com/a", "twitter"],
		["https://firhan.dev/blog/rsc", "pen-line"],
		["https://firhan.dev/cv.pdf", "file-text"],
	])("%s is %s", (url, icon) => {
		expect(guessIcon(url)).toBe(icon);
	});
});
