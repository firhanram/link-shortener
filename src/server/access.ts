import { env } from "cloudflare:workers";
import { createMiddleware } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { hasValidAccessToken, isDashboardPath } from "./access.server";

async function isAllowed(request: Request): Promise<boolean> {
	// Vite replaces this with `false` in builds, so the local bypass can't ship.
	if (import.meta.env.DEV) return true;
	return hasValidAccessToken(request, {
		teamDomain: env.ACCESS_TEAM_DOMAIN,
		audience: env.ACCESS_AUD,
	});
}

function forbidden(): Response {
	return new Response("Sign in through Cloudflare Access to open this page.", {
		status: 403,
		headers: { "content-type": "text/plain; charset=utf-8" },
	});
}

export const guardDashboardPages = createMiddleware().server(
	async ({ next, request }) => {
		const { pathname } = new URL(request.url);
		if (isDashboardPath(pathname) && !(await isAllowed(request))) {
			throw forbidden();
		}
		return next();
	},
);

// The router also matches spellings of /dashboard that an Access rule may miss,
// so every private server function checks the token itself.
export const requireAccess = createMiddleware({ type: "function" }).server(
	async ({ next }) => {
		if (!(await isAllowed(getRequest()))) throw forbidden();
		return next();
	},
);
