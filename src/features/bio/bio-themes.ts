import type { CSSProperties } from "react";

export type BioPalette = {
	bg: string;
	panel: string;
	raised: string;
	line: string;
	fg: string;
	fg2: string;
	fg3: string;
	accent: string;
	accentInk: string;
	green: string;
	red: string;
	yellow: string;
	blue: string;
	purple: string;
};

type ThemeDefinition = {
	id: string;
	family: string;
	variant: string | null;
	scheme: "dark" | "light";
	palette: BioPalette;
};

export const BIO_THEMES = [
	{
		id: "catppuccin-latte",
		family: "Catppuccin",
		variant: "Latte",
		scheme: "light",
		palette: {
			bg: "#eff1f5",
			panel: "#e6e9ef",
			raised: "#dce0e8",
			line: "#ccd0da",
			fg: "#4c4f69",
			fg2: "#6c6f85",
			fg3: "#9ca0b0",
			accent: "#8839ef",
			accentInk: "#eff1f5",
			green: "#40a02b",
			red: "#d20f39",
			yellow: "#df8e1d",
			blue: "#1e66f5",
			purple: "#8839ef",
		},
	},
	{
		id: "catppuccin-frappe",
		family: "Catppuccin",
		variant: "Frappé",
		scheme: "dark",
		palette: {
			bg: "#303446",
			panel: "#292c3c",
			raised: "#232634",
			line: "#414559",
			fg: "#c6d0f5",
			fg2: "#a5adce",
			fg3: "#737994",
			accent: "#ca9ee6",
			accentInk: "#232634",
			green: "#a6d189",
			red: "#e78284",
			yellow: "#e5c890",
			blue: "#8caaee",
			purple: "#ca9ee6",
		},
	},
	{
		id: "catppuccin-macchiato",
		family: "Catppuccin",
		variant: "Macchiato",
		scheme: "dark",
		palette: {
			bg: "#24273a",
			panel: "#1e2030",
			raised: "#181926",
			line: "#363a4f",
			fg: "#cad3f5",
			fg2: "#a5adcb",
			fg3: "#6e738d",
			accent: "#c6a0f6",
			accentInk: "#181926",
			green: "#a6da95",
			red: "#ed8796",
			yellow: "#eed49f",
			blue: "#8aadf4",
			purple: "#c6a0f6",
		},
	},
	{
		id: "catppuccin-mocha",
		family: "Catppuccin",
		variant: "Mocha",
		scheme: "dark",
		palette: {
			bg: "#1e1e2e",
			panel: "#181825",
			raised: "#11111b",
			line: "#313244",
			fg: "#cdd6f4",
			fg2: "#a6adc8",
			fg3: "#6c7086",
			accent: "#cba6f7",
			accentInk: "#11111b",
			green: "#a6e3a1",
			red: "#f38ba8",
			yellow: "#f9e2af",
			blue: "#89b4fa",
			purple: "#cba6f7",
		},
	},
	{
		id: "rose-pine",
		family: "Rosé Pine",
		variant: "Main",
		scheme: "dark",
		palette: {
			bg: "#191724",
			panel: "#1f1d2e",
			raised: "#26233a",
			line: "#403d52",
			fg: "#e0def4",
			fg2: "#908caa",
			fg3: "#6e6a86",
			accent: "#ebbcba",
			accentInk: "#191724",
			green: "#9ccfd8",
			red: "#eb6f92",
			yellow: "#f6c177",
			blue: "#31748f",
			purple: "#c4a7e7",
		},
	},
	{
		id: "rose-pine-moon",
		family: "Rosé Pine",
		variant: "Moon",
		scheme: "dark",
		palette: {
			bg: "#232136",
			panel: "#2a273f",
			raised: "#393552",
			line: "#44415a",
			fg: "#e0def4",
			fg2: "#908caa",
			fg3: "#6e6a86",
			accent: "#ea9a97",
			accentInk: "#232136",
			green: "#9ccfd8",
			red: "#eb6f92",
			yellow: "#f6c177",
			blue: "#3e8fb0",
			purple: "#c4a7e7",
		},
	},
	{
		id: "rose-pine-dawn",
		family: "Rosé Pine",
		variant: "Dawn",
		scheme: "light",
		palette: {
			bg: "#faf4ed",
			panel: "#fffaf3",
			raised: "#f2e9e1",
			line: "#dfdad9",
			fg: "#575279",
			fg2: "#797593",
			fg3: "#9893a5",
			accent: "#286983",
			accentInk: "#faf4ed",
			green: "#56949f",
			red: "#b4637a",
			yellow: "#ea9d34",
			blue: "#286983",
			purple: "#907aa9",
		},
	},
	{
		id: "tokyo-night",
		family: "Tokyo Night",
		variant: "Night",
		scheme: "dark",
		palette: {
			bg: "#1a1b26",
			panel: "#16161e",
			raised: "#292e42",
			line: "#3b4261",
			fg: "#c0caf5",
			fg2: "#a9b1d6",
			fg3: "#737aa2",
			accent: "#7aa2f7",
			accentInk: "#16161e",
			green: "#9ece6a",
			red: "#f7768e",
			yellow: "#e0af68",
			blue: "#7aa2f7",
			purple: "#bb9af7",
		},
	},
	{
		id: "tokyo-night-storm",
		family: "Tokyo Night",
		variant: "Storm",
		scheme: "dark",
		palette: {
			bg: "#24283b",
			panel: "#1f2335",
			raised: "#292e42",
			line: "#3b4261",
			fg: "#c0caf5",
			fg2: "#a9b1d6",
			fg3: "#737aa2",
			accent: "#7aa2f7",
			accentInk: "#1f2335",
			green: "#9ece6a",
			red: "#f7768e",
			yellow: "#e0af68",
			blue: "#7aa2f7",
			purple: "#bb9af7",
		},
	},
	{
		id: "tokyo-night-moon",
		family: "Tokyo Night",
		variant: "Moon",
		scheme: "dark",
		palette: {
			bg: "#222436",
			panel: "#1e2030",
			raised: "#2f334d",
			line: "#3b4261",
			fg: "#c8d3f5",
			fg2: "#828bb8",
			fg3: "#636da6",
			accent: "#82aaff",
			accentInk: "#1e2030",
			green: "#c3e88d",
			red: "#ff757f",
			yellow: "#ffc777",
			blue: "#82aaff",
			purple: "#c099ff",
		},
	},
	{
		id: "tokyo-night-day",
		family: "Tokyo Night",
		variant: "Day",
		scheme: "light",
		palette: {
			bg: "#e1e2e7",
			panel: "#e9e9ed",
			raised: "#d0d5e3",
			line: "#c4c8da",
			fg: "#3760bf",
			fg2: "#6172b0",
			fg3: "#848cb5",
			accent: "#2e7de9",
			accentInk: "#e1e2e7",
			green: "#587539",
			red: "#f52a65",
			yellow: "#8c6c3e",
			blue: "#2e7de9",
			purple: "#9854f1",
		},
	},
	{
		id: "dracula",
		family: "Dracula",
		variant: null,
		scheme: "dark",
		palette: {
			bg: "#282a36",
			panel: "#21222c",
			raised: "#191a21",
			line: "#44475a",
			fg: "#f8f8f2",
			fg2: "#adb5cb",
			fg3: "#6272a4",
			accent: "#bd93f9",
			accentInk: "#282a36",
			green: "#50fa7b",
			red: "#ff5555",
			yellow: "#f1fa8c",
			blue: "#8be9fd",
			purple: "#ff79c6",
		},
	},
	{
		id: "nord",
		family: "Nord",
		variant: null,
		scheme: "dark",
		palette: {
			bg: "#2e3440",
			panel: "#3b4252",
			raised: "#434c5e",
			line: "#4c566a",
			fg: "#eceff4",
			fg2: "#d8dee9",
			fg3: "#7b88a1",
			accent: "#88c0d0",
			accentInk: "#2e3440",
			green: "#a3be8c",
			red: "#bf616a",
			yellow: "#ebcb8b",
			blue: "#81a1c1",
			purple: "#b48ead",
		},
	},
	{
		id: "solarized-dark",
		family: "Solarized",
		variant: "Dark",
		scheme: "dark",
		palette: {
			bg: "#002b36",
			panel: "#073642",
			raised: "#00212b",
			line: "#234a54",
			fg: "#93a1a1",
			fg2: "#839496",
			fg3: "#586e75",
			accent: "#b58900",
			accentInk: "#002b36",
			green: "#859900",
			red: "#dc322f",
			yellow: "#b58900",
			blue: "#268bd2",
			purple: "#6c71c4",
		},
	},
	{
		id: "solarized-light",
		family: "Solarized",
		variant: "Light",
		scheme: "light",
		palette: {
			bg: "#fdf6e3",
			panel: "#f5efdc",
			raised: "#eee8d5",
			line: "#ddd6c1",
			fg: "#586e75",
			fg2: "#657b83",
			fg3: "#93a1a1",
			accent: "#cb4b16",
			accentInk: "#fdf6e3",
			green: "#859900",
			red: "#dc322f",
			yellow: "#b58900",
			blue: "#268bd2",
			purple: "#6c71c4",
		},
	},
	{
		id: "tomorrow",
		family: "Tomorrow",
		variant: "Tomorrow",
		scheme: "light",
		palette: {
			bg: "#ffffff",
			panel: "#efefef",
			raised: "#efefef",
			line: "#d6d6d6",
			fg: "#4d4d4c",
			fg2: "#6d6e6c",
			fg3: "#8e908c",
			accent: "#4271ae",
			accentInk: "#ffffff",
			green: "#718c00",
			red: "#c82829",
			yellow: "#eab700",
			blue: "#4271ae",
			purple: "#8959a8",
		},
	},
	{
		id: "tomorrow-night",
		family: "Tomorrow",
		variant: "Night",
		scheme: "dark",
		palette: {
			bg: "#1d1f21",
			panel: "#282a2e",
			raised: "#282a2e",
			line: "#373b41",
			fg: "#c5c8c6",
			fg2: "#aeb0ae",
			fg3: "#969896",
			accent: "#81a2be",
			accentInk: "#1d1f21",
			green: "#b5bd68",
			red: "#cc6666",
			yellow: "#f0c674",
			blue: "#81a2be",
			purple: "#b294bb",
		},
	},
	{
		id: "tomorrow-night-eighties",
		family: "Tomorrow",
		variant: "Night Eighties",
		scheme: "dark",
		palette: {
			bg: "#2d2d2d",
			panel: "#393939",
			raised: "#393939",
			line: "#515151",
			fg: "#cccccc",
			fg2: "#b3b3b3",
			fg3: "#999999",
			accent: "#6699cc",
			accentInk: "#2d2d2d",
			green: "#99cc99",
			red: "#f2777a",
			yellow: "#ffcc66",
			blue: "#6699cc",
			purple: "#cc99cc",
		},
	},
	{
		id: "tomorrow-night-blue",
		family: "Tomorrow",
		variant: "Night Blue",
		scheme: "dark",
		palette: {
			bg: "#002451",
			panel: "#00346e",
			raised: "#00346e",
			line: "#003f8e",
			fg: "#ffffff",
			fg2: "#b9c2db",
			fg3: "#7285b7",
			accent: "#bbdaff",
			accentInk: "#002451",
			green: "#d1f1a9",
			red: "#ff9da4",
			yellow: "#ffeead",
			blue: "#bbdaff",
			purple: "#ebbbff",
		},
	},
	{
		id: "tomorrow-night-bright",
		family: "Tomorrow",
		variant: "Night Bright",
		scheme: "dark",
		palette: {
			bg: "#000000",
			panel: "#2a2a2a",
			raised: "#2a2a2a",
			line: "#424242",
			fg: "#eaeaea",
			fg2: "#c0c1c0",
			fg3: "#969896",
			accent: "#7aa6da",
			accentInk: "#000000",
			green: "#b9ca4a",
			red: "#d54e53",
			yellow: "#e7c547",
			blue: "#7aa6da",
			purple: "#c397d8",
		},
	},
	{
		id: "iceberg-dark",
		family: "Iceberg",
		variant: "Dark",
		scheme: "dark",
		palette: {
			bg: "#161821",
			panel: "#1e2132",
			raised: "#272c42",
			line: "#3d425b",
			fg: "#c6c8d1",
			fg2: "#989cad",
			fg3: "#6b7089",
			accent: "#84a0c6",
			accentInk: "#161821",
			green: "#b4be82",
			red: "#e27878",
			yellow: "#e2a478",
			blue: "#84a0c6",
			purple: "#a093c7",
		},
	},
	{
		id: "iceberg-light",
		family: "Iceberg",
		variant: "Light",
		scheme: "light",
		palette: {
			bg: "#e8e9ec",
			panel: "#dcdfe7",
			raised: "#dcdfe7",
			line: "#c9cdd7",
			fg: "#33374c",
			fg2: "#5b6078",
			fg3: "#8389a3",
			accent: "#2d539e",
			accentInk: "#e8e9ec",
			green: "#668e3d",
			red: "#cc517a",
			yellow: "#c57339",
			blue: "#2d539e",
			purple: "#7759b4",
		},
	},
	{
		id: "one-half-dark",
		family: "One Half",
		variant: "Dark",
		scheme: "dark",
		palette: {
			bg: "#282c34",
			panel: "#313640",
			raised: "#313640",
			line: "#474e5d",
			fg: "#dcdfe4",
			fg2: "#9ca1aa",
			fg3: "#5c6370",
			accent: "#61afef",
			accentInk: "#282c34",
			green: "#98c379",
			red: "#e06c75",
			yellow: "#e5c07b",
			blue: "#61afef",
			purple: "#c678dd",
		},
	},
	{
		id: "one-half-light",
		family: "One Half",
		variant: "Light",
		scheme: "light",
		palette: {
			bg: "#fafafa",
			panel: "#f0f0f0",
			raised: "#f0f0f0",
			line: "#d4d4d4",
			fg: "#383a42",
			fg2: "#6c6d74",
			fg3: "#a0a1a7",
			accent: "#0184bc",
			accentInk: "#fafafa",
			green: "#50a14f",
			red: "#e45649",
			yellow: "#c18401",
			blue: "#0184bc",
			purple: "#a626a4",
		},
	},
] as const satisfies readonly ThemeDefinition[];

