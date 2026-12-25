import { readVisit, visitorId } from "#/server/visitor.server";
import { cacheLink, readCachedLink } from "./link-cache.server";
import {
	type ActiveLink,
	findActiveLink,
	recordClick,
	respondWithDestination,
} from "./redirect.server";

type Bindings = Pick<
	Env,
	"DB" | "FILES" | "LINK_CACHE" | "VISITOR_HASH_SECRET"
>;

export async function openLink(
	bindings: Bindings,
	request: Request,
	slug: string,
	waitUntil: (promise: Promise<unknown>) => void,
): Promise<Response | null> {
	const now = Date.now();
	const link = await lookUpLink(bindings, slug, now, waitUntil);
	if (!link) return null;
	const response = await respondWithDestination(
		bindings.FILES,
		link.destination,
	);
	const visit = readVisit(request);
	if (response && visit.counts) {
		waitUntil(
			visitorId(request, bindings.VISITOR_HASH_SECRET).then((visitor) =>
				recordClick(bindings.DB, link.id, visit, visitor, now),
			),
		);
	}
	return response;
}

async function lookUpLink(
	{ DB, LINK_CACHE }: Bindings,
	slug: string,
	now: number,
	waitUntil: (promise: Promise<unknown>) => void,
): Promise<ActiveLink | null> {
	const cached = await readCachedLink(LINK_CACHE, slug, now).catch(() => null);
	if (cached) return cached;
	const link = await findActiveLink(DB, slug, now);
	if (link) {
		waitUntil(cacheLink(LINK_CACHE, slug, link, now).catch(() => {}));
	}
	return link;
}
