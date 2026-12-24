import { env } from "cloudflare:workers";
import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { z } from "zod";
import { requireAccess } from "#/server/access";
import { analyticsFilterSchema } from "./analytics.schema";
import { getAnalytics, getClickLog } from "./analytics.server";

function viewerTimeZone(): string {
	const { cf } = getRequest() as { cf?: { timezone?: string } };
	return cf?.timezone ?? "UTC";
}

export const fetchAnalytics = createServerFn()
	.middleware([requireAccess])
	.validator(analyticsFilterSchema)
	.handler(({ data }) =>
		getAnalytics(env.DB, data, Date.now(), viewerTimeZone()),
	);

export const fetchClickLog = createServerFn()
	.middleware([requireAccess])
	.validator(z.object({ linkId: z.uuid().nullable() }))
	.handler(({ data }) =>
		getClickLog(env.DB, data.linkId, viewerTimeZone(), Date.now()),
	);
