import {
	createColumnHelper,
	createSortedRowModel,
	rowSortingFeature,
	sortFn_alphanumeric,
	tableFeatures,
	useTable,
} from "@tanstack/react-table";
import {
	ArrowDown,
	ArrowUp,
	ChartNoAxesColumn,
	CircleMinus,
	CirclePlus,
	Copy,
	ExternalLink,
	FileText,
	Pencil,
	Tag,
	Trash2,
} from "lucide-react";
import { IconButton } from "#/components/ui/button";
import { ActionMenu } from "#/components/ui/menu";
import { copyText } from "#/lib/clipboard";
import { cn } from "#/lib/cn";
import { formatCount } from "#/lib/format";
import { getOrigin } from "#/lib/origin";
import { displayUrl } from "#/lib/url";
import { formatDay } from "./expiry";
import type { LinkItem } from "./links.schema";

export type LinkRowActions = {
	onEdit: (link: LinkItem) => void;
	onToggleBio: (link: LinkItem) => void;
	onDelete: (link: LinkItem) => void;
	onAnalytics: (link: LinkItem) => void;
	onUtm: (link: LinkItem) => void;
};

type Row = LinkItem & {
	target: string;
	share: number;
	expired: boolean;
	actions: LinkRowActions;
};

const features = tableFeatures({
	rowSortingFeature,
	sortedRowModel: createSortedRowModel(),
	sortFns: { alphanumeric: sortFn_alphanumeric },
});

const helper = createColumnHelper<typeof features, Row>();

const COLUMN_CLASS: Record<string, string> = {
	slug: "w-[170px]",
	target: "hidden lg:table-cell",
	clicks: "w-[84px] sm:w-[130px]",
	inBio: "hidden w-[60px] sm:table-cell",
	actions: "w-[84px]",
};

const columns = helper.columns([
	helper.accessor("slug", {
		header: "slug",
		sortFn: "alphanumeric",
		cell: ({ row: { original: link } }) => (
			<button
				className="block max-w-full truncate text-left font-mono text-13 text-accent hover:underline"
				onClick={() => link.actions.onEdit(link)}
				type="button"
			>
				<span className="text-fg3">/</span>
				{link.slug}
			</button>
		),
	}),
	helper.accessor("target", {
		header: "destination",
		sortFn: "alphanumeric",
		cell: ({ row: { original: link } }) => (
			<span className="flex min-w-0 items-center gap-2 text-fg2">
				{link.destination.kind === "file" && (
					<FileText aria-label="File" className="shrink-0 text-fg3" size={12} />
				)}
				<span className="truncate font-mono text-12">{link.target}</span>
				{link.expiresAt !== null && (
					<span
						className={cn(
							"shrink-0 rounded-[3px] border px-1.5 py-0.5 font-mono text-10",
							link.expired ? "border-err/50 text-err" : "border-line text-fg3",
						)}
					>
						{link.expired ? "expired" : `until ${formatDay(link.expiresAt)}`}
					</span>
				)}
			</span>
		),
	}),
	helper.accessor("clicks", {
		header: "clicks",
		sortDescFirst: true,
		cell: ({ row: { original: link } }) => (
			<span className="flex items-center gap-2.5 font-mono text-12">
				<span
					aria-hidden="true"
					className="hidden h-1 w-16 overflow-hidden rounded-full bg-raised sm:block"
				>
					<span
						className="block h-full rounded-full bg-accent"
						style={{ width: `${link.share * 100}%` }}
					/>
				</span>
				{formatCount(link.clicks)}
			</span>
		),
	}),
	helper.accessor("inBio", {
		header: "bio",
		enableSorting: false,
		cell: ({ getValue }) =>
			getValue() ? (
				<span className="inline-flex items-center gap-1.5 rounded-[3px] border border-ok/40 bg-ok/10 px-1.5 py-0.5 font-mono text-10 text-ok">
					<span aria-hidden="true" className="size-1 rounded-full bg-ok" />
					bio
				</span>
			) : (
				<span aria-hidden="true" className="text-fg3">
					·
				</span>
			),
	}),
	helper.display({
		id: "actions",
		header: () => <span className="sr-only">Actions</span>,
		cell: ({ row: { original: link } }) => (
			<span className="flex justify-end gap-0.5">
				<IconButton
					aria-label={`Copy /${link.slug}`}
					onClick={() => copyText(`${getOrigin()}/${link.slug}`)}
				>
					<Copy aria-hidden="true" size={13} />
				</IconButton>
				<ActionMenu
					actions={[
						{
							label: "Edit",
							icon: Pencil,
							onSelect: () => link.actions.onEdit(link),
						},
						{
							label: "Open",
							icon: ExternalLink,
							onSelect: () => {
								window.open(`/${link.slug}`, "_blank");
							},
						},
						{
							label: "UTM link",
							icon: Tag,
							disabled: link.expired,
							onSelect: () => link.actions.onUtm(link),
						},
						{
							label: "Analytics",
							icon: ChartNoAxesColumn,
							onSelect: () => link.actions.onAnalytics(link),
						},
						{
							label: link.inBio ? "Remove from bio" : "Add to bio",
							icon: link.inBio ? CircleMinus : CirclePlus,
							onSelect: () => link.actions.onToggleBio(link),
						},
						{
							label: "Delete",
							icon: Trash2,
							destructive: true,
							onSelect: () => link.actions.onDelete(link),
						},
					]}
					label={`More actions for /${link.slug}`}
				/>
			</span>
		),
	}),
]);

