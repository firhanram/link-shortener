import { linkFileKey } from "#/features/files/files.server";
import { forgetLinks } from "#/features/redirect/link-cache.server";
import { guessFileIcon, guessIcon } from "#/lib/icon-guess";
import { slugCandidates, slugError } from "#/lib/slug";
import { displayUrl } from "#/lib/url";
import type {
	Disposition,
	LinkDestination,
	LinkItem,
	LinksOverview,
	SaveLinkInput,
	SaveLinkResult,
	SlugStatus,
} from "./links.schema";

type Bindings = Pick<Env, "DB" | "FILES" | "LINK_CACHE">;

export type LinkRow = {
	id: string;
	slug: string;
	title: string;
	url: string | null;
	file_id: string | null;
	disposition: Disposition;
	expires_at: number | null;
	created_at: number;
	file_name: string | null;
	file_size: number | null;
	file_type: string | null;
};

export const LINK_COLUMNS = `
	links.id, links.slug, links.title, links.url, links.file_id, links.disposition,
	links.expires_at, links.created_at, files.name AS file_name,
	files.size AS file_size, files.content_type AS file_type`;

const DAY = 24 * 60 * 60 * 1000;

export function toDestination(row: LinkRow): LinkDestination {
	if (row.file_id) {
		return {
			kind: "file",
			fileId: row.file_id,
			name: row.file_name ?? "file",
			size: row.file_size ?? 0,
			contentType: row.file_type ?? "application/octet-stream",
			disposition: row.disposition,
		};
	}
	return { kind: "url", url: row.url ?? "" };
}

export async function getLinksOverview(
	DB: D1Database,
	now: number,
): Promise<LinksOverview> {
	const [links, days] = await DB.batch<Record<string, unknown>>([
		DB.prepare(
			`SELECT ${LINK_COLUMNS}, bio_links.id AS bio_id,
				(SELECT COUNT(*) FROM clicks WHERE clicks.link_id = links.id) AS clicks
			FROM links
			LEFT JOIN files ON files.id = links.file_id
			LEFT JOIN bio_links ON bio_links.link_id = links.id
			ORDER BY clicks DESC, links.created_at DESC`,
		),
		// D1 binds numbers as REAL, so the division needs a cast to count whole days.
		DB.prepare(
			`SELECT CAST((?1 - at) / ${DAY} AS INTEGER) AS days_ago, COUNT(*) AS clicks
			FROM clicks WHERE at > ?1 - ${14 * DAY} AND at <= ?1 GROUP BY days_ago`,
		).bind(now),
	]);

	const byDaysAgo = new Map(
		(days?.results as { days_ago: number; clicks: number }[]).map((row) => [
			row.days_ago,
			row.clicks,
		]),
	);
	const clicksOn = (daysAgo: number) => byDaysAgo.get(daysAgo) ?? 0;
	const week = [6, 5, 4, 3, 2, 1, 0].map(clicksOn);
	const lastWeek = [13, 12, 11, 10, 9, 8, 7].map(clicksOn);
	const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);

	return {
		links: (
			links?.results as (LinkRow & { bio_id: string | null; clicks: number })[]
		).map(
			(row): LinkItem => ({
				id: row.id,
				slug: row.slug,
				title: row.title,
				destination: toDestination(row),
				expiresAt: row.expires_at,
				createdAt: row.created_at,
				clicks: row.clicks,
				inBio: row.bio_id !== null,
			}),
		),
		clicksThisWeek: sum(week),
		clicksLastWeek: sum(lastWeek),
		dailyClicks: week,
	};
}

