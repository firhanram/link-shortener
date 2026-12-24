import { Input } from "@ui-sdk/react/input";
import {
	ArrowDown,
	ArrowUp,
	ExternalLink,
	Eye,
	EyeOff,
	GripVertical,
	Pencil,
	Trash2,
} from "lucide-react";
import { useState } from "react";
import { IconButton } from "#/components/ui/button";
import { ActionMenu } from "#/components/ui/menu";
import {
	SortableHandle,
	SortableItem,
	SortableList,
} from "#/components/ui/sortable-list";
import { IconPicker } from "#/features/icons/icon-picker";
import { cn } from "#/lib/cn";
import { formatPosition, plural } from "#/lib/format";
import { getSiteHost } from "#/lib/origin";
import { displayUrl } from "#/lib/url";
import type { BioLinkItem } from "./bio.schema";
import { moveBy } from "./bio-order";
import { useBioLinkActions } from "./use-bio-actions";

export function BioLinksList({
	links,
	failedId,
	onReorder,
}: {
	links: BioLinkItem[];
	failedId: string | null;
	onReorder: (ids: string[], movedId: string) => void;
}) {
	const ids = links.map((link) => link.id);
	const byId = new Map(links.map((link) => [link.id, link]));

	return (
		<SortableList
			aria-label="Bio links"
			className="flex flex-col gap-2"
			names={Object.fromEntries(links.map((link) => [link.id, link.label]))}
			onValueChange={(next) => {
				const moved = findMoved(ids, next);
				if (moved) onReorder(next, moved);
			}}
			value={ids}
		>
			{({ order }) =>
				order.map((id, index) => {
					const link = byId.get(id);
					return (
						link && (
							<BioLinkRow
								failed={id === failedId}
								index={index}
								key={id}
								link={link}
								onMove={(step) => onReorder(moveBy(ids, id, step), id)}
								total={order.length}
							/>
						)
					);
				})
			}
		</SortableList>
	);
}

// Taking the moved item out of both lists leaves the same order, which tells it
// apart from the neighbours it passed.
function findMoved(before: string[], after: string[]): string | undefined {
	return after.find((id, index) => {
		if (before[index] === id) return false;
		const rest = (ids: string[]) => ids.filter((other) => other !== id).join();
		return rest(before) === rest(after);
	});
}

function BioLinkRow({
	link,
	index,
	total,
	failed,
	onMove,
}: {
	link: BioLinkItem;
	index: number;
	total: number;
	failed: boolean;
	onMove: (step: number) => void;
}) {
	const { edit, confirmRemove } = useBioLinkActions();
	const [isRenaming, setRenaming] = useState(false);
	const page = link.url ?? "";
	const address = link.linkId
		? `${getSiteHost()}${link.href}`
		: displayUrl(page);

	return (
		<SortableItem
			className={cn(
				"group relative flex min-h-14 items-center gap-2.5 rounded-md border border-line bg-panel px-3 py-2 data-moving:z-10 data-moving:border-accent data-moving:shadow-pop data-dragging:translate-x-(--drag-x) data-dragging:translate-y-(--drag-y) data-moving:after:absolute data-moving:after:-top-2.5 data-moving:after:right-3 data-moving:after:rounded-[3px] data-moving:after:bg-accent data-moving:after:px-1.5 data-moving:after:py-0.5 data-moving:after:font-mono data-moving:after:text-10 data-moving:after:text-accent-ink data-moving:after:content-['move_to_position_'_attr(data-position)]",
				failed && "border-err bg-err/5",
			)}
			value={link.id}
		>
			<SortableHandle
				className="grid h-8 w-5 shrink-0 cursor-grab place-items-center rounded text-fg3 hover:text-fg active:cursor-grabbing"
				value={link.id}
			>
				<GripVertical aria-hidden="true" size={14} />
			</SortableHandle>
			<span
				aria-hidden="true"
				className="hidden w-5 font-mono text-11 text-fg3 sm:block"
			>
				{formatPosition(index)}
			</span>
			<IconPicker
				className="size-[30px]"
				hasFavicon={/^https?:/.test(page)}
				image={link.image}
				label={`Change icon for ${link.label}`}
				onPick={(icon) => edit({ id: link.id, icon })}
				value={link.icon}
			/>
			<div className={cn("min-w-0 flex-1", !link.visible && "opacity-50")}>
				{isRenaming ? (
					<RenameInput
						label={link.label}
						onDone={(label) => {
							setRenaming(false);
							if (label && label !== link.label) edit({ id: link.id, label });
						}}
					/>
				) : (
					<button
						aria-label={`Rename ${link.label}`}
						className="block max-w-full truncate text-left font-medium text-13 hover:text-accent"
						onClick={() => setRenaming(true)}
						type="button"
					>
						{link.label}
					</button>
				)}
				<p className="mt-0.5 truncate font-mono text-11 text-fg3">{address}</p>
			</div>
			{link.expired && (
				<span className="rounded-[3px] border border-err/50 px-1.5 py-0.5 font-mono text-10 text-err">
					expired
				</span>
			)}
			{link.clicks !== null && (
				<span className="hidden font-mono text-11 text-fg3 sm:block">
					{plural(link.clicks, "click")}
				</span>
			)}
			<IconButton
				aria-label={`Show ${link.label} on the bio page`}
				aria-pressed={link.visible}
				onClick={() => edit({ id: link.id, visible: !link.visible })}
			>
				{link.visible ? (
					<Eye aria-hidden="true" size={14} />
				) : (
					<EyeOff aria-hidden="true" size={14} />
				)}
			</IconButton>
			<ActionMenu
				actions={[
					{
						label: "Rename",
						icon: Pencil,
						onSelect: () => setRenaming(true),
					},
					{
						label: "Open",
						icon: ExternalLink,
						onSelect: () => {
							window.open(link.href, "_blank");
						},
					},
					{
						label: "Move up",
						icon: ArrowUp,
						disabled: index === 0,
						onSelect: () => onMove(-1),
					},
					{
						label: "Move down",
						icon: ArrowDown,
						disabled: index === total - 1,
						onSelect: () => onMove(1),
					},
					{
						label: "Remove",
						icon: Trash2,
						destructive: true,
						onSelect: () => confirmRemove(link),
					},
				]}
				label={`More actions for ${link.label}`}
			/>
		</SortableItem>
	);
}

function RenameInput({
	label,
	onDone,
}: {
	label: string;
	onDone: (label: string | null) => void;
}) {
	const [value, setValue] = useState(label);
	return (
		<Input
			aria-label={`New name for ${label}`}
			autoFocus
			className="h-6 w-full rounded border border-accent bg-bg px-1.5 text-13 outline-none"
			maxLength={120}
			onBlur={() => onDone(value.trim())}
			onFocus={(event) => event.currentTarget.select()}
			onKeyDown={(event) => {
				if (event.key === "Enter") onDone(value.trim());
				if (event.key === "Escape") onDone(null);
			}}
			onValueChange={(next) => setValue(next)}
			value={value}
		/>
	);
}
