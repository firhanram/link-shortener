import {
	formatCount,
	formatPercent,
	percentChange,
	plural,
} from "#/lib/format";
import type { LinksOverview } from "./links.schema";

export function LinksStats({ overview }: { overview: LinksOverview }) {
	const { links, clicksThisWeek, clicksLastWeek, dailyClicks } = overview;
	const change = percentChange(clicksThisWeek, clicksLastWeek);
	const top = links.reduce(
		(best, link) => (link.clicks > (best?.clicks ?? 0) ? link : best),
		links[0],
	);
	const inBio = links.filter((link) => link.inBio).length;

	return (
		<dl className="grid shrink-0 overflow-hidden rounded-md border border-line bg-panel sm:grid-cols-3">
			<Stat
				aside={<Sparkline values={dailyClicks} />}
				label="clicks · 7d"
				note={
					change === null ? (
						"none in prev 7d"
					) : (
						<>
							<span className={change >= 0 ? "text-ok" : "text-err"}>
								{change >= 0 ? "▲" : "▼"} {formatPercent(Math.abs(change))}
							</span>{" "}
							vs prev 7d
						</>
					)
				}
				value={formatCount(clicksThisWeek)}
			/>
			<Stat
				label="top link"
				note={top?.clicks ? plural(top.clicks, "click") : "no clicks yet"}
				value={top?.clicks ? `/${top.slug}` : "—"}
			/>
			<Stat
				label="in bio"
				note={`${plural(links.length - inBio, "short link")} not linked`}
				value={`${inBio} / ${links.length}`}
			/>
		</dl>
	);
}

function Stat({
	label,
	value,
	note,
	aside,
}: {
	label: string;
	value: string;
	note: React.ReactNode;
	aside?: React.ReactNode;
}) {
	return (
		<div className="flex min-w-0 items-end justify-between gap-3 border-line px-[18px] py-4 not-last:border-b sm:not-last:border-r sm:not-last:border-b-0">
			<div className="min-w-0">
				<dt className="font-mono text-11 text-fg3">{label}</dt>
				<dd className="mt-1 truncate font-head font-semibold text-[26px] leading-tight">
					{value}
				</dd>
				<dd className="mt-1 font-mono text-11 text-fg3">{note}</dd>
			</div>
			{aside}
		</div>
	);
}

function Sparkline({ values }: { values: number[] }) {
	const max = Math.max(...values, 1);
	const step = 100 / Math.max(values.length - 1, 1);
	const points = values
		.map((value, index) => `${index * step},${28 - (value / max) * 26}`)
		.join(" ");
	return (
		<svg
			aria-hidden="true"
			className="shrink-0 text-accent"
			height="30"
			viewBox="0 0 100 30"
			width="100"
		>
			<polyline
				fill="none"
				points={points}
				stroke="currentColor"
				strokeLinejoin="round"
				strokeWidth="1.5"
			/>
		</svg>
	);
}
