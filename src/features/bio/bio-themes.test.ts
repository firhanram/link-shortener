import { describe, expect, it } from "vitest";
import {
	BIO_THEME_IDS,
	BIO_THEMES,
	bioThemeName,
	bioThemeStyle,
} from "./bio-themes";

function luminance(hex: string): number {
	const [r, g, b] = [1, 3, 5]
		.map((start) => Number.parseInt(hex.slice(start, start + 2), 16) / 255)
		.map((value) =>
			value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4,
		);
	return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
	const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
	return (light + 0.05) / (dark + 0.05);
}

describe("bio themes", () => {
	it("has unique ids", () => {
		expect(new Set(BIO_THEME_IDS).size).toBe(BIO_THEME_IDS.length);
	});

	it.each(BIO_THEMES)("keeps $id readable", ({ palette }) => {
		for (const surface of [palette.bg, palette.panel]) {
			expect(contrast(palette.fg, surface)).toBeGreaterThanOrEqual(4.5);
			expect(contrast(palette.fg2, surface)).toBeGreaterThanOrEqual(3);
			expect(contrast(palette.accent, surface)).toBeGreaterThanOrEqual(3);
		}
		expect(contrast(palette.accentInk, palette.accent)).toBeGreaterThanOrEqual(
			3,
		);
	});

	it("names themes by family and variant", () => {
		expect(bioThemeName("default")).toBe("Default");
		expect(bioThemeName("catppuccin-mocha")).toBe("Catppuccin Mocha");
		expect(bioThemeName("tomorrow")).toBe("Tomorrow");
		expect(bioThemeName("dracula")).toBe("Dracula");
	});

	it("leaves the site's colours alone for the default theme", () => {
		expect(bioThemeStyle("default")).toBeUndefined();
		expect(bioThemeStyle("nord")).toMatchObject({
			colorScheme: "dark",
			"--bg": "#2e3440",
			"--accent": "#88c0d0",
		});
	});
});
