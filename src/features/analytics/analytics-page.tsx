import { useSuspenseQuery } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { Copy } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "#/components/ui/button";
import { EmptyState, PageHeader } from "#/components/ui/page";
import { Picker } from "#/components/ui/picker";
import { Segmented } from "#/components/ui/segmented";
import { linksQuery } from "#/features/links/links.queries";
import { copyText } from "#/lib/clipboard";
import {
	formatCount,
	formatPercent,
	percentChange,
	plural,
} from "#/lib/format";
import { getOrigin } from "#/lib/origin";
import { analyticsQuery } from "./analytics.queries";
import {
	type Analytics,
	type AnalyticsFilter,
	type Metric,
	RANGES,
	type Range,
} from "./analytics.schema";
import { Breakdowns } from "./breakdowns";
import { ClickLog } from "./click-log";
import { ClicksChart } from "./clicks-chart";

const ALL_LINKS = "all";

const PERIOD_NAME: Record<Range, string> = {
	"24h": "in the last 24 hours",
	"7d": "in the last 7 days",
	"30d": "in the last 30 days",
	"90d": "in the last 90 days",
	all: "yet",
};

export function AnalyticsPage({ filter }: { filter: AnalyticsFilter }) {
	const { range, linkId } = filter;
	const { data: analytics } = useSuspenseQuery(analyticsQuery(filter));
	const { links } = useSuspenseQuery(linksQuery()).data;
	const navigate = useNavigate();
	const show = (next: Partial<AnalyticsFilter>) => {
		const { range, linkId } = { ...filter, ...next };
		return navigate({
			to: "/dashboard/analytics",
			search: { range, link: linkId ?? undefined },
		});
	};
	const link = links.find((candidate) => candidate.id === linkId);

	return (
		<div className="flex min-w-0 flex-1 flex-col gap-6 overflow-y-auto p-4 md:p-7">
			<PageHeader
				subtitle={`${analytics.period} · ${link ? `/${link.slug}` : `all ${plural(links.length, "link")} + bio page`}`}
				title="Analytics"
			>
				<Picker
					choices={[
						{ value: ALL_LINKS, label: "all links" },
						...links.map(({ id, slug }) => ({ value: id, label: `/${slug}` })),
					]}
					className="max-w-48"
					label="Link"
					onChange={(value) =>
						show({ linkId: value === ALL_LINKS ? null : value })
					}
					value={linkId ?? ALL_LINKS}
				/>
				<Segmented
					label="Period"
					look="compact"
					onChange={(next) => show({ range: next })}
					segments={RANGES.map((value) => ({ value, label: value }))}
					value={range}
				/>
			</PageHeader>
			<Metrics analytics={analytics} range={range} />
			<div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_400px]">
				{analytics.clicks.value > 0 ? (
					<ClicksChart analytics={analytics} />
				) : (
					<EmptyState
						actions={
							<Button
								onClick={() =>
									copyText(link ? `${getOrigin()}/${link.slug}` : getOrigin())
								}
							>
								<Copy aria-hidden="true" size={13} />
								Copy {link ? "link" : "bio page URL"}
							</Button>
						}
						command="wc -l clicks.log"
						title={`No clicks ${PERIOD_NAME[range]}`}
					>
						Share {link ? "this link" : "your links"} and clicks show up here
						within seconds.
					</EmptyState>
				)}
				<ClickLog linkId={linkId} />
			</div>
			{analytics.clicks.value > 0 && (
				<Breakdowns analytics={analytics} range={range} />
			)}
		</div>
	);
}

function Metrics({ analytics, range }: { analytics: Analytics; range: Range }) {
	const { clicks, visitors, bioViews, bioClicks } = analytics;
	return (
		<dl className="grid shrink-0 grid-cols-2 gap-px overflow-hidden rounded-md border border-line bg-line lg:grid-cols-4">
			<Kpi
				label="total clicks"
				note={<Change metric={clicks} range={range} />}
				value={formatCount(clicks.value)}
			/>
			<Kpi
				label="unique visitors"
				note={<Change metric={visitors} range={range} />}
				value={formatCount(visitors.value)}
			/>
			<Kpi
				label="bio page views"
				note={<Change metric={bioViews} range={range} />}
				value={formatCount(bioViews.value)}
			/>
			<Kpi
				label="bio → click rate"
				note={`${plural(bioClicks, "click")} from bio`}
				value={
					bioViews.value > 0 ? formatPercent(bioClicks / bioViews.value) : "—"
				}
			/>
		</dl>
	);
}

function Kpi({
	label,
	value,
	note,
}: {
	label: string;
	value: string;
	note: ReactNode;
}) {
	return (
		<div className="min-w-0 bg-panel px-[18px] py-4">
			<dt className="font-mono text-11 text-fg3">{label}</dt>
			<dd className="mt-2 font-head font-semibold text-[26px] leading-none">
				{value}
			</dd>
			<dd className="mt-2 font-mono text-11 text-fg3">{note}</dd>
		</div>
	);
}

function Change({ metric, range }: { metric: Metric; range: Range }) {
	if (metric.previous === null) return "since the first click";
	const change = percentChange(metric.value, metric.previous);
	if (change === null) return `none in prev ${range}`;
	return (
		<>
			<span className={change >= 0 ? "text-ok" : "text-err"}>
				{change >= 0 ? "▲" : "▼"} {formatPercent(Math.abs(change))}
			</span>{" "}
			vs prev {range}
		</>
	);
}
