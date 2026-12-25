import type { ReactNode } from "react";
import { cn } from "#/lib/cn";
import { formatCount, formatPercent, formatPosition } from "#/lib/format";
import type { Analytics, Range, Share } from "./analytics.schema";

const LINKS_SHOWN = 7;

const DEVICE_COLOR: Record<string, string> = {
	mobile: "bg-accent",
	desktop: "bg-syn-blue",
	tablet: "bg-syn-purple",
};

export function Breakdowns({
	analytics,
	range,
}: {
	analytics: Analytics;
	range: Range;
}) {
	const total = analytics.clicks.value;
	return (
		<div className="grid gap-4 lg:grid-cols-[1.6fr_1fr_1fr]">
			<Card meta={`by clicks · ${range}`} title="Top links">
				<TopLinks links={analytics.topLinks} total={total} />
			</Card>
			<Card meta={range} title="Clicked from">
				<Shares shares={analytics.sources} total={total} />
				<TagShares
					label="utm_medium"
					shares={analytics.mediums}
					total={total}
				/>
				<TagShares
					label="utm_campaign"
					shares={analytics.campaigns}
					total={total}
				/>
			</Card>
			<Card meta={range} title="Locations">
				<Shares shares={analytics.countries} total={total} />
				<Devices devices={analytics.devices} total={total} />
			</Card>
		</div>
	);
}

function Card({
	title,
	meta,
	children,
}: {
	title: string;
	meta: string;
	children: ReactNode;
}) {
	return (
		<section className="min-w-0 rounded-md border border-line bg-panel p-4">
			<div className="mb-3 flex items-center justify-between">
				<h2 className="font-medium text-13">{title}</h2>
				<span className="font-mono text-11 text-fg3">{meta}</span>
			</div>
			{children}
		</section>
	);
}

function TopLinks({
	links,
	total,
}: {
	links: Analytics["topLinks"];
	total: number;
}) {
	const max = links[0]?.clicks ?? 1;
	const rest = links.slice(LINKS_SHOWN);
	return (
		<>
			<ol>
				{links.slice(0, LINKS_SHOWN).map((link, index) => (
					<li
						className="flex h-8 items-center gap-3 font-mono text-12"
						key={link.id}
					>
						<span aria-hidden="true" className="w-5 text-11 text-fg3">
							{formatPosition(index)}
						</span>
						<span className="w-28 shrink-0 truncate text-accent">
							/{link.slug}
						</span>
						<span aria-hidden="true" className="h-2.5 min-w-0 flex-1">
							<span
								className={cn(
									"block h-full rounded-[2px]",
									index === 0 ? "bg-accent" : "bg-line",
								)}
								style={{ width: `${(link.clicks / max) * 100}%` }}
							/>
						</span>
						<span className="w-12 text-right">{formatCount(link.clicks)}</span>
						<span className="w-12 text-right text-11 text-fg3">
							{formatPercent(link.clicks / total)}
						</span>
					</li>
				))}
			</ol>
			{rest.length > 0 && (
				<p className="mt-2 truncate font-mono text-11 text-fg3">
					+ {rest.length} more ·{" "}
					{rest.map((link) => `/${link.slug} ${link.clicks}`).join(", ")}
				</p>
			)}
		</>
	);
}

function Shares({ shares, total }: { shares: Share[]; total: number }) {
	return (
		<ul className="flex flex-col gap-3">
			{shares.map((share) => (
				<li className="font-mono text-12" key={share.key}>
					<span className="flex justify-between gap-3">
						<span className="truncate">{share.label}</span>
						<span className="text-fg2">
							{formatPercent(share.clicks / total, 0)}
						</span>
					</span>
					<span
						aria-hidden="true"
						className="mt-1.5 block h-0.5 rounded-full bg-fg3"
						style={{ width: `${(share.clicks / total) * 100}%` }}
					/>
				</li>
			))}
		</ul>
	);
}

function TagShares({
	label,
	shares,
	total,
}: {
	label: string;
	shares: Share[];
	total: number;
}) {
	if (shares.length === 0) return null;
	return (
		<div className="mt-4 border-line border-t pt-3">
			<h3 className="mb-2.5 font-mono text-11 text-fg3">{label}</h3>
			<Shares shares={shares} total={total} />
		</div>
	);
}

function Devices({
	devices,
	total,
}: {
	devices: Analytics["devices"];
	total: number;
}) {
	return (
		<div className="mt-4 border-line border-t pt-3">
			<h3 className="font-mono text-10 text-fg3 uppercase tracking-[1px]">
				devices
			</h3>
			<div aria-hidden="true" className="my-2.5 flex h-1.5 gap-0.5">
				{devices.map(({ device, clicks }) => (
					<span
						className={cn("rounded-[1px]", DEVICE_COLOR[device] ?? "bg-fg3")}
						key={device}
						style={{ flexGrow: clicks }}
					/>
				))}
			</div>
			<ul className="flex flex-wrap gap-x-3 gap-y-1 font-mono text-11 text-fg2">
				{devices.map(({ device, clicks }) => (
					<li className="flex items-center gap-1.5" key={device}>
						<span
							aria-hidden="true"
							className={cn(
								"size-1.5 rounded-[1px]",
								DEVICE_COLOR[device] ?? "bg-fg3",
							)}
						/>
						{device} {formatPercent(clicks / total, 0)}
					</li>
				))}
			</ul>
		</div>
	);
}
