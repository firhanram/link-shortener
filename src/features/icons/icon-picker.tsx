import { useQuery } from "@tanstack/react-query";
import { Input } from "@ui-sdk/react/input";
import {
	Listbox,
	ListboxGroup,
	ListboxGroupLabel,
	ListboxItem,
} from "@ui-sdk/react/listbox";
import {
	Popover,
	PopoverContent,
	PopoverTitle,
	PopoverTrigger,
} from "@ui-sdk/react/popover";
import { Ban, Globe, Search } from "lucide-react";
import { type ReactNode, useState } from "react";
import { Button } from "#/components/ui/button";
import { IconGlyph, IconPicture } from "#/components/ui/icon-glyph";
import { cn } from "#/lib/cn";
import { formatCount } from "#/lib/format";
import { useDebounced } from "#/lib/use-debounced";
import { FAVICON, type IconImage, type IconPickerKind } from "./icon";
import { iconGroupsQuery, iconQuery, iconSearchQuery } from "./icons.queries";

export function useIconImage(name: string | null): IconImage {
	const isGlyph = name !== null && name !== FAVICON;
	const { data } = useQuery({
		...iconQuery(name ?? ""),
		enabled: isGlyph,
	});
	return isGlyph && data ? { type: "icon", icon: data } : null;
}

export function IconGrid({
	kind,
	value,
	onPick,
}: {
	kind: IconPickerKind;
	value: string | null;
	onPick: (name: string) => void;
}) {
	const [text, setText] = useState("");
	const query = useDebounced(text.trim(), 200);
	const { data: browse } = useQuery(iconGroupsQuery(kind));
	const search = useQuery({ ...iconSearchQuery(query), enabled: query !== "" });
	const groups = query
		? [{ label: `results for "${query}"`, icons: search.data ?? [] }]
		: (browse?.groups ?? []);
	const isEmpty = query !== "" && search.data?.length === 0;
	const total = browse
		? `${formatCount(Math.floor(browse.total / 100) * 100)}+`
		: "";

	return (
		<div>
			<div className="flex h-10 items-center gap-2.5 border-line border-b px-3 text-fg3">
				<Search aria-hidden="true" size={13} />
				<Input
					aria-label="Search icons"
					className="h-full min-w-0 flex-1 bg-transparent font-mono text-12 text-fg outline-none"
					onValueChange={(next) => setText(next)}
					placeholder={`search ${total} icons…`}
					value={text}
				/>
			</div>
			{isEmpty ? (
				<p className="p-4 font-mono text-11 text-fg3">
					No icon matches "{query}".
				</p>
			) : (
				<Listbox
					activation="manual"
					aria-label="Icons"
					className="max-h-60 overflow-y-auto p-3"
					onValueChange={(next) => typeof next === "string" && onPick(next)}
					orientation="horizontal"
					value={value}
				>
					{groups.map((group) => (
						<ListboxGroup className="not-first:mt-3" key={group.label}>
							<ListboxGroupLabel className="mb-2 font-mono text-10 text-fg3">
								{group.label}
							</ListboxGroupLabel>
							<div className="grid grid-cols-8 gap-1.5">
								{group.icons.map((icon) => (
									<ListboxItem
										aria-label={icon.name.replaceAll("-", " ")}
										className="grid aspect-square cursor-pointer place-items-center rounded border border-transparent text-fg2 hover:bg-raised hover:text-fg data-selected:border-accent data-selected:bg-hover data-selected:text-accent"
										key={icon.name}
										label={icon.name}
										title={icon.name}
										value={icon.name}
									>
										<IconGlyph icon={icon} size={15} />
									</ListboxItem>
								))}
							</div>
						</ListboxGroup>
					))}
				</Listbox>
			)}
		</div>
	);
}

export function IconPicker({
	label,
	value,
	image,
	onPick,
	hasFavicon,
	className,
	children,
}: {
	label: string;
	value: string | null;
	image: IconImage;
	onPick: (icon: string | null) => void;
	hasFavicon: boolean;
	className?: string;
	children?: ReactNode;
}) {
	const [open, setOpen] = useState(false);
	const pick = (icon: string | null) => {
		setOpen(false);
		if (icon !== value) onPick(icon);
	};

	return (
		<Popover onOpenChange={(next) => setOpen(next)} open={open}>
			<PopoverTrigger
				aria-label={label}
				className={cn(
					"flex shrink-0 items-center justify-center gap-2 rounded border border-line bg-raised text-fg2 hover:border-accent hover:text-accent data-open:border-accent data-open:text-accent",
					className,
				)}
			>
				{image ? (
					<IconPicture image={image} size={15} />
				) : value === FAVICON ? (
					<Globe aria-hidden="true" size={15} />
				) : (
					<Ban aria-hidden="true" className="opacity-40" size={13} />
				)}
				{children}
			</PopoverTrigger>
			<PopoverContent
				align="start"
				className="pop-surface w-[340px] max-w-[calc(100vw-24px)] text-fg"
				sideOffset={6}
			>
				<PopoverTitle className="sr-only">Choose an icon</PopoverTitle>
				<IconGrid kind="link" onPick={pick} value={value} />
				<div className="flex justify-between gap-2 border-line border-t bg-bg p-2.5">
					{hasFavicon && (
						<Button
							className="font-mono text-11"
							onClick={() => pick(FAVICON)}
							size="sm"
							variant="quiet"
						>
							<Globe aria-hidden="true" size={12} />
							use site favicon
						</Button>
					)}
					<Button
						className="ml-auto font-mono text-11"
						onClick={() => pick(null)}
						size="sm"
						variant="quiet"
					>
						no icon
					</Button>
				</div>
			</PopoverContent>
		</Popover>
	);
}
