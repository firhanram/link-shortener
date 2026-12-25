import { sourceName } from "#/lib/traffic-source";
import type { Device } from "#/server/visitor.server";
import type {
	Analytics,
	AnalyticsFilter,
	ClickLogEntry,
	Share,
} from "./analytics.schema";
import { clockTime, getPeriod, monthKey, zoneOffset } from "./periods";

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;
const SHARES_SHOWN = 5;

function sourceLabel(viaBio: boolean, source: string | null): string {
	if (source) return sourceName(source);
	return viaBio ? "bio page" : "unknown";
}

const regionNames = new Intl.DisplayNames(["en"], { type: "region" });

function countryName(code: string | null): string {
	if (!code || !/^[A-Z]{2}$/.test(code) || code === "XX") return "unknown";
	return regionNames.of(code) ?? code;
}

function topShares(rows: { label: string; clicks: number }[]): Share[] {
	const totals = new Map<string, number>();
	for (const { label, clicks } of rows) {
		totals.set(label, (totals.get(label) ?? 0) + clicks);
	}
	const sorted = [...totals]
		.map(([label, clicks]) => ({ key: label, label, clicks }))
		.sort((a, b) => b.clicks - a.clicks);
	if (sorted.length <= SHARES_SHOWN + 1) return sorted;
	const rest = sorted
		.slice(SHARES_SHOWN)
		.reduce((sum, share) => sum + share.clicks, 0);
	return [
		...sorted.slice(0, SHARES_SHOWN),
		{ key: "(other)", label: "other", clicks: rest },
	];
}

type TotalsRow = { clicks: number; visitors: number; via_bio: number };

