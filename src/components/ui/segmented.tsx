import {
	SegmentedControl,
	SegmentedControlItem,
} from "@ui-sdk/react/segmented-control";
import type { ReactNode } from "react";
import { cn } from "#/lib/cn";

export type Segment<T extends string> = {
	value: T;
	label: ReactNode;
	name?: string;
};

export function Segmented<T extends string>({
	label,
	value,
	onChange,
	segments,
	look = "tabs",
	className,
}: {
	label: string;
	value: T;
	onChange: (value: T) => void;
	segments: Segment<T>[];
	look?: "tabs" | "compact";
	className?: string;
}) {
	return (
		<SegmentedControl
			aria-label={label}
			className={cn(
				"flex rounded-md border border-line bg-bg",
				look === "tabs" ? "gap-[3px] p-[2px]" : "gap-0.5 p-px",
				className,
			)}
			onValueChange={(next) => next && onChange(next as T)}
			value={value}
		>
			{segments.map((segment) => (
				<SegmentedControlItem
					aria-label={segment.name}
					className={cn(
						"flex items-center justify-center rounded border border-transparent text-fg2 hover:text-fg data-checked:border-line data-checked:bg-raised",
						look === "tabs"
							? "h-[30px] flex-1 gap-2 text-12 data-checked:font-medium data-checked:text-fg [&_svg]:text-fg3 data-checked:[&_svg]:text-accent"
							: "h-7 px-2.5 font-mono text-12 data-checked:text-accent",
					)}
					key={segment.value}
					value={segment.value}
				>
					{segment.label}
				</SegmentedControlItem>
			))}
		</SegmentedControl>
	);
}
