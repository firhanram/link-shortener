import { readVisit, visitorId } from "#/server/visitor.server";
import {
	findActiveLink,
	recordClick,
	respondWithDestination,
} from "./redirect.server";

export async function openLink(
	bindings: Env,
	request: Request,
	slug: string,
	waitUntil: (promise: Promise<unknown>) => void,
): Promise<Response | null> {
	const now = Date.now();
	const link = await findActiveLink(bindings.DB, slug, now);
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
