import { useSuspenseQuery } from "@tanstack/react-query";
import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import { useShortcut, useShortcutHint } from "@ui-sdk/react/shortcuts";
import {
	ChartNoAxesColumn,
	ExternalLink,
	Link2,
	Moon,
	Search,
	Sun,
	UserRound,
} from "lucide-react";
import { type ReactNode, useState } from "react";
import { IconButton } from "#/components/ui/button";
import { Kbd } from "#/components/ui/kbd";
import { Overlays } from "#/components/ui/overlays";
import { bioQuery } from "#/features/bio/bio.queries";
import { linksQuery } from "#/features/links/links.queries";
import { getSiteHost } from "#/lib/origin";
import { useTheme } from "#/lib/theme";
import { Palette } from "./palette";

const NAV = [
	{ to: "/dashboard", label: "links", icon: Link2 },
	{ to: "/dashboard/bio", label: "bio", icon: UserRound },
	{ to: "/dashboard/analytics", label: "analytics", icon: ChartNoAxesColumn },
] as const;

export function DashboardShell({ children }: { children: ReactNode }) {
	const [searching, setSearching] = useState(false);
	const navigate = useNavigate();
	useShortcut("mod+k", () => setSearching(true));
	useShortcut("n", () =>
		navigate({ to: "/dashboard", search: { panel: "new" } }),
	);
	useShortcut("b", () =>
		navigate({ to: "/dashboard/bio", search: { add: true } }),
	);

	return (
		<div className="flex min-h-dvh flex-col md:grid md:h-dvh md:grid-cols-[240px_minmax(0,1fr)] md:overflow-hidden">
			<Sidebar />
			<div className="flex min-w-0 flex-1 flex-col md:min-h-0">
				<TopBar onSearch={() => setSearching(true)} />
				<main className="flex min-h-0 flex-1 flex-col">{children}</main>
			</div>
			<Palette onOpenChange={setSearching} open={searching} />
			<Overlays />
		</div>
	);
}

function Sidebar() {
	const { data: links } = useSuspenseQuery(linksQuery());
	const { data: bio } = useSuspenseQuery(bioQuery());
	const counts: Record<string, number | undefined> = {
		links: links.links.length,
		bio: bio.links.length,
	};
	const host = getSiteHost();

	return (
		<aside className="flex flex-col border-line border-b bg-panel md:border-r md:border-b-0">
			<div className="flex h-14 items-center gap-2.5 border-line px-4 md:border-b">
				<span
					aria-hidden="true"
					className="grid size-[22px] place-items-center rounded bg-accent font-bold font-mono text-10 text-accent-ink"
				>
					&gt;_
				</span>
				<span className="truncate font-mono text-12">{host}</span>
			</div>
			<nav
				aria-label="Dashboard"
				className="flex gap-1 overflow-x-auto px-3 pb-3 md:flex-col md:py-3"
			>
				{NAV.map(({ to, label, icon: Icon }) => (
					<Link
						activeOptions={{ exact: to === "/dashboard", includeSearch: false }}
						activeProps={{
							className: "bg-raised text-fg shadow-[inset_2px_0_var(--accent)]",
						}}
						className="group flex h-[34px] items-center gap-2.5 rounded px-3 font-mono text-13"
						inactiveProps={{
							className: "text-fg2 hover:bg-raised hover:text-fg",
						}}
						key={to}
						to={to}
					>
						<Icon
							aria-hidden="true"
							className="group-aria-[current=page]:text-accent"
							size={14}
						/>
						{label}
						{counts[label] !== undefined && (
							<span className="ml-auto text-11 text-fg3">{counts[label]}</span>
						)}
					</Link>
				))}
			</nav>
			<a
				className="mx-3 mt-auto mb-3 hidden h-[34px] items-center gap-2.5 rounded px-3 font-mono text-12 text-fg2 hover:bg-raised hover:text-fg md:flex"
				href="/"
				rel="noopener"
				target="_blank"
			>
				<ExternalLink aria-hidden="true" size={13} />
				view bio page
			</a>
		</aside>
	);
}

function TopBar({ onSearch }: { onSearch: () => void }) {
	const { theme, toggle } = useTheme();
	const { pathname } = useLocation();
	const section = NAV.findLast(({ to }) => pathname.startsWith(to))?.label;
	const hint = useShortcutHint("mod+k");

	return (
		<header className="flex h-14 shrink-0 items-center justify-between gap-3 border-line border-b px-4 md:px-7">
			<span className="hidden font-mono text-12 text-fg3 sm:block">
				~ / <span className="text-fg">{section}</span>
			</span>
			<div className="flex min-w-0 flex-1 items-center gap-2.5 sm:flex-none">
				<button
					aria-keyshortcuts={hint.ariaKeyshortcuts}
					className="flex h-[34px] min-w-0 flex-1 items-center gap-2.5 rounded border border-line bg-panel px-3 text-left font-mono text-12 text-fg3 hover:border-fg3 sm:w-[300px] sm:flex-none"
					onClick={onSearch}
					type="button"
				>
					<Search aria-hidden="true" className="shrink-0" size={13} />
					<span className="flex-1 truncate">grep links, slugs, urls…</span>
					<Kbd>{hint.text}</Kbd>
				</button>
				<IconButton
					aria-label={
						theme === "dark" ? "Switch to light theme" : "Switch to dark theme"
					}
					className="size-[34px] border border-line bg-panel"
					onClick={toggle}
				>
					{theme === "dark" ? (
						<Sun aria-hidden="true" size={14} />
					) : (
						<Moon aria-hidden="true" size={14} />
					)}
				</IconButton>
			</div>
		</header>
	);
}
