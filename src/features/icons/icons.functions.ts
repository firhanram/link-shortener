import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireAccess } from "#/server/access";
import {
	getIcon,
	getIconGroups,
	ICON_COUNT,
	searchIcons,
} from "./icons.server";

export const fetchIconGroups = createServerFn()
	.middleware([requireAccess])
	.validator(z.object({ kind: z.enum(["link", "badge"]) }))
	.handler(({ data }) => ({
		groups: getIconGroups(data.kind),
		total: ICON_COUNT,
	}));

export const fetchMatchingIcons = createServerFn()
	.middleware([requireAccess])
	.validator(z.object({ query: z.string().max(60) }))
	.handler(({ data }) => searchIcons(data.query));

export const fetchIcon = createServerFn()
	.middleware([requireAccess])
	.validator(z.object({ name: z.string().max(60) }))
	.handler(({ data }) => getIcon(data.name));
