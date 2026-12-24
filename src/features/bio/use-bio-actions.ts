import { askToConfirm } from "#/components/ui/overlays";
import { useDashboardMutation } from "#/features/dashboard/use-dashboard-mutation";
import {
	deleteBioLink,
	saveBadges,
	saveBioLink,
	saveSocials,
} from "./bio.functions";
import type {
	Badge,
	BadgeInput,
	BioLinkItem,
	EditBioLinkInput,
	Social,
	SocialInput,
} from "./bio.schema";

export function useBioLinkActions() {
	const edit = useDashboardMutation({
		run: (input: EditBioLinkInput) => saveBioLink({ data: input }),
		failure: "Couldn't save the bio link",
	});
	const remove = useDashboardMutation({
		run: (id: string) => deleteBioLink({ data: { id } }),
		failure: "Couldn't remove the bio link",
	});
	return {
		edit: edit.mutate,
		confirmRemove: async (link: BioLinkItem) => {
			const confirmed = await askToConfirm({
				title: `Remove ${link.label}?`,
				description: link.linkId
					? "It leaves your bio page. The short link keeps working."
					: "It leaves your bio page.",
				confirmLabel: "Remove",
			});
			if (confirmed) remove.mutate(link.id);
		},
	};
}

function upsert<T extends { id: string }>(items: T[], item: T): T[] {
	return items.some(({ id }) => id === item.id)
		? items.map((current) => (current.id === item.id ? item : current))
		: [...items, item];
}

const toBadgeInput = ({ id, label, icon, color }: BadgeInput): BadgeInput => ({
	id,
	label,
	icon,
	color,
});
const toSocialInput = ({ id, value, icon }: SocialInput): SocialInput => ({
	id,
	value,
	icon,
});

export function useProfileChips(profile: {
	badges: Badge[];
	socials: Social[];
}) {
	const badges = profile.badges.map(toBadgeInput);
	const socials = profile.socials.map(toSocialInput);
	const storeBadges = useDashboardMutation({
		run: (data: BadgeInput[]) => saveBadges({ data }),
		failure: "Couldn't save the badges",
	});
	const storeSocials = useDashboardMutation({
		run: (data: SocialInput[]) => saveSocials({ data }),
		failure: "Couldn't save the socials",
	});
	return {
		saveBadge: (badge: BadgeInput) =>
			storeBadges.mutateAsync(upsert(badges, badge)),
		removeBadge: (id: string) =>
			storeBadges.mutate(badges.filter((badge) => badge.id !== id)),
		saveSocial: (social: SocialInput) =>
			storeSocials.mutateAsync(upsert(socials, social)),
		removeSocial: (id: string) =>
			storeSocials.mutate(socials.filter((social) => social.id !== id)),
	};
}
