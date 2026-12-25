import {
	Autocomplete,
	AutocompleteContent,
	AutocompleteGroup,
	AutocompleteGroupLabel,
	AutocompleteInput,
	AutocompleteItem,
	AutocompleteList,
	AutocompleteTrigger,
} from "@ui-sdk/react/autocomplete";
import { ChevronDown } from "lucide-react";

export type SuggestionGroup = {
	label: string;
	items: { value: string; keywords: string[] }[];
};

export function SuggestInput({
	value,
	onChange,
	onBlur,
	groups,
	placeholder,
	triggerLabel,
}: {
	value: string;
	onChange: (value: string) => void;
	onBlur: () => void;
	groups: SuggestionGroup[];
	placeholder: string;
	triggerLabel: string;
}) {
	const isPicked = groups.some(({ items }) =>
		items.some((item) => item.value === value),
	);
	return (
		<Autocomplete
			// Offers the whole list again once a suggestion is filled in.
			filter={isPicked ? false : "contains"}
			onValueChange={(next) => onChange(next)}
			openOnFocus
			value={value}
		>
			<div className="flex h-[38px] items-center rounded border border-line bg-bg pr-1 focus-within:border-accent has-aria-invalid:border-err">
				<AutocompleteInput
					autoCapitalize="none"
					className="h-full min-w-0 flex-1 bg-transparent px-3 font-mono text-12 text-fg outline-none"
					onBlur={onBlur}
					placeholder={placeholder}
					spellCheck={false}
				/>
				<AutocompleteTrigger
					aria-label={triggerLabel}
					className="grid size-7 shrink-0 place-items-center rounded text-fg3 hover:bg-raised hover:text-fg"
				>
					<ChevronDown aria-hidden="true" size={12} />
				</AutocompleteTrigger>
			</div>
			<AutocompleteContent
				className="pop-surface max-h-64 min-w-56 overflow-y-auto p-1 font-mono text-12"
				sideOffset={6}
			>
				<AutocompleteList>
					{groups.map((group) => (
						<AutocompleteGroup key={group.label}>
							<AutocompleteGroupLabel className="px-2.5 py-1.5 text-10 text-fg3 uppercase tracking-[1px]">
								{group.label}
							</AutocompleteGroupLabel>
							{group.items.map((item) => (
								<AutocompleteItem
									className="flex h-8 cursor-default items-center justify-between gap-4 rounded px-2.5 outline-none data-highlighted:bg-raised"
									key={item.value}
									keywords={item.keywords}
									label={item.value}
									value={item.value}
								>
									{item.value}
									{item.keywords.length > 0 && (
										<span className="text-11 text-fg3">
											{item.keywords.join(", ")}
										</span>
									)}
								</AutocompleteItem>
							))}
						</AutocompleteGroup>
					))}
				</AutocompleteList>
			</AutocompleteContent>
		</Autocomplete>
	);
}
