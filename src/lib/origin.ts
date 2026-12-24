import { createIsomorphicFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";

export const getOrigin = createIsomorphicFn()
	.server(() => new URL(getRequest().url).origin)
	.client(() => window.location.origin);

export function getSiteHost(): string {
	return new URL(getOrigin()).host;
}
