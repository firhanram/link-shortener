import type { ReactNode } from "react";

export function PageHeader({
	title,
	subtitle,
	children,
}: {
	title: string;
	subtitle: ReactNode;
	children?: ReactNode;
}) {
	return (
		<div className="flex flex-wrap items-center justify-between gap-4">
			<div className="min-w-0">
				<h1 className="font-bold font-head text-[28px] leading-tight">
					{title}
				</h1>
				<p className="mt-1 font-mono text-12 text-fg3">{subtitle}</p>
			</div>
			<div className="flex flex-wrap items-center gap-2.5">{children}</div>
		</div>
	);
}

export function EmptyState({
	command,
	title,
	children,
	actions,
}: {
	command: string;
	title: string;
	children: ReactNode;
	actions?: ReactNode;
}) {
	return (
		<div className="flex flex-col items-center gap-3 rounded-md border border-line border-dashed bg-panel px-6 py-14 text-center">
			<p className="font-mono text-12 text-fg3">
				<span className="text-accent">$</span> {command}
			</p>
			<h2 className="font-bold font-head text-[20px]">{title}</h2>
			<p className="max-w-[420px] text-13 text-fg2 leading-relaxed">
				{children}
			</p>
			{actions && (
				<div className="mt-2 flex flex-wrap justify-center gap-2.5">
					{actions}
				</div>
			)}
		</div>
	);
}
