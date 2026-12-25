import { storeAvatar } from "#/features/files/files.server";
import { FAVICON } from "#/features/icons/icon";
import { iconExists, toIconImage } from "#/features/icons/icons.server";
import type { SaveLinkResult } from "#/features/links/links.schema";
import {
	createLink,
	insertBioLinkForLink,
	markBioPublished,
} from "#/features/links/links.server";
import { timeAgo } from "#/lib/format";
import { bioLinkQuery, type Origin } from "#/server/visitor.server";
import type {
	AddBioLinkInput,
	BadgeInput,
	BioLinkItem,
	BioOverview,
	EditBioLinkInput,
	Profile,
	ProfileInput,
	PublicBio,
	SocialInput,
} from "./bio.schema";
import { type BioThemeId, toBioThemeId } from "./bio-themes";
import { storeFavicon } from "./page-inspector.server";
import { resolveSocial } from "./social";

type Bindings = Pick<Env, "DB" | "FILES">;

type ProfileRow = {
	name: string;
	tagline: string;
	bio: string;
	avatar_key: string | null;
	badges: string;
	socials: string;
	theme: string;
	published_at: number;
};

type BioLinkRow = {
	id: string;
	link_id: string | null;
	slug: string | null;
	url: string | null;
	label: string;
	icon: string | null;
	favicon_key: string | null;
	visible: number;
	expires_at: number | null;
	clicks: number;
};

export type AddBioLinkResult = { ok: true } | (SaveLinkResult & { ok: false });

function toProfile(row: ProfileRow): Profile {
	const badges = JSON.parse(row.badges) as BadgeInput[];
	const socials = JSON.parse(row.socials) as SocialInput[];
	return {
		name: row.name,
		tagline: row.tagline,
		bio: row.bio,
		avatarUrl: row.avatar_key ? `/files/${row.avatar_key}` : null,
		badges: badges.map((badge) => ({
			...badge,
			image: toIconImage(badge.icon),
		})),
		socials: socials.flatMap((social) => {
			const resolved = resolveSocial(social.value, social.icon);
			if (!resolved.ok) return [];
			return {
				...social,
				label: resolved.label,
				url: resolved.url,
				image: toIconImage(social.icon ?? resolved.icon),
			};
		}),
		theme: toBioThemeId(row.theme),
	};
}

async function readProfile(DB: D1Database): Promise<ProfileRow> {
	const row = await DB.prepare(
		"SELECT * FROM profile WHERE id = 1",
	).first<ProfileRow>();
	if (!row) throw new Error("The database has no profile. Run the migrations.");
	return row;
}

export async function getBioOverview(
	DB: D1Database,
	now: number,
): Promise<BioOverview> {
	const [profile, links] = await Promise.all([
		readProfile(DB),
		DB.prepare(
			`SELECT bio_links.id, bio_links.link_id, bio_links.url, bio_links.icon,
				bio_links.favicon_key, bio_links.visible, links.slug, links.expires_at,
				COALESCE(bio_links.label, links.title) AS label,
				(SELECT COUNT(*) FROM clicks WHERE clicks.link_id = bio_links.link_id) AS clicks
			FROM bio_links LEFT JOIN links ON links.id = bio_links.link_id
			ORDER BY bio_links.position`,
		).all<BioLinkRow>(),
	]);
	return {
		profile: toProfile(profile),
		publishedAt: profile.published_at,
		publishedAgo: timeAgo(profile.published_at, now),
		links: links.results.map(
			(row): BioLinkItem => ({
				id: row.id,
				linkId: row.link_id,
				label: row.label,
				href: row.slug ? `/${row.slug}` : (row.url ?? "/"),
				url: row.url,
				icon: row.icon,
				image: toIconImage(row.icon, row.favicon_key),
				visible: row.visible === 1,
				expired: row.expires_at !== null && row.expires_at <= now,
				clicks: row.link_id ? row.clicks : null,
			}),
		),
	};
}

