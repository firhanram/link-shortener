import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import {
	Command,
	CommandEmpty,
	CommandGroup,
	CommandGroupLabel,
	CommandInput,
	CommandItem,
	CommandList,
} from "@ui-sdk/react/command";
import {
	Dialog,
	DialogBackdrop,
	DialogClose,
	DialogContent,
	DialogTitle,
} from "@ui-sdk/react/dialog";
import { useRef, useState } from "react";
import { Kbd } from "#/components/ui/kbd";
import { backdropClass } from "#/components/ui/modal";
import { bioQuery } from "#/features/bio/bio.queries";
import { linksQuery } from "#/features/links/links.queries";
import { copyText } from "#/lib/clipboard";
import { getOrigin } from "#/lib/origin";
import { buildPalette, type PaletteAction } from "./palette-entries";

export function Palette({
	open,
	onOpenChange,
}: {
	open: boolean;
	onOpenChange: (open: boolean) => void;
}) {
	return (
		<Dialog onOpenChange={(next) => onOpenChange(next)} open={open}>
			<DialogBackdrop className={backdropClass} />
			<DialogContent className="pop-surface fixed inset-x-0 top-[12dvh] mx-auto w-[640px] max-w-[calc(100vw-32px)] overflow-hidden rounded-lg text-fg">
				<DialogTitle className="sr-only">Search and commands</DialogTitle>
				<PaletteBody onDone={() => onOpenChange(false)} />
			</DialogContent>
		</Dialog>
	);
}

function PaletteBody({ onDone }: { onDone: () => void }) {
	const [query, setQuery] = useState("");
	const openInTab = useRef(false);
	const navigate = useNavigate();
	const links = useQuery(linksQuery()).data?.links ?? [];
	const bioLinks = useQuery(bioQuery()).data?.links ?? [];
	const groups = buildPalette({
		query,
		links,
		bioLinks,
		origin: getOrigin(),
	});

	const run = (action: PaletteAction) => {
		onDone();
		switch (action.type) {
			case "link":
				if (openInTab.current) window.open(action.url, "_blank", "noopener");
				else void copyText(action.url);
				return;
			case "new-link":
				return void navigate({
					to: "/dashboard",
					search: { panel: "new", slug: action.slug },
				});
			case "add-bio-link":
				return void navigate({ to: "/dashboard/bio", search: { add: true } });
			case "utm-link":
				return void navigate({ to: "/dashboard", search: { utm: "bio" } });
			case "go":
				return void navigate({ to: action.to });
		}
	};

	return (
		<Command
			filter={false}
			onAction={(id) => {
				const entry = groups
					.flatMap((group) => group.entries)
					.find((candidate) => candidate.id === id);
				if (entry) run(entry.action);
			}}
			onClickCapture={(event) => {
				openInTab.current = event.metaKey || event.ctrlKey;
			}}
			onKeyDownCapture={(event) => {
				openInTab.current = event.metaKey || event.ctrlKey;
			}}
			onQueryChange={setQuery}
			query={query}
		>
			<div className="flex h-[52px] items-center gap-3 border-line border-b px-4">
				<span aria-hidden="true" className="font-mono text-14 text-accent">
					&gt;
				</span>
				<CommandInput
					aria-label="Search links and commands"
					className="h-full min-w-0 flex-1 bg-transparent font-mono text-14 outline-none"
					placeholder="search links or run a command…"
				/>
				<DialogClose aria-label="Close">
					<Kbd>esc</Kbd>
				</DialogClose>
			</div>
			<CommandEmpty className="px-4 py-6 font-mono text-12 text-fg3">
				Nothing matches.
			</CommandEmpty>
			<CommandList className="max-h-[400px] overflow-y-auto p-2">
				{groups.map((group) => (
					<CommandGroup className="not-first:mt-2" key={group.label}>
						<CommandGroupLabel className="px-2.5 py-1.5 font-mono text-10 text-fg3 uppercase tracking-[1px]">
							{group.label}
						</CommandGroupLabel>
						{group.entries.map((entry) => (
							<CommandItem
								className="group flex h-9 cursor-default items-center gap-3 rounded px-2.5 font-mono text-12 data-highlighted:bg-raised"
								key={entry.id}
								label={entry.label}
								value={entry.id}
							>
								<span className="shrink-0 group-data-highlighted:text-accent">
									{entry.label}
								</span>
								<span className="min-w-0 flex-1 truncate text-fg3">
									{entry.detail}
								</span>
								{entry.action.type === "link" && (
									<span
										aria-hidden="true"
										className="hidden text-10 text-fg3 group-data-highlighted:inline"
									>
										⏎ copy
									</span>
								)}
							</CommandItem>
						))}
					</CommandGroup>
				))}
			</CommandList>
			<div className="flex gap-4 border-line border-t bg-bg px-4 py-2.5 font-mono text-10 text-fg3">
				<span>↑↓ move</span>
				<span>⏎ copy or run</span>
				<span>⌘⏎ open link</span>
			</div>
		</Command>
	);
}
