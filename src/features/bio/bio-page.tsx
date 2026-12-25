import { useSuspenseQuery } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { Copy, Plus, Tag } from "lucide-react";
import { useState } from "react";
import { Button } from "#/components/ui/button";
import { EmptyState, PageHeader } from "#/components/ui/page";
import { linksQuery } from "#/features/links/links.queries";
import { UtmDialog } from "#/features/utm/utm-dialog";
import { BIO_TARGET } from "#/features/utm/utm-link";
import { copyText } from "#/lib/clipboard";
import { plural } from "#/lib/format";
import { getOrigin, getSiteHost } from "#/lib/origin";
import { AddBioLinkDialog } from "./add-bio-link-dialog";
import { bioQuery } from "./bio.queries";
import { BioLinksList } from "./bio-links-list";
import { BioPreview } from "./bio-preview";
import { EditProfileDialog } from "./edit-profile-dialog";
import { ProfileCard } from "./profile-card";
import { useBioOrder } from "./use-bio-order";
import { useBioTheme } from "./use-bio-theme";

export function BioPage({ isAdding }: { isAdding: boolean }) {
	const { data: bio } = useSuspenseQuery(bioQuery());
	const { data: overview } = useSuspenseQuery(linksQuery());
	const { links, failedId, isUnsaved, reorder } = useBioOrder(bio.links);
	const theme = useBioTheme(bio.profile.theme);
	const [isEditingProfile, setEditingProfile] = useState(false);
	const [isTagging, setTagging] = useState(false);
	const navigate = useNavigate();
	const setAdding = (add: boolean) =>
		navigate({
			to: "/dashboard/bio",
			search: add ? { add } : {},
			replace: true,
		});
	const clicks = links.reduce((sum, link) => sum + (link.clicks ?? 0), 0);

	return (
		<div className="flex min-h-0 flex-1">
			<div className="flex min-w-0 flex-1 flex-col gap-6 overflow-y-auto p-4 md:p-7">
				<PageHeader
					subtitle={
						failedId ? (
							<span className="text-err">
								unsaved order · last published {bio.publishedAgo}
							</span>
						) : (
							<span className="flex items-center gap-2">
								<span
									aria-hidden="true"
									className="size-1.5 rounded-full bg-ok"
								/>
								{isUnsaved
									? "saving the new order…"
									: `live at ${getSiteHost()} · published ${bio.publishedAgo}`}
							</span>
						)
					}
					title="Bio page"
				>
					<Button onClick={() => copyText(getOrigin())}>
						<Copy aria-hidden="true" size={13} />
						Copy URL
					</Button>
					<Button onClick={() => setTagging(true)}>
						<Tag aria-hidden="true" size={13} />
						UTM link
					</Button>
					<Button onClick={() => setAdding(true)} variant="solid">
						<Plus aria-hidden="true" size={14} />
						Add bio link
					</Button>
				</PageHeader>
				<ProfileCard
					onEdit={() => setEditingProfile(true)}
					profile={bio.profile}
					theme={theme}
				/>
				{links.length === 0 ? (
					<EmptyState
						actions={
							<Button onClick={() => setAdding(true)} variant="solid">
								<Plus aria-hidden="true" size={13} />
								Add your first bio link
							</Button>
						}
						command="ls bio/"
						title="Nothing on your bio page yet"
					>
						Pick one of your short links or paste any URL. It goes live right
						away.
					</EmptyState>
				) : (
					<section aria-label="Links" className="flex flex-col gap-3">
						<div className="flex justify-between font-mono text-11 text-fg3">
							<h2>links · drag to reorder</h2>
							<span>
								{plural(links.length, "link")} · {plural(clicks, "click")}
							</span>
						</div>
						<BioLinksList
							failedId={failedId}
							links={links}
							onReorder={reorder}
						/>
						<button
							className="h-12 rounded-md border border-line border-dashed font-mono text-12 text-fg3 hover:border-accent hover:text-fg"
							onClick={() => setAdding(true)}
							type="button"
						>
							+ add link — pick a short link or paste a URL
						</button>
					</section>
				)}
			</div>
			<UtmDialog
				links={overview.links}
				onClose={() => setTagging(false)}
				target={isTagging ? BIO_TARGET : null}
			/>
			<BioPreview
				bio={{
					profile: { ...bio.profile, theme: theme.shown },
					links: links.filter((link) => link.visible && !link.expired),
				}}
			/>
			<AddBioLinkDialog
				links={overview.links}
				onClose={() => setAdding(false)}
				open={isAdding}
				position={links.length}
			/>
			<EditProfileDialog
				onClose={() => setEditingProfile(false)}
				open={isEditingProfile}
				profile={bio.profile}
			/>
		</div>
	);
}
