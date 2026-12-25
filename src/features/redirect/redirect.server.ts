import { linkFileKey } from "#/features/files/files.server";
import type { LinkDestination } from "#/features/links/links.schema";
import {
	LINK_COLUMNS,
	type LinkRow,
	toDestination,
} from "#/features/links/links.server";
import type { Visit } from "#/server/visitor.server";

export type ActiveLink = {
	id: string;
	destination: LinkDestination;
	expiresAt: number | null;
};

export async function findActiveLink(
	DB: D1Database,
	slug: string,
	now: number,
): Promise<ActiveLink | null> {
	const row = await DB.prepare(
		`SELECT ${LINK_COLUMNS} FROM links LEFT JOIN files ON files.id = links.file_id
		WHERE links.slug = ? AND (links.expires_at IS NULL OR links.expires_at > ?)`,
	)
		.bind(slug.toLowerCase(), now)
		.first<LinkRow>();
	return row
		? { id: row.id, destination: toDestination(row), expiresAt: row.expires_at }
		: null;
}

export async function recordClick(
	DB: D1Database,
	linkId: string,
	visit: Visit,
	visitor: string | null,
	now: number,
): Promise<void> {
	await DB.prepare(
		`INSERT INTO clicks
			(link_id, at, via_bio, referrer, medium, campaign, country, device, visitor)
		VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
	)
		.bind(
			linkId,
			now,
			visit.viaBio ? 1 : 0,
			visit.source,
			visit.medium,
			visit.campaign,
			visit.country,
			visit.device,
			visitor,
		)
		.run();
}

export async function respondWithDestination(
	FILES: R2Bucket,
	destination: LinkDestination,
): Promise<Response | null> {
	if (destination.kind === "url") {
		return new Response(null, {
			status: 302,
			headers: { location: destination.url, "cache-control": "no-store" },
		});
	}
	const object = await FILES.get(linkFileKey(destination.fileId));
	if (!object) return null;
	const mode = destination.disposition === "download" ? "attachment" : "inline";
	return new Response(object.body, {
		headers: {
			"content-type": destination.contentType,
			"content-length": String(object.size),
			"content-disposition": `${mode}; filename*=UTF-8''${encodeRfc5987(destination.name)}`,
			"cache-control": "no-store",
			"x-content-type-options": "nosniff",
		},
	});
}

function encodeRfc5987(name: string): string {
	return encodeURIComponent(name).replace(
		/['()*]/g,
		(char) => `%${char.charCodeAt(0).toString(16).toUpperCase()}`,
	);
}

export async function suggestSlugs(
	DB: D1Database,
	now: number,
): Promise<string[]> {
	const { results } = await DB.prepare(
		`SELECT links.slug FROM bio_links JOIN links ON links.id = bio_links.link_id
		WHERE bio_links.visible = 1 AND (links.expires_at IS NULL OR links.expires_at > ?)
		ORDER BY bio_links.position LIMIT 3`,
	)
		.bind(now)
		.all<{ slug: string }>();
	return results.map((row) => row.slug);
}
