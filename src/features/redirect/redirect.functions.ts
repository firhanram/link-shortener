import { env } from "cloudflare:workers";
import { createServerFn } from "@tanstack/react-start";
import { setResponseStatus } from "@tanstack/react-start/server";
import { suggestSlugs } from "./redirect.server";

export const describeMissingLink = createServerFn().handler(async () => {
	setResponseStatus(404);
	return { suggestions: await suggestSlugs(env.DB, Date.now()) };
});
