import { Switch, SwitchThumb } from "@ui-sdk/react/switch";
import type { ReactNode } from "react";

export function OptionRow({
	title,
	hint,
	children,
}: {
	title: string;
	hint: ReactNode;
	children: ReactNode;
}) {
	return (
		<div className="flex min-h-[52px] items-center justify-between gap-3 border-line px-3 py-2.5 not-last:border-b">
			<div className="min-w-0">
				<div className="text-13">{title}</div>
				<div className="mt-0.5 font-mono text-10 text-fg3">{hint}</div>
			</div>
			{children}
		</div>
	);
}

export function Toggle({
	label,
	checked,
	onChange,
}: {
	label: string;
	checked: boolean;
	onChange: (checked: boolean) => void;
}) {
	return (
		<Switch
			aria-label={label}
			checked={checked}
			className="flex h-[18px] w-8 shrink-0 items-center rounded-full border border-fg3 bg-raised p-px transition-colors data-checked:border-accent data-checked:bg-accent"
			onCheckedChange={(next) => onChange(next)}
		>
			<SwitchThumb className="size-3.5 rounded-full bg-fg2 transition-transform data-checked:translate-x-3.5 data-checked:bg-accent-ink" />
		</Switch>
	);
}
