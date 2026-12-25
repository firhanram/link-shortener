import { cn } from "#/lib/cn";
import { formatCount } from "#/lib/format";
import type { Analytics, ClickBucket } from "./analytics.schema";
import { axisTicks, isLabelShown } from "./chart-scale";

const total = (bucket: ClickBucket) => bucket.direct + bucket.viaBio;

export function ClicksChart({ analytics }: { analytics: Analytics }) {
	const { buckets, bucketUnit, clicks, bioClicks } = analytics;
	const ticks = axisTicks(Math.max(...buckets.map(total), 0));
	const ceiling = ticks[0] ?? 1;
	const title = `Clicks per ${bucketUnit}`;

	return (
		<figure className="flex min-w-0 flex-col rounded-md border border-line bg-panel p-4">
			<figcaption className="flex flex-wrap items-center justify-between gap-2">
				<h2 className="font-medium text-13">{title}</h2>
				<span className="flex gap-4 font-mono text-11 text-fg2">
					<Legend
						className="bg-accent"
						label="not via bio"
						value={clicks.value - bioClicks}
					/>
					<Legend className="bg-syn-blue" label="via bio" value={bioClicks} />
				</span>
			</figcaption>
			<div aria-hidden="true" className="mt-5 flex min-h-[220px] flex-1 gap-3">
				<div className="flex flex-col justify-between pb-6 text-right font-mono text-10 text-fg3 leading-none">
					{ticks.map((tick) => (
						<span key={tick}>{formatCount(tick)}</span>
					))}
				</div>
				<div className="relative flex min-w-0 flex-1 flex-col">
					<div className="absolute inset-0 bottom-6 flex flex-col justify-between">
						{ticks.map((tick) => (
							<span className="h-px bg-line" key={tick} />
						))}
					</div>
					<div className="relative flex min-h-0 flex-1 items-stretch">
						{buckets.map((bucket, index) => (
							<div
								className="group relative flex min-w-0 flex-1 flex-col items-center"
								key={bucket.key}
							>
								<div className="flex w-full flex-1 flex-col items-center justify-end px-[10%] group-hover:bg-hover">
									<span
										className="w-full max-w-10 rounded-t-[2px] bg-syn-blue"
										style={{ height: `${(bucket.viaBio / ceiling) * 100}%` }}
									/>
									<span
										className={cn(
											"w-full max-w-10 bg-accent",
											bucket.viaBio === 0 && "rounded-t-[2px]",
										)}
										style={{ height: `${(bucket.direct / ceiling) * 100}%` }}
									/>
								</div>
								<span className="flex h-6 shrink-0 items-end whitespace-nowrap font-mono text-10 text-fg3 leading-none">
									{isLabelShown(index, buckets.length) && bucket.label}
								</span>
								<div
									className={cn(
										"pointer-events-none absolute top-0 z-10 hidden whitespace-nowrap rounded border border-line bg-raised px-3 py-2 font-mono text-11 shadow-pop group-hover:block",
										index < buckets.length / 2 ? "left-1/2" : "right-1/2",
									)}
								>
									<p>
										{bucket.title} · {formatCount(total(bucket))}
									</p>
									<p className="mt-1.5 text-accent">
										not via bio {formatCount(bucket.direct)}
									</p>
									<p className="mt-1 text-syn-blue">
										via bio {formatCount(bucket.viaBio)}
									</p>
								</div>
							</div>
						))}
					</div>
				</div>
			</div>
			<table className="sr-only">
				<caption>{title}</caption>
				<thead>
					<tr>
						<th scope="col">{bucketUnit}</th>
						<th scope="col">not via bio</th>
						<th scope="col">via bio</th>
					</tr>
				</thead>
				<tbody>
					{buckets.map((bucket) => (
						<tr key={bucket.key}>
							<th scope="row">{bucket.title}</th>
							<td>{bucket.direct}</td>
							<td>{bucket.viaBio}</td>
						</tr>
					))}
				</tbody>
			</table>
		</figure>
	);
}

function Legend({
	label,
	value,
	className,
}: {
	label: string;
	value: number;
	className: string;
}) {
	return (
		<span className="flex items-center gap-1.5">
			<span
				aria-hidden="true"
				className={cn("size-2 rounded-[2px]", className)}
			/>
			{label} <span className="text-fg3">{formatCount(value)}</span>
		</span>
	);
}