export async function getSlugStatus(
	DB: D1Database,
	input: { slug: string; url: string | null; exceptId: string | null },
): Promise<SlugStatus> {
	const invalid = slugError(input.slug);
	if (invalid) return { available: false, message: invalid, suggestions: [] };

	const owner = await DB.prepare(
		`SELECT ${LINK_COLUMNS} FROM links
		LEFT JOIN files ON files.id = links.file_id
		WHERE links.slug = ? AND links.id IS NOT ?`,
	)
		.bind(input.slug, input.exceptId)
		.first<LinkRow>();
	if (!owner) return { available: true };

	const candidates = slugCandidates(input.slug, input.url);
	const { results } = await DB.prepare(
		`SELECT slug FROM links WHERE slug IN (${candidates.map(() => "?").join(", ")})`,
	)
		.bind(...candidates)
		.all<{ slug: string }>();
	const taken = new Set(results.map((row) => row.slug));
	const destination = toDestination(owner);
	const target =
		destination.kind === "url" ? displayUrl(destination.url) : destination.name;
	return {
		available: false,
		message: `/${input.slug} already exists → ${target}`,
		suggestions: candidates.filter((slug) => !taken.has(slug)).slice(0, 3),
	};
}

export function insertBioLinkForLink(
	DB: D1Database,
	linkId: string,
	icon: string | null,
): D1PreparedStatement {
	return DB.prepare(
		`INSERT INTO bio_links (id, link_id, icon, position)
		VALUES (?, ?, ?, (SELECT COALESCE(MAX(position), -1) + 1 FROM bio_links))
		ON CONFLICT (link_id) DO NOTHING`,
	).bind(crypto.randomUUID(), linkId, icon);
}

export function markBioPublished(
	DB: D1Database,
	now: number,
): D1PreparedStatement {
	return DB.prepare("UPDATE profile SET published_at = ? WHERE id = 1").bind(
		now,
	);
}

function saveFailure(error: unknown, slug: string): SaveLinkResult {
	const message = error instanceof Error ? error.message : "";
	if (message.includes("UNIQUE constraint failed: links.slug")) {
		return { ok: false, field: "slug", message: `/${slug} already exists` };
	}
	throw error;
}

async function findFile(DB: D1Database, fileId: string, linkId: string | null) {
	return DB.prepare(
		`SELECT content_type FROM files WHERE id = ?1
		AND NOT EXISTS (SELECT 1 FROM links WHERE file_id = ?1 AND id IS NOT ?2)`,
	)
		.bind(fileId, linkId)
		.first<{ content_type: string }>();
}

const FILE_MISSING: SaveLinkResult = {
	ok: false,
	field: "destination",
	message: "upload the file again",
};

