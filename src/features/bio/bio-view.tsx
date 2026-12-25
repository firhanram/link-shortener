import { ArrowUpRight, Share2 } from "lucide-react";
import { Button } from "#/components/ui/button";
import { IconPicture } from "#/components/ui/icon-glyph";
import { Caret, WindowDots } from "#/components/window-dots";
import { copyText } from "#/lib/clipboard";
import { getOrigin, getSiteHost } from "#/lib/origin";
import { Avatar } from "./avatar";
import { BadgeChip } from "./badge-chip";
import type { Profile, PublicBio, PublicBioLink } from "./bio.schema";
import { bioThemeStyle } from "./bio-themes";
import { useNumberShortcuts } from "./use-number-shortcuts";

async function share(title: string) {
	const url = getOrigin();
	if (!navigator.share) return copyText(url);
	try {
		await navigator.share({ title, url });
	} catch (error) {
		if ((error as Error).name !== "AbortError") await copyText(url);
	}
}

// Sizes follow the container, not the window, so the dashboard preview can
// show the phone and desktop layouts side by side with the editor.
export function BioView({
	bio: { profile, links },
	preview = false,
}: {
	bio: PublicBio;
	preview?: boolean;
}) {
	const host = getSiteHost();
	useNumberShortcuts(
		links.map((link) => link.href),
		!preview,
	);
	const Heading = preview ? "p" : "h1";

	return (
		<div
			className="@container min-h-full bg-bg text-fg"
			style={bioThemeStyle(profile.theme)}
		>
			<div className="flex min-h-[inherit] flex-col @4xl:dot-grid">
				<header className="flex h-9 shrink-0 items-center gap-3 border-line border-b bg-raised px-3.5 @4xl:h-14 @4xl:bg-panel @4xl:px-8">
					<WindowDots />
					<span className="flex-1 truncate text-center font-mono text-11 text-fg3 @4xl:text-left @4xl:text-12">
						{host}
					</span>
					<Button
						aria-label="Share this page"
						className="border-0 px-1.5 @4xl:border @4xl:px-3"
						onClick={() => share(profile.name)}
						size="sm"
						variant="quiet"
					>
						<Share2 aria-hidden="true" size={12} />
						<span className="hidden font-mono @4xl:inline">share</span>
					</Button>
				</header>

				<div className="mx-auto grid w-full max-w-[440px] flex-1 content-start gap-6 px-5 py-6 @4xl:max-w-[1140px] @4xl:grid-cols-[minmax(0,440px)_minmax(0,1fr)] @4xl:items-center @4xl:content-center @4xl:gap-[72px] @4xl:px-8 @4xl:py-16">
					<section className="flex flex-col items-start gap-4 @4xl:gap-6">
						<Avatar
							className="size-[72px] rounded-lg text-[32px] @4xl:size-[120px] @4xl:text-[52px]"
							name={profile.name}
							url={profile.avatarUrl}
						/>
						<div className="min-w-0 max-w-full">
							<Heading className="break-words font-bold font-head text-[28px] leading-tight @4xl:text-[64px] @4xl:leading-none">
								{profile.name}
							</Heading>
							{profile.tagline && (
								<p className="mt-1.5 font-mono text-13 text-accent @4xl:mt-3 @4xl:text-14">
									{profile.tagline}
								</p>
							)}
						</div>
						{profile.bio && (
							<p className="whitespace-pre-line break-words text-14 text-fg2 leading-relaxed @4xl:text-[16px]">
								{profile.bio}
							</p>
						)}
						{profile.badges.length > 0 && (
							<ul className="flex flex-wrap gap-2">
								{profile.badges.map((badge) => (
									<li key={badge.id}>
										<BadgeChip {...badge} />
									</li>
								))}
							</ul>
						)}
						<Socials className="hidden @4xl:flex" socials={profile.socials} />
					</section>

					<section aria-label="Links" className="min-w-0">
						<LinkCards links={links} />
					</section>
					<Socials
						className="flex justify-center @4xl:hidden"
						socials={profile.socials}
					/>
				</div>

				<footer className="flex items-center justify-center gap-1.5 px-5 pb-6 font-mono text-11 text-fg3">
					<span className="text-accent">$</span> echo 'thanks for visiting'
					<Caret />
				</footer>
			</div>
		</div>
	);
}

function LinkCards({ links }: { links: PublicBioLink[] }) {
	if (links.length === 0) {
		return (
			<p className="rounded-md border border-line border-dashed p-6 text-center font-mono text-12 text-fg3">
				No links here yet.
			</p>
		);
	}
	return (
		<div className="@4xl:overflow-hidden @4xl:rounded-lg @4xl:border @4xl:border-line @4xl:bg-panel @4xl:shadow-pop">
			<div className="hidden h-9 items-center gap-3 border-line border-b bg-raised px-3.5 @4xl:flex">
				<WindowDots />
				<span className="font-mono text-11 text-fg3">~/links</span>
			</div>
			<ol className="flex flex-col gap-2.5 @4xl:gap-0">
				{links.map((link, index) => (
					<li className="border-line @4xl:not-last:border-b" key={link.id}>
						<a
							className="group flex min-h-[50px] items-center gap-3 rounded-md border border-line bg-panel px-3.5 py-2 hover:border-accent hover:bg-hover @4xl:min-h-[60px] @4xl:rounded-none @4xl:border-0 @4xl:px-5 @4xl:focus-visible:-outline-offset-2"
							href={link.href}
						>
							<span
								aria-hidden="true"
								className="hidden w-5 font-mono text-11 text-fg3 @4xl:block"
							>
								{index + 1}
							</span>
							<span className="grid size-5 shrink-0 place-items-center text-fg2 group-hover:text-accent">
								<IconPicture image={link.image} size={16} />
							</span>
							<span className="min-w-0 flex-1 truncate font-medium text-14">
								{link.label}
							</span>
							<ArrowUpRight
								aria-hidden="true"
								className="shrink-0 text-fg3 group-hover:text-accent"
								size={14}
							/>
						</a>
					</li>
				))}
			</ol>
			<p className="hidden border-line border-t bg-bg px-5 py-3 font-mono text-11 text-fg3 @4xl:block">
				{links.length === 1
					? "press 1 to open the link"
					: `press 1–${Math.min(links.length, 9)} to open a link`}
			</p>
		</div>
	);
}

function Socials({
	socials,
	className,
}: {
	socials: Profile["socials"];
	className: string;
}) {
	if (socials.length === 0) return null;
	return (
		<ul className={`${className} flex-wrap gap-2.5`}>
			{socials.map((social) => (
				<li key={social.id}>
					<a
						aria-label={social.label}
						className="grid size-9 place-items-center rounded-md border border-line bg-panel text-fg2 hover:border-accent hover:text-accent"
						href={social.url}
						rel="me noreferrer"
						title={social.label}
					>
						<IconPicture image={social.image} size={16} />
					</a>
				</li>
			))}
		</ul>
	);
}