export function toRows(
	links: LinkItem[],
	now: number,
	actions: LinkRowActions,
): Row[] {
	const max = Math.max(...links.map((link) => link.clicks), 1);
	return links.map((link) => ({
		...link,
		target:
			link.destination.kind === "url"
				? displayUrl(link.destination.url)
				: link.destination.name,
		share: link.clicks / max,
		expired: link.expiresAt !== null && link.expiresAt <= now,
		actions,
	}));
}

export function LinksTable({
	rows,
	selectedId,
}: {
	rows: Row[];
	selectedId?: string;
}) {
	const table = useTable({ features, columns, data: rows });

	return (
		<div className="overflow-hidden rounded-md border border-line bg-panel">
			<table className="w-full table-fixed border-collapse text-left">
				<caption className="sr-only">Short links</caption>
				<thead className="bg-raised">
					{table.getHeaderGroups().map((group) => (
						<tr key={group.id}>
							{group.headers.map((header) => {
								const sorted = header.column.getIsSorted();
								const label = <table.FlexRender header={header} />;
								return (
									<th
										aria-sort={
											sorted
												? sorted === "asc"
													? "ascending"
													: "descending"
												: undefined
										}
										className={cn(
											"h-9 px-3.5 font-medium font-mono text-10 text-fg3 uppercase tracking-[1px]",
											COLUMN_CLASS[header.column.id],
										)}
										key={header.id}
										scope="col"
									>
										{header.column.getCanSort() ? (
											<button
												className="flex items-center gap-1 uppercase tracking-[1px] hover:text-fg"
												onClick={header.column.getToggleSortingHandler()}
												type="button"
											>
												{label}
												{sorted === "asc" && (
													<ArrowUp aria-hidden="true" size={10} />
												)}
												{sorted === "desc" && (
													<ArrowDown aria-hidden="true" size={10} />
												)}
											</button>
										) : (
											label
										)}
									</th>
								);
							})}
						</tr>
					))}
				</thead>
				<tbody>
					{table.getRowModel().rows.map((row) => (
						<tr
							className={cn(
								"h-12 border-line border-t hover:bg-hover",
								row.original.id === selectedId && "bg-hover",
								row.original.expired && "opacity-60",
							)}
							key={row.original.id}
						>
							{row.getAllCells().map((cell) => (
								<td
									className={cn("px-3.5", COLUMN_CLASS[cell.column.id])}
									key={cell.id}
								>
									<table.FlexRender cell={cell} />
								</td>
							))}
						</tr>
					))}
				</tbody>
			</table>
		</div>
	);
}