export async function createLink(
	DB: D1Database,
	input: SaveLinkInput,
	now: number,
	icon?: string | null,
): Promise<SaveLinkResult> {
	const { destination, slug } = input;
	const id = crypto.randomUUID();
	const statements: D1PreparedStatement[] = [];
	let guessedIcon: string;

	if (destination.kind === "file") {
		const file = await findFile(DB, destination.fileId, null);
		if (!file) return FILE_MISSING;
		guessedIcon = guessFileIcon(file.content_type);
		statements.push(
			DB.prepare("UPDATE files SET claimed = 1 WHERE id = ?").bind(
				destination.fileId,
			),
		);
	} else {
		guessedIcon = guessIcon(destination.url);
	}

	statements.push(
		DB.prepare(
			`INSERT INTO links (id, slug, title, url, file_id, disposition, expires_at, created_at)
			VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
		).bind(
			id,
			slug,
			input.title,
			destination.kind === "url" ? destination.url : null,
			destination.kind === "file" ? destination.fileId : null,
			destination.kind === "file" ? destination.disposition : "view",
			input.expiresAt,
			now,
		),
	);
	if (input.inBio) {
		statements.push(
			insertBioLinkForLink(DB, id, icon === undefined ? guessedIcon : icon),
			markBioPublished(DB, now),
		);
	}

	try {
		await DB.batch(statements);
	} catch (error) {
		return saveFailure(error, slug);
	}
	return { ok: true, id, slug };
}

export async function updateLink(
	{ DB, FILES, LINK_CACHE }: Bindings,
	id: string,
	input: SaveLinkInput,
	now: number,
): Promise<SaveLinkResult> {
	const current = await DB.prepare(
		"SELECT slug, file_id FROM links WHERE id = ?",
	)
		.bind(id)
		.first<{ slug: string; file_id: string | null }>();
	if (!current) throw new Error("This link no longer exists.");

	const { destination } = input;
	const nextFileId = destination.kind === "file" ? destination.fileId : null;
	const file = nextFileId ? await findFile(DB, nextFileId, id) : null;
	if (nextFileId && !file) return FILE_MISSING;
	const replacedFileId =
		current.file_id !== nextFileId ? current.file_id : null;

	const statements = [
		DB.prepare(
			`UPDATE links SET slug = ?, title = ?, url = ?, file_id = ?, disposition = ?, expires_at = ?
			WHERE id = ?`,
		).bind(
			input.slug,
			input.title,
			destination.kind === "url" ? destination.url : null,
			nextFileId,
			destination.kind === "file" ? destination.disposition : "view",
			input.expiresAt,
			id,
		),
		DB.prepare("UPDATE files SET claimed = 1 WHERE id = ?").bind(nextFileId),
		DB.prepare("DELETE FROM files WHERE id = ?").bind(replacedFileId),
		input.inBio
			? insertBioLinkForLink(
					DB,
					id,
					file
						? guessFileIcon(file.content_type)
						: guessIcon(destination.kind === "url" ? destination.url : ""),
				)
			: DB.prepare("DELETE FROM bio_links WHERE link_id = ?").bind(id),
		markBioPublished(DB, now),
	];
	try {
		await DB.batch(statements);
	} catch (error) {
		return saveFailure(error, input.slug);
	}
	await forgetLinks(LINK_CACHE, [current.slug, input.slug]);
	if (replacedFileId) await FILES.delete(linkFileKey(replacedFileId));
	return { ok: true, id, slug: input.slug };
}

export async function setLinkInBio(
	DB: D1Database,
	id: string,
	inBio: boolean,
	now: number,
): Promise<void> {
	if (!inBio) {
		await DB.batch([
			DB.prepare("DELETE FROM bio_links WHERE link_id = ?").bind(id),
			markBioPublished(DB, now),
		]);
		return;
	}
	const row = await DB.prepare(
		`SELECT ${LINK_COLUMNS} FROM links LEFT JOIN files ON files.id = links.file_id
		WHERE links.id = ?`,
	)
		.bind(id)
		.first<LinkRow>();
	if (!row) throw new Error("This link no longer exists.");
	const icon = row.file_type
		? guessFileIcon(row.file_type)
		: guessIcon(row.url ?? "");
	await DB.batch([
		insertBioLinkForLink(DB, id, icon),
		markBioPublished(DB, now),
	]);
}

export async function deleteLink(
	{ DB, FILES, LINK_CACHE }: Bindings,
	id: string,
	now: number,
): Promise<void> {
	const row = await DB.prepare(
		`SELECT links.slug, links.file_id, bio_links.favicon_key FROM links
		LEFT JOIN bio_links ON bio_links.link_id = links.id WHERE links.id = ?`,
	)
		.bind(id)
		.first<{
			slug: string;
			file_id: string | null;
			favicon_key: string | null;
		}>();
	if (!row) return;
	await DB.batch([
		DB.prepare("DELETE FROM links WHERE id = ?").bind(id),
		DB.prepare("DELETE FROM files WHERE id = ?").bind(row.file_id),
		markBioPublished(DB, now),
	]);
	await forgetLinks(LINK_CACHE, [row.slug]);
	const keys = [
		row.file_id ? linkFileKey(row.file_id) : null,
		row.favicon_key,
	].filter((key) => key !== null);
	if (keys.length > 0) await FILES.delete(keys);
}
