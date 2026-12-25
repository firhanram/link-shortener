import { z } from "zod";
import type { IconImage } from "#/features/icons/icon";
import { titleSchema } from "#/features/links/links.schema";
import { slugSchema } from "#/lib/slug";
import { webUrlSchema } from "#/lib/url";
import { BIO_THEME_IDS, type BioThemeId } from "./bio-themes";

export const BIO_MAX_LENGTH = 160;

export const BADGE_COLORS = [
	"gray",
	"green",
	"amber",
	"blue",
	"purple",
	"red",
] as const;
export const badgeColorSchema = z.enum(BADGE_COLORS);
export type BadgeColor = z.infer<typeof badgeColorSchema>;

export const bioThemeSchema = z.enum(BIO_THEME_IDS);

export const iconNameSchema = z.string().max(60).nullable();

export const profileSchema = z.object({
	name: z
		.string()
		.trim()
		.min(1, "enter a name")
		.max(40, "name can be 40 characters at most"),
	tagline: z.string().trim().max(60, "tagline can be 60 characters at most"),
	bio: z
		.string()
		.trim()
		.max(BIO_MAX_LENGTH, `bio can be ${BIO_MAX_LENGTH} characters at most`),
});
export type ProfileInput = z.infer<typeof profileSchema>;

export const badgeSchema = z.object({
	id: z.uuid(),
	label: z.string().trim().min(1, "enter some text").max(40),
	icon: iconNameSchema,
	color: badgeColorSchema,
});
export type BadgeInput = z.infer<typeof badgeSchema>;

export const socialSchema = z.object({
	id: z.uuid(),
	value: z.string().trim().min(1).max(200),
	icon: iconNameSchema,
});
export type SocialInput = z.infer<typeof socialSchema>;

export const badgeListSchema = z.array(badgeSchema).max(8);
export const socialListSchema = z.array(socialSchema).max(8);

export const addBioLinkSchema = z.discriminatedUnion("from", [
	z.object({
		from: z.literal("short-link"),
		linkId: z.uuid(),
		label: titleSchema,
		icon: iconNameSchema,
	}),
	z.object({
		from: z.literal("url"),
		url: webUrlSchema,
		label: titleSchema,
		icon: iconNameSchema,
		slug: slugSchema.nullable(),
	}),
]);
export type AddBioLinkInput = z.infer<typeof addBioLinkSchema>;

export const editBioLinkSchema = z.object({
	id: z.uuid(),
	label: titleSchema.optional(),
	icon: iconNameSchema.optional(),
	visible: z.boolean().optional(),
});
export type EditBioLinkInput = z.infer<typeof editBioLinkSchema>;

export type Badge = BadgeInput & { image: IconImage };
export type Social = SocialInput & {
	label: string;
	url: string;
	image: IconImage;
};

export type Profile = {
	name: string;
	tagline: string;
	bio: string;
	avatarUrl: string | null;
	badges: Badge[];
	socials: Social[];
	theme: BioThemeId;
};

export type PublicBioLink = {
	id: string;
	label: string;
	href: string;
	image: IconImage;
};

export type PublicBio = { profile: Profile; links: PublicBioLink[] };

export type BioLinkItem = PublicBioLink & {
	linkId: string | null;
	icon: string | null;
	url: string | null;
	visible: boolean;
	expired: boolean;
	clicks: number | null;
};

export type BioOverview = {
	profile: Profile;
	links: BioLinkItem[];
	publishedAt: number;
	publishedAgo: string;
};
