import { z } from "zod";
import { slugSchema } from "#/lib/slug";
import { webUrlSchema } from "#/lib/url";

export const dispositionSchema = z.enum(["view", "download"]);
export type Disposition = z.infer<typeof dispositionSchema>;

export const titleSchema = z
	.string()
	.trim()
	.min(1, "enter a title")
	.max(120, "title can be 120 characters at most");

export const destinationSchema = z.discriminatedUnion("kind", [
	z.object({ kind: z.literal("url"), url: webUrlSchema }),
	z.object({
		kind: z.literal("file"),
		fileId: z.uuid(),
		disposition: dispositionSchema,
	}),
]);

export const saveLinkSchema = z.object({
	slug: slugSchema,
	title: titleSchema,
	destination: destinationSchema,
	expiresAt: z.number().int().positive().nullable(),
	inBio: z.boolean(),
});
export type SaveLinkInput = z.infer<typeof saveLinkSchema>;

export type LinkDestination =
	| { kind: "url"; url: string }
	| {
			kind: "file";
			fileId: string;
			name: string;
			size: number;
			contentType: string;
			disposition: Disposition;
	  };

export type LinkItem = {
	id: string;
	slug: string;
	title: string;
	destination: LinkDestination;
	expiresAt: number | null;
	createdAt: number;
	clicks: number;
	inBio: boolean;
};

export type LinksOverview = {
	links: LinkItem[];
	clicksThisWeek: number;
	clicksLastWeek: number;
	dailyClicks: number[];
};

export type SaveLinkResult =
	| { ok: true; id: string; slug: string }
	| { ok: false; field: "slug" | "destination"; message: string };

export type SlugStatus =
	| { available: true }
	| {
			available: false;
			message: string;
			suggestions: string[];
	  };
