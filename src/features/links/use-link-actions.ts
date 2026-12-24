import { askToConfirm } from "#/components/ui/overlays";
import { useDashboardMutation } from "#/features/dashboard/use-dashboard-mutation";
import { plural } from "#/lib/format";
import { removeLink, saveLinkInBio } from "./links.functions";
import type { LinkItem } from "./links.schema";

export function useLinkActions() {
	const setInBio = useDashboardMutation({
		run: (input: { id: string; inBio: boolean }) =>
			saveLinkInBio({ data: input }),
		failure: "Couldn't update the bio page",
	});
	const remove = useDashboardMutation({
		run: (id: string) => removeLink({ data: { id } }),
		failure: "Couldn't delete the link",
	});

	return {
		toggleBio: (link: LinkItem) =>
			setInBio.mutate({ id: link.id, inBio: !link.inBio }),
		confirmDelete: async (link: LinkItem) => {
			const clicks = link.clicks
				? ` and the record of ${plural(link.clicks, "click")}`
				: "";
			const confirmed = await askToConfirm({
				title: `Delete /${link.slug}?`,
				description: `This deletes the link${link.destination.kind === "file" ? ", its file" : ""}${clicks}${link.inBio ? ", and removes it from your bio page" : ""}. It can't be undone.`,
				confirmLabel: "Delete link",
			});
			if (confirmed) remove.mutate(link.id);
			return confirmed;
		},
	};
}