export async function getAnalytics(
	DB: D1Database,
	filter: AnalyticsFilter,
	now: number,
	timeZone: string,
): Promise<Analytics> {
	const first = await DB.prepare(
		`SELECT MIN(at) AS at FROM (
			SELECT MIN(at) AS at FROM clicks UNION ALL SELECT MIN(at) FROM bio_views
		)`,
	).first<{ at: number | null }>();
	const period = getPeriod(filter.range, now, timeZone, first?.at ?? null);
	const previousStart = period.previousStart ?? period.start;

	const IN_PERIOD =
		"clicks.at >= ?1 AND clicks.at < ?2 AND (?3 IS NULL OR clicks.link_id = ?3)";
	const inPeriod = (sql: string, start = period.start, end = period.end) =>
		DB.prepare(sql).bind(start, end, filter.linkId);
	const totals = `SELECT COUNT(*) AS clicks, COUNT(DISTINCT visitor) AS visitors,
		COALESCE(SUM(via_bio), 0) AS via_bio FROM clicks WHERE ${IN_PERIOD}`;
	const views =
		"SELECT COUNT(*) AS views FROM bio_views WHERE at >= ? AND at < ?";
	const bucketSize = period.unit === "hour" ? HOUR : DAY;

	const results = await DB.batch<Record<string, unknown>>([
		inPeriod(totals),
		inPeriod(totals, previousStart, period.start),
		DB.prepare(views).bind(period.start, period.end),
		DB.prepare(views).bind(previousStart, period.start),
		// D1 binds numbers as REAL, so the division needs a cast to land on a bucket.
		DB.prepare(
			`SELECT CAST((at + ?4) / ?5 AS INTEGER) AS slot, via_bio, COUNT(*) AS clicks
			FROM clicks WHERE ${IN_PERIOD} GROUP BY slot, via_bio`,
		).bind(period.start, period.end, filter.linkId, period.offset, bucketSize),
		inPeriod(
			`SELECT links.id, links.slug, COUNT(*) AS clicks FROM clicks
			JOIN links ON links.id = clicks.link_id
			WHERE ${IN_PERIOD} GROUP BY links.id ORDER BY clicks DESC, links.slug`,
		),
		inPeriod(
			`SELECT via_bio, referrer, COUNT(*) AS clicks FROM clicks
			WHERE ${IN_PERIOD} GROUP BY via_bio, referrer`,
		),
		inPeriod(
			`SELECT country, COUNT(*) AS clicks FROM clicks WHERE ${IN_PERIOD} GROUP BY country`,
		),
		inPeriod(
			`SELECT device, COUNT(*) AS clicks FROM clicks WHERE ${IN_PERIOD}
			GROUP BY device ORDER BY clicks DESC`,
		),
		inPeriod(
			`SELECT medium AS label, COUNT(*) AS clicks FROM clicks
			WHERE ${IN_PERIOD} AND medium IS NOT NULL GROUP BY medium`,
		),
		inPeriod(
			`SELECT campaign AS label, COUNT(*) AS clicks FROM clicks
			WHERE ${IN_PERIOD} AND campaign IS NOT NULL GROUP BY campaign`,
		),
	]);
	const rows = <T>(index: number) => (results[index]?.results ?? []) as T[];

	const empty: TotalsRow = { clicks: 0, visitors: 0, via_bio: 0 };
	const current = rows<TotalsRow>(0)[0] ?? empty;
	const previous = rows<TotalsRow>(1)[0] ?? empty;
	const viewsIn = (index: number) =>
		rows<{ views: number }>(index)[0]?.views ?? 0;
	const compared = (value: number) =>
		period.previousStart === null ? null : value;

	const buckets = new Map(
		period.buckets.map(({ key, label, title }) => [
			key,
			{ key, label, title, direct: 0, viaBio: 0 },
		]),
	);
	for (const row of rows<{ slot: number; via_bio: number; clicks: number }>(
		4,
	)) {
		const key = period.unit === "month" ? monthKey(row.slot * DAY) : row.slot;
		const bucket = buckets.get(key);
		if (!bucket) continue;
		if (row.via_bio) bucket.viaBio += row.clicks;
		else bucket.direct += row.clicks;
	}

	return {
		period: period.label,
		bucketUnit: period.unit,
		clicks: { value: current.clicks, previous: compared(previous.clicks) },
		visitors: {
			value: current.visitors,
			previous: compared(previous.visitors),
		},
		bioViews: { value: viewsIn(2), previous: compared(viewsIn(3)) },
		bioClicks: current.via_bio,
		buckets: [...buckets.values()],
		topLinks: rows<{ id: string; slug: string; clicks: number }>(5),
		sources: topShares(
			rows<{ via_bio: number; referrer: string | null; clicks: number }>(6).map(
				(row) => ({
					label: sourceLabel(row.via_bio === 1, row.referrer),
					clicks: row.clicks,
				}),
			),
		),
		mediums: topShares(rows<{ label: string; clicks: number }>(9)),
		campaigns: topShares(rows<{ label: string; clicks: number }>(10)),
		countries: topShares(
			rows<{ country: string | null; clicks: number }>(7).map((row) => ({
				label: countryName(row.country),
				clicks: row.clicks,
			})),
		),
		devices: rows<{ device: Device; clicks: number }>(8),
	};
}

export async function getClickLog(
	DB: D1Database,
	linkId: string | null,
	timeZone: string,
	now: number,
): Promise<ClickLogEntry[]> {
	const { results } = await DB.prepare(
		`SELECT clicks.id, clicks.at, clicks.via_bio, clicks.referrer, clicks.country,
			clicks.device, links.slug
		FROM clicks JOIN links ON links.id = clicks.link_id
		WHERE ?1 IS NULL OR clicks.link_id = ?1
		ORDER BY clicks.id DESC LIMIT 10`,
	)
		.bind(linkId)
		.all<{
			id: number;
			at: number;
			via_bio: number;
			referrer: string | null;
			country: string | null;
			device: Device;
			slug: string;
		}>();
	const offset = zoneOffset(now, timeZone);
	return results.map((row) => ({
		id: row.id,
		time: clockTime(row.at + offset),
		slug: row.slug,
		source: sourceLabel(row.via_bio === 1, row.referrer),
		viaBio: row.via_bio === 1,
		country: row.country ?? "??",
		device: row.device,
	}));
}