export type BioTheme = (typeof BIO_THEMES)[number];

// "default" keeps the site's own colours, which follow each visitor's light
// or dark setting; every other theme fixes the colours for all visitors.
export const DEFAULT_BIO_THEME = "default";
export type BioThemeId = typeof DEFAULT_BIO_THEME | BioTheme["id"];

export const BIO_THEME_IDS: readonly [BioThemeId, ...BioThemeId[]] = [
	DEFAULT_BIO_THEME,
	...BIO_THEMES.map((theme) => theme.id),
];

export function findBioTheme(id: string): BioTheme | null {
	return BIO_THEMES.find((theme) => theme.id === id) ?? null;
}

export function toBioThemeId(stored: string): BioThemeId {
	return findBioTheme(stored)?.id ?? DEFAULT_BIO_THEME;
}

export function bioThemeName(id: BioThemeId): string {
	const theme = findBioTheme(id);
	if (!theme) return "Default";
	return theme.variant && theme.variant !== theme.family
		? `${theme.family} ${theme.variant}`
		: theme.family;
}

export type BioThemeFamily = { name: string; themes: BioTheme[] };

export function bioThemeFamilies(): BioThemeFamily[] {
	const families = new Map<string, BioTheme[]>();
	for (const theme of BIO_THEMES) {
		families.set(theme.family, [...(families.get(theme.family) ?? []), theme]);
	}
	return [...families].map(([name, themes]) => ({ name, themes }));
}

const SHADOW = {
	dark: "0 24px 60px #000000a6",
	light: "0 24px 60px #1f232833",
};

export function bioThemeStyle(id: BioThemeId): CSSProperties | undefined {
	const theme = findBioTheme(id);
	if (!theme) return undefined;
	const { palette } = theme;
	const variables: Record<string, string> = {
		colorScheme: theme.scheme,
		"--bg": palette.bg,
		"--panel": palette.panel,
		"--raised": palette.raised,
		"--line": palette.line,
		"--fg": palette.fg,
		"--fg2": palette.fg2,
		"--fg3": palette.fg3,
		"--accent": palette.accent,
		"--accent-ink": palette.accentInk,
		"--ok": palette.green,
		"--err": palette.red,
		"--syn-yellow": palette.yellow,
		"--syn-blue": palette.blue,
		"--syn-purple": palette.purple,
		"--hover-bg": `color-mix(in srgb, ${palette.accent} 8%, transparent)`,
		"--shadow": SHADOW[theme.scheme],
	};
	return variables as CSSProperties;
}
