import { useSuspenseQuery } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { Link2, Plus, Tag } from "lucide-react";
import { useState } from "react";
import { Button } from "#/components/ui/button";
import { EmptyState, PageHeader } from "#/components/ui/page";
import { Segmented } from "#/components/ui/segmented";
import { UtmDialog } from "#/features/utm/utm-dialog";
import { BIO_TARGET } from "#/features/utm/utm-link";
import { cn } from "#/lib/cn";
import { plural } from "#/lib/format";
import { getSiteHost } from "#/lib/origin";
import { LinkPanel } from "./link-panel";
import { linksQuery } from "./links.queries";
import { LinksStats } from "./links-stats";
import { LinksTable, toRows } from "./links-table";
import { useLinkActions } from "./use-link-actions";

export type LinksSearch = {
	panel?: "new" | "closed";
	edit?: string;
	slug?: string;
	utm?: string;
};

export function LinksPage({ search }: { search: LinksSearch }) {
	const { data: overview, dataUpdatedAt } = useSuspenseQuery(linksQuery());
	const { links } = overview;
	const navigate = useNavigate();
	const { toggleBio, confirmDelete } = useLinkActions();
	const go = (next: LinksSearch) =>
		navigate({ to: "/dashboard", search: next });

	const editing = links.find((link) => link.id === search.edit) ?? null;
	const isRequested = search.panel === "new" || editing !== null;
	const hasPanel =
		isRequested || (search.panel !== "closed" && links.length > 0);

	const inBio = links.filter((link) => link.inBio).length;
	const [filter, setFilter] = useState<"all" | "bio" | "rest">("all");
	const shown = links.filter(
		(link) => filter === "all" || link.inBio === (filter === "bio"),
	);
	const rows = toRows(shown, dataUpdatedAt, {
		onEdit: (link) => go({ edit: link.id }),
		onToggleBio: toggleBio,
		onDelete: async (link) => {
			if ((await confirmDelete(link)) && search.edit === link.id) {
				go({ panel: "closed" });
			}
		},
		onUtm: (link) => go({ ...search, utm: link.id }),
		onAnalytics: (link) =>
			navigate({ to: "/dashboard/analytics", search: { link: link.id } }),
	});

	return (
		<div className="flex min-h-0 flex-1">
			<div className="flex min-w-0 flex-1 flex-col gap-6 overflow-y-auto p-4 md:p-7">
				<PageHeader
					subtitle={`${plural(links.length, "link")} on ${getSiteHost()} · ${plural(
						links.reduce((sum, link) => sum + link.clicks, 0),
						"click",
					)} all time`}
					title="Short links"
				>
					{links.length > 0 && (
						<Segmented
							label="Show"
							look="compact"
							onChange={setFilter}
							segments={[
								{ value: "all", label: `all ${links.length}` },
								{ value: "bio", label: `in bio ${inBio}` },
								{ value: "rest", label: `not in bio ${links.length - inBio}` },
							]}
							value={filter}
						/>
					)}
					<Button onClick={() => go({ ...search, utm: BIO_TARGET })}>
						<Tag aria-hidden="true" size={13} />
						UTM link
					</Button>
					<Button onClick={() => go({ panel: "new" })} variant="solid">
						<Plus aria-hidden="true" size={14} />
						New link
					</Button>
				</PageHeader>
				{links.length === 0 ? (
					<EmptyState
						actions={
							<Button onClick={() => go({ panel: "new" })} variant="solid">
								<Link2 aria-hidden="true" size={13} />
								Create your first link
							</Button>
						}
						command="ls links/"
						title="No links yet"
					>
						Shorten a URL or upload a PDF or image, and share it from your own
						domain.
					</EmptyState>
				) : (
					<>
						<LinksStats overview={overview} />
						<LinksTable rows={rows} selectedId={editing?.id} />
					</>
				)}
			</div>
			<UtmDialog
				links={links}
				onClose={() => go({ ...search, utm: undefined })}
				target={search.utm ?? null}
			/>
			{hasPanel && (
				<aside
					className={cn(
						"flex-col border-line xl:static xl:z-auto xl:flex xl:w-[400px] xl:shrink-0 xl:border-l",
						isRequested
							? "fixed inset-0 z-20 flex sm:left-auto sm:w-[400px] sm:border-l sm:shadow-pop xl:shadow-none"
							: "hidden",
					)}
				>
					<LinkPanel
						key={editing?.id ?? `new:${search.slug ?? ""}`}
						focusOnOpen={isRequested}
						link={editing}
						onClose={() => go({ panel: "closed" })}
						slug={search.slug}
					/>
				</aside>
			)}
		</div>
	);
}