export async function getPublicBio(
	DB: D1Database,
	now: number,
	origin?: Origin,
): Promise<PublicBio> {
	const query = origin ? bioLinkQuery(origin) : "";
	const { profile, links } = await getBioOverview(DB, now);
	return {
		profile,
		links: links
			.filter((link) => link.visible && !link.expired)
			.map(({ id, label, href, image, linkId }) => ({
				id,
				label,
				href: linkId ? href + query : href,
				image,
			})),
	};
}

export async function recordBioView(
	DB: D1Database,
	visitor: string | null,
	now: number,
): Promise<void> {
	await DB.prepare("INSERT INTO bio_views (at, visitor) VALUES (?, ?)")
		.bind(now, visitor)
		.run();
}

function assertIcon(icon: string | null): void {
	if (icon && icon !== FAVICON && !iconExists(icon)) {
		throw new Error("Unknown icon.");
	}
}

async function destinationOf(
	DB: D1Database,
	linkId: string,
): Promise<string | null> {
	const row = await DB.prepare("SELECT url FROM links WHERE id = ?")
		.bind(linkId)
		.first<{ url: string | null }>();
	return row?.url ?? null;
}

export async function addBioLink(
	{ DB, FILES }: Bindings,
	input: AddBioLinkInput,
	now: number,
): Promise<AddBioLinkResult> {
	assertIcon(input.icon);
	let id: string;

	if (input.from === "short-link") {
		await DB.batch([
			insertBioLinkForLink(DB, input.linkId, input.icon),
			DB.prepare("UPDATE links SET title = ? WHERE id = ?").bind(
				input.label,
				input.linkId,
			),
			markBioPublished(DB, now),
		]);
		id = input.linkId;
	} else if (input.slug) {
		const created = await createLink(
			DB,
			{
				slug: input.slug,
				title: input.label,
				destination: { kind: "url", url: input.url },
				expiresAt: null,
				inBio: true,
			},
			now,
			input.icon,
		);
		if (!created.ok) return created;
		id = created.id;
	} else {
		id = crypto.randomUUID();
		await DB.batch([
			DB.prepare(
				`INSERT INTO bio_links (id, url, label, icon, position)
				VALUES (?, ?, ?, ?, (SELECT COALESCE(MAX(position), -1) + 1 FROM bio_links))`,
			).bind(id, input.url, input.label, input.icon),
			markBioPublished(DB, now),
		]);
	}

	if (input.icon === FAVICON) {
		const page =
			input.from === "url" ? input.url : await destinationOf(DB, input.linkId);
		const key = page ? await storeFavicon(FILES, page) : null;
		await DB.prepare(
			"UPDATE bio_links SET favicon_key = ?1, icon = ?2 WHERE id = ?3 OR link_id = ?3",
		)
			.bind(key, key ? FAVICON : "globe", id)
			.run();
	}
	return { ok: true };
}

export async function editBioLink(
	{ DB, FILES }: Bindings,
	input: EditBioLinkInput,
	now: number,
): Promise<void> {
	const row = await DB.prepare(
		`SELECT bio_links.link_id, bio_links.favicon_key,
			COALESCE(bio_links.url, links.url) AS page
		FROM bio_links LEFT JOIN links ON links.id = bio_links.link_id
		WHERE bio_links.id = ?`,
	)
		.bind(input.id)
		.first<{
			link_id: string | null;
			favicon_key: string | null;
			page: string | null;
		}>();
	if (!row) throw new Error("This bio link no longer exists.");

	const statements = [markBioPublished(DB, now)];
	if (input.label !== undefined) {
		statements.push(
			row.link_id
				? DB.prepare("UPDATE links SET title = ? WHERE id = ?").bind(
						input.label,
						row.link_id,
					)
				: DB.prepare("UPDATE bio_links SET label = ? WHERE id = ?").bind(
						input.label,
						input.id,
					),
		);
	}
	if (input.visible !== undefined) {
		statements.push(
			DB.prepare("UPDATE bio_links SET visible = ? WHERE id = ?").bind(
				input.visible ? 1 : 0,
				input.id,
			),
		);
	}
	if (input.icon !== undefined) {
		assertIcon(input.icon);
		const faviconKey =
			input.icon === FAVICON && row.page
				? await storeFavicon(FILES, row.page)
				: null;
		if (input.icon === FAVICON && !faviconKey) {
			throw new Error("This site has no favicon that can be used.");
		}
		statements.push(
			DB.prepare(
				"UPDATE bio_links SET icon = ?, favicon_key = ? WHERE id = ?",
			).bind(input.icon, faviconKey, input.id),
		);
	}
	await DB.batch(statements);
	if (input.icon !== undefined && row.favicon_key) {
		await FILES.delete(row.favicon_key);
	}
}

