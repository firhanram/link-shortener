import { env } from "cloudflare:workers";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireAccess } from "#/server/access";
import { saveLinkSchema } from "./links.schema";
import {
	createLink,
	deleteLink,
	getLinksOverview,
	getSlugStatus,
	setLinkInBio,
	updateLink,
} from "./links.server";

export const fetchLinks = createServerFn()
	.middleware([requireAccess])
	.handler(() => getLinksOverview(env.DB, Date.now()));

export const fetchSlugStatus = createServerFn()
	.middleware([requireAccess])
	.validator(
		z.object({
			slug: z.string(),
			url: z.url().nullable(),
			exceptId: z.uuid().nullable(),
		}),
	)
	.handler(({ data }) => getSlugStatus(env.DB, data));

export const saveNewLink = createServerFn({ method: "POST" })
	.middleware([requireAccess])
	.validator(saveLinkSchema)
	.handler(({ data }) => createLink(env.DB, data, Date.now()));

export const saveExistingLink = createServerFn({ method: "POST" })
	.middleware([requireAccess])
	.validator(z.object({ id: z.uuid(), link: saveLinkSchema }))
	.handler(({ data }) => updateLink(env, data.id, data.link, Date.now()));

export const saveLinkInBio = createServerFn({ method: "POST" })
	.middleware([requireAccess])
	.validator(z.object({ id: z.uuid(), inBio: z.boolean() }))
	.handler(({ data }) => setLinkInBio(env.DB, data.id, data.inBio, Date.now()));

export const removeLink = createServerFn({ method: "POST" })
	.middleware([requireAccess])
	.validator(z.object({ id: z.uuid() }))
	.handler(({ data }) => deleteLink(env, data.id, Date.now()));
