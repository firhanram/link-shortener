import { env, waitUntil } from "cloudflare:workers";
import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { z } from "zod";
import { fileFrom } from "#/features/files/file-rules";
import { requireAccess } from "#/server/access";
import { readVisit, visitorId } from "#/server/visitor.server";
import {
	addBioLinkSchema,
	badgeListSchema,
	bioThemeSchema,
	editBioLinkSchema,
	profileSchema,
	socialListSchema,
} from "./bio.schema";
import {
	addBioLink,
	editBioLink,
	getBioOverview,
	getPublicBio,
	recordBioView,
	removeBioLink,
	reorderBioLinks,
	updateAvatar,
	updateBadges,
	updateProfile,
	updateSocials,
	updateTheme,
} from "./bio.server";
import { inspectPage } from "./page-inspector.server";

export const openPublicBio = createServerFn().handler(async () => {
	const request = getRequest();
	const now = Date.now();
	const visit = readVisit(request);
	if (visit.counts) {
		waitUntil(
			visitorId(request, env.VISITOR_HASH_SECRET).then((visitor) =>
				recordBioView(env.DB, visitor, now),
			),
		);
	}
	return getPublicBio(env.DB, now, visit);
});

export const fetchBio = createServerFn()
	.middleware([requireAccess])
	.handler(() => getBioOverview(env.DB, Date.now()));

export const inspectUrl = createServerFn()
	.middleware([requireAccess])
	.validator(z.object({ url: z.url({ protocol: /^https?$/ }) }))
	.handler(async ({ data }) => ({
		...(await inspectPage(data.url)),
		checkedAt: Date.now(),
	}));

export const saveNewBioLink = createServerFn({ method: "POST" })
	.middleware([requireAccess])
	.validator(addBioLinkSchema)
	.handler(({ data }) => addBioLink(env, data, Date.now()));

export const saveBioLink = createServerFn({ method: "POST" })
	.middleware([requireAccess])
	.validator(editBioLinkSchema)
	.handler(({ data }) => editBioLink(env, data, Date.now()));

export const deleteBioLink = createServerFn({ method: "POST" })
	.middleware([requireAccess])
	.validator(z.object({ id: z.uuid() }))
	.handler(({ data }) => removeBioLink(env, data.id, Date.now()));

export const saveBioOrder = createServerFn({ method: "POST" })
	.middleware([requireAccess])
	.validator(z.object({ ids: z.array(z.uuid()) }))
	.handler(({ data }) => reorderBioLinks(env.DB, data.ids, Date.now()));

export const saveProfile = createServerFn({ method: "POST" })
	.middleware([requireAccess])
	.validator(profileSchema)
	.handler(({ data }) => updateProfile(env.DB, data, Date.now()));

export const saveBadges = createServerFn({ method: "POST" })
	.middleware([requireAccess])
	.validator(badgeListSchema)
	.handler(({ data }) => updateBadges(env.DB, data, Date.now()));

export const saveSocials = createServerFn({ method: "POST" })
	.middleware([requireAccess])
	.validator(socialListSchema)
	.handler(({ data }) => updateSocials(env.DB, data, Date.now()));

export const saveBioTheme = createServerFn({ method: "POST" })
	.middleware([requireAccess])
	.validator(z.object({ theme: bioThemeSchema }))
	.handler(({ data }) => updateTheme(env.DB, data.theme, Date.now()));

export const uploadAvatar = createServerFn({ method: "POST" })
	.middleware([requireAccess])
	.validator(fileFrom)
	.handler(({ data }) => updateAvatar(env, data, Date.now()));

export const removeAvatar = createServerFn({ method: "POST" })
	.middleware([requireAccess])
	.handler(() => updateAvatar(env, null, Date.now()));
