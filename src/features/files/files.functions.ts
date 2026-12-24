import { env, waitUntil } from "cloudflare:workers";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireAccess } from "#/server/access";
import { fileFrom } from "./file-rules";
import {
	discardFile,
	purgeAbandonedFiles,
	storeLinkFile,
} from "./files.server";

export const uploadLinkFile = createServerFn({ method: "POST" })
	.middleware([requireAccess])
	.validator(fileFrom)
	.handler(async ({ data }) => {
		const now = Date.now();
		waitUntil(purgeAbandonedFiles(env, now));
		return storeLinkFile(env, data, now);
	});

export const discardLinkFile = createServerFn({ method: "POST" })
	.middleware([requireAccess])
	.validator(z.object({ id: z.uuid() }))
	.handler(({ data }) => discardFile(env, data.id));
