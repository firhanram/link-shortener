import {
	type ListData,
	Select,
	SelectContent,
	SelectGroup,
	SelectGroupLabel,
	SelectItem,
	SelectItemIcon,
	SelectItemIndicator,
	SelectSeparator,
	SelectTrigger,
	SelectValue,
	SelectValueIcon,
} from "@ui-sdk/react/select";
import { Check, ChevronDown } from "lucide-react";
import { Fragment } from "react";
import {
	BIO_THEME_IDS,
	type BioTheme,
	type BioThemeId,
	bioThemeFamilies,
	bioThemeName,
	DEFAULT_BIO_THEME,
	findBioTheme,
} from "./bio-themes";
import type { BioThemeControl } from "./use-bio-theme";

const FAMILIES = bioThemeFamilies();

const ITEMS: ListData = [
	{ value: DEFAULT_BIO_THEME, label: bioThemeName(DEFAULT_BIO_THEME) },
	...FAMILIES.map((family) =>
		family.themes.length === 1
			? { value: family.themes[0].id, label: family.name }
			: {
					type: "group" as const,
					label: family.name,
					items: family.themes.map((theme) => ({
						value: theme.id,
						label: bioThemeName(theme.id),
					})),
				},
	),
];

const isThemeId = (value: unknown): value is BioThemeId =>
	BIO_THEME_IDS.some((id) => id === value);

export function ThemePicker({ theme }: { theme: BioThemeControl }) {
	const scheme = findBioTheme(theme.selected)?.scheme;
	return (
		<div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
			<Select
				items={ITEMS}
				onHighlight={(value) => theme.preview(isThemeId(value) ? value : null)}
				onOpenChange={(open) => {
					if (!open) theme.preview(null);
				}}
				onValueChange={(value) => {
					if (isThemeId(value)) theme.select(value);
				}}
				value={theme.selected}
			>
				<SelectTrigger
					aria-label="Bio page theme"
					className="flex h-[30px] min-w-52 items-center gap-2 rounded border border-line bg-raised px-2.5 font-mono text-12 hover:border-fg3"
				>
					<SelectValueIcon />
					<SelectValue className="flex-1 truncate text-left" />
					<ChevronDown aria-hidden="true" className="text-fg3" size={12} />
				</SelectTrigger>
				<SelectContent
					className="pop-surface max-h-[min(26rem,var(--available-height))] min-w-56 overflow-y-auto p-1 font-mono text-12"
					sideOffset={4}
				>
					<ThemeItem label="Default" theme={null} />
					{FAMILIES.map((family) => (
						<Fragment key={family.name}>
							<SelectSeparator className="my-1 h-px bg-line" />
							{family.themes.length === 1 ? (
								<ThemeItem label={family.name} theme={family.themes[0]} />
							) : (
								<SelectGroup>
									<SelectGroupLabel className="px-2.5 pt-1.5 pb-1 text-10 text-fg3 uppercase tracking-[1px]">
										{family.name}
									</SelectGroupLabel>
									{family.themes.map((item) => (
										<ThemeItem
											key={item.id}
											label={item.variant ?? family.name}
											theme={item}
										/>
									))}
								</SelectGroup>
							)}
						</Fragment>
					))}
				</SelectContent>
			</Select>
			<span className="font-mono text-11 text-fg3">
				{scheme
					? `${scheme} · same for every visitor`
					: "follows each visitor's light or dark mode"}
			</span>
		</div>
	);
}

function ThemeItem({
	theme,
	label,
}: {
	theme: BioTheme | null;
	label: string;
}) {
	return (
		<SelectItem
			className="flex h-8 cursor-default items-center gap-2.5 rounded px-2.5 outline-none data-highlighted:bg-raised"
			value={theme?.id ?? DEFAULT_BIO_THEME}
		>
			<SelectItemIcon>
				<ThemeSwatch theme={theme} />
			</SelectItemIcon>
			<span className="flex-1">{label}</span>
			<SelectItemIndicator className="text-accent">
				<Check aria-hidden="true" size={12} />
			</SelectItemIndicator>
		</SelectItem>
	);
}

function ThemeSwatch({ theme }: { theme: BioTheme | null }) {
	const colors = theme?.palette ?? {
		bg: "var(--bg)",
		line: "var(--line)",
		fg: "var(--fg)",
		accent: "var(--accent)",
	};
	return (
		<span
			aria-hidden="true"
			className="flex h-3.5 w-[22px] shrink-0 items-center justify-center gap-[3px] rounded-sm border"
			style={{ background: colors.bg, borderColor: colors.line }}
		>
			<span className="size-1 rounded-full" style={{ background: colors.fg }} />
			<span
				className="size-1.5 rounded-full"
				style={{ background: colors.accent }}
			/>
		</span>
	);
}
