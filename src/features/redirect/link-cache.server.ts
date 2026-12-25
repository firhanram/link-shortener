import type { ActiveLink } from "./redirect.server";

// Edits clear the key, but a redirect that read D1 just before an edit can
// write the old link back afterwards. The TTL bounds how long that lasts.
const TTL_SECONDS = 60 * 60;
// KV refuses expirations less than 60 seconds away.
const MIN_TTL_SECONDS = 60;

const cacheKey = (slug: string) => `link:${slug.toLowerCase()}`;

export async function readCachedLink(
	KV: KVNamespace,
	slug: string,
	now: number,
): Promise<ActiveLink | null> {
	const link = await KV.get<ActiveLink>(cacheKey(slug), "json");
	if (!link || (link.expiresAt !== null && link.expiresAt <= now)) return null;
	return link;
}

export async function cacheLink(
	KV: KVNamespace,
	slug: string,
	link: ActiveLink,
	now: number,
): Promise<void> {
	const untilExpiry =
		link.expiresAt === null
			? TTL_SECONDS
			: Math.floor((link.expiresAt - now) / 1000);
	const ttl = Math.min(TTL_SECONDS, untilExpiry);
	if (ttl < MIN_TTL_SECONDS) return;
	await KV.put(cacheKey(slug), JSON.stringify(link), { expirationTtl: ttl });
}

export async function forgetLinks(
	KV: KVNamespace,
	slugs: string[],
): Promise<void> {
	await Promise.all(
		[...new Set(slugs.map(cacheKey))].map((key) => KV.delete(key)),
	);
}