export async function removeBioLink(
	{ DB, FILES }: Bindings,
	id: string,
	now: number,
): Promise<void> {
	const row = await DB.prepare(
		"DELETE FROM bio_links WHERE id = ? RETURNING favicon_key",
	)
		.bind(id)
		.first<{ favicon_key: string | null }>();
	await markBioPublished(DB, now).run();
	if (row?.favicon_key) await FILES.delete(row.favicon_key);
}

export async function reorderBioLinks(
	DB: D1Database,
	ids: string[],
	now: number,
): Promise<void> {
	const { results } = await DB.prepare("SELECT id FROM bio_links").all<{
		id: string;
	}>();
	const current = new Set(results.map((row) => row.id));
	const isSameSet =
		ids.length === current.size &&
		new Set(ids).size === ids.length &&
		ids.every((id) => current.has(id));
	if (!isSameSet) {
		throw new Error("The list changed somewhere else. Reload and try again.");
	}
	await DB.batch([
		...ids.map((id, position) =>
			DB.prepare("UPDATE bio_links SET position = ? WHERE id = ?").bind(
				position,
				id,
			),
		),
		markBioPublished(DB, now),
	]);
}

export async function updateProfile(
	DB: D1Database,
	input: ProfileInput,
	now: number,
): Promise<void> {
	await DB.prepare(
		"UPDATE profile SET name = ?, tagline = ?, bio = ?, published_at = ? WHERE id = 1",
	)
		.bind(input.name, input.tagline, input.bio, now)
		.run();
}

export async function updateBadges(
	DB: D1Database,
	badges: BadgeInput[],
	now: number,
): Promise<void> {
	for (const badge of badges) assertIcon(badge.icon);
	await DB.prepare(
		"UPDATE profile SET badges = ?, published_at = ? WHERE id = 1",
	)
		.bind(JSON.stringify(badges), now)
		.run();
}

export async function updateSocials(
	DB: D1Database,
	socials: SocialInput[],
	now: number,
): Promise<void> {
	for (const social of socials) {
		assertIcon(social.icon);
		const resolved = resolveSocial(social.value, social.icon);
		if (!resolved.ok) throw new Error(resolved.error);
	}
	await DB.prepare(
		"UPDATE profile SET socials = ?, published_at = ? WHERE id = 1",
	)
		.bind(JSON.stringify(socials), now)
		.run();
}

export async function updateTheme(
	DB: D1Database,
	theme: BioThemeId,
	now: number,
): Promise<void> {
	await DB.prepare(
		"UPDATE profile SET theme = ?, published_at = ? WHERE id = 1",
	)
		.bind(theme, now)
		.run();
}

export async function updateAvatar(
	{ DB, FILES }: Bindings,
	file: File | null,
	now: number,
): Promise<void> {
	const { avatar_key: previous } = await readProfile(DB);
	const next = file ? await storeAvatar(FILES, file) : null;
	await DB.prepare(
		"UPDATE profile SET avatar_key = ?, published_at = ? WHERE id = 1",
	)
		.bind(next, now)
		.run();
	if (previous) await FILES.delete(previous);
}
