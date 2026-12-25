import { useQuery } from "@tanstack/react-query";
import { Caret } from "#/components/window-dots";
import { cn } from "#/lib/cn";
import { clickLogQuery } from "./analytics.queries";

export function ClickLog({ linkId }: { linkId: string | null }) {
	const { data: entries = [], isError } = useQuery(clickLogQuery(linkId));
	return (
		<section
			aria-label="Latest clicks"
			className="flex min-w-0 flex-col rounded-md border border-line bg-panel font-mono"
		>
			<div className="flex h-10 items-center justify-between border-line border-b px-4 text-12">
				<h2>tail -f clicks.log</h2>
				<span
					className={cn(
						"flex items-center gap-1.5 text-11",
						isError ? "text-err" : "text-ok",
					)}
				>
					<span
						aria-hidden="true"
						className="size-1.5 rounded-full bg-current"
					/>
					{isError ? "offline" : "live"}
				</span>
			</div>
			<ol className="flex-1 p-4 text-11">
				{entries.map((entry, index) => (
					<li
						className="flex h-6 items-center gap-3"
						key={entry.id}
						style={{ opacity: 1 - index * 0.06 }}
					>
						<span className="text-fg3">{entry.time}</span>
						<span className="w-20 truncate text-accent">/{entry.slug}</span>
						<span
							className={cn(
								"min-w-0 flex-1 truncate",
								entry.viaBio ? "text-syn-blue" : "text-fg2",
							)}
						>
							←{" "}
							{entry.viaBio && entry.source !== "bio page"
								? `bio/${entry.source}`
								: entry.source}
						</span>
						<span className="text-fg3">
							{entry.country} · {entry.device}
						</span>
					</li>
				))}
				<li className="flex h-6 items-center gap-2 text-fg3">
					{entries.length === 0 && "waiting for first click"}
					<Caret />
				</li>
			</ol>
		</section>
	);
}
