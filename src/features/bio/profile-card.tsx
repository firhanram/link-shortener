import { Pencil } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "#/components/ui/button";
import { Avatar } from "./avatar";
import type { Profile } from "./bio.schema";
import { BadgeEditor, SocialEditor } from "./chip-editor";
import { ThemePicker } from "./theme-picker";
import { useProfileChips } from "./use-bio-actions";
import type { BioThemeControl } from "./use-bio-theme";

const MAX_CHIPS = 8;

export function ProfileCard({
	profile,
	theme,
	onEdit,
}: {
	profile: Profile;
	theme: BioThemeControl;
	onEdit: () => void;
}) {
	const chips = useProfileChips(profile);
	return (
		<section
			aria-label="Profile"
			className="shrink-0 rounded-md border border-line bg-panel"
		>
			<div className="flex flex-wrap items-center gap-4 p-4">
				<Avatar
					className="size-12 rounded-md text-[20px]"
					name={profile.name}
					url={profile.avatarUrl}
				/>
				<div className="min-w-0 flex-1">
					<p className="flex flex-wrap items-baseline gap-x-2">
						<span className="font-head font-semibold text-[16px]">
							{profile.name}
						</span>
						<span className="font-mono text-11 text-fg3">
							{profile.tagline}
						</span>
					</p>
					<p className="mt-1 line-clamp-2 text-12 text-fg2">
						{profile.bio || "No bio yet."}
					</p>
				</div>
				<Button onClick={onEdit} size="sm">
					<Pencil aria-hidden="true" size={12} />
					Edit profile
				</Button>
			</div>
			<ChipRow label="badges">
				{profile.badges.map((badge) => (
					<li key={badge.id}>
						<BadgeEditor
							badge={badge}
							onRemove={() => chips.removeBadge(badge.id)}
							onSave={chips.saveBadge}
						/>
					</li>
				))}
				{profile.badges.length < MAX_CHIPS && (
					<li>
						<BadgeEditor onSave={chips.saveBadge} />
					</li>
				)}
			</ChipRow>
			<ChipRow label="socials">
				{profile.socials.map((social) => (
					<li key={social.id}>
						<SocialEditor
							onRemove={() => chips.removeSocial(social.id)}
							onSave={chips.saveSocial}
							social={social}
						/>
					</li>
				))}
				{profile.socials.length < MAX_CHIPS && (
					<li>
						<SocialEditor onSave={chips.saveSocial} />
					</li>
				)}
			</ChipRow>
			<div className="flex items-center gap-3 border-line border-t px-4 py-3">
				<span className="w-14 shrink-0 font-mono text-10 text-fg3 uppercase tracking-[1px]">
					theme
				</span>
				<ThemePicker theme={theme} />
			</div>
		</section>
	);
}

function ChipRow({ label, children }: { label: string; children: ReactNode }) {
	return (
		<div className="flex items-start gap-3 border-line border-t px-4 py-3">
			<span className="w-14 shrink-0 pt-1.5 font-mono text-10 text-fg3 uppercase tracking-[1px]">
				{label}
			</span>
			<ul aria-label={label} className="flex flex-wrap gap-2">
				{children}
			</ul>
		</div>
	);
}
