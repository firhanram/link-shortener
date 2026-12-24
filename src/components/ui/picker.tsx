import {
	Select,
	SelectContent,
	SelectItem,
	SelectItemIndicator,
	SelectTrigger,
	SelectValue,
} from "@ui-sdk/react/select";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "#/lib/cn";

export type Choice = { value: string; label: string };

export function Picker({
	label,
	value,
	onChange,
	choices,
	className,
}: {
	label: string;
	value: string;
	onChange: (value: string) => void;
	choices: Choice[];
	className?: string;
}) {
	return (
		<Select
			items={choices}
			onValueChange={(next) => typeof next === "string" && onChange(next)}
			value={value}
		>
			<SelectTrigger
				aria-label={label}
				className={cn(
					"flex h-[30px] items-center justify-between gap-2 rounded border border-line bg-raised px-2.5 font-mono text-12 hover:border-fg3",
					className,
				)}
			>
				<SelectValue className="truncate" />
				<ChevronDown aria-hidden="true" className="text-fg3" size={12} />
			</SelectTrigger>
			<SelectContent
				className="pop-surface max-h-72 min-w-44 overflow-y-auto p-1 font-mono text-12"
				sideOffset={4}
			>
				{choices.map((choice) => (
					<SelectItem
						className="flex h-8 cursor-default items-center justify-between gap-4 rounded px-2.5 outline-none data-highlighted:bg-raised"
						key={choice.value}
						value={choice.value}
					>
						{choice.label}
						<SelectItemIndicator className="text-accent">
							<Check aria-hidden="true" size={12} />
						</SelectItemIndicator>
					</SelectItem>
				))}
			</SelectContent>
		</Select>
	);
}
