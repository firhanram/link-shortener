import { z } from "zod";

export const RESERVED_SLUGS = [
	"dashboard",
	"assets",
	"cdn-cgi",
	"api",
	"files",
] as const;

export const SLUG_MAX_LENGTH = 64;

export const slugSchema = z
	.string()
	.trim()
	.min(1, "enter a slug")
	.max(SLUG_MAX_LENGTH, `slug can be ${SLUG_MAX_LENGTH} characters at most`)
	.regex(
		/^[a-z0-9][a-z0-9-]*$/,
		"use lowercase letters, numbers and hyphens, starting with a letter or number",
	)
	.refine((slug) => !(RESERVED_SLUGS as readonly string[]).includes(slug), {
		message: "this name is reserved",
	});

export function slugError(slug: string): string | null {
	const result = slugSchema.safeParse(slug);
	return result.success ? null : (result.error.issues[0]?.message ?? null);
}

export function toSlug(text: string): string {
	return text
		.normalize("NFKD")
		.replace(/[\u0300-\u036f]/g, "")
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, "-")
		.replace(/^-+|-+$/g, "")
		.slice(0, SLUG_MAX_LENGTH)
		.replace(/-+$/, "");
}

export function slugFromUrl(url: string): string {
	const { hostname, pathname } = new URL(url);
	const segments = pathname.split("/").filter(Boolean);
	const last = segments.at(-1)?.replace(/\.[a-z0-9]{1,5}$/i, "") ?? "";
	return toSlug(last) || siteName(hostname);
}

export function siteName(hostname: string): string {
	const labels = hostname.replace(/^www\./, "").split(".");
	return toSlug(labels.length > 1 ? (labels.at(-2) ?? "") : (labels[0] ?? ""));
}

const RANDOM_ALPHABET = "abcdefghjkmnpqrstuvwxyz23456789";

export function randomSlug(length = 6): string {
	const bytes = crypto.getRandomValues(new Uint8Array(length));
	return Array.from(
		bytes,
		(byte) => RANDOM_ALPHABET[byte % RANDOM_ALPHABET.length],
	).join("");
}

export function slugCandidates(slug: string, url: string | null): string[] {
	const fromUrl = url ? slugFromUrl(url) : "";
	const candidates = [
		fromUrl && fromUrl !== slug ? `${slug}-${fromUrl}` : "",
		fromUrl,
		fromUrl ? `${fromUrl}-link` : "",
		`${slug}-2`,
		`${slug}-new`,
	];
	return [...new Set(candidates)].filter(
		(candidate) => candidate !== slug && slugError(candidate) === null,
	);
}
