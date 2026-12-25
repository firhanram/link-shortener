import { useState } from "react";
import { useDashboardMutation } from "#/features/dashboard/use-dashboard-mutation";
import { saveBioTheme } from "./bio.functions";
import type { BioThemeId } from "./bio-themes";

export function useBioTheme(saved: BioThemeId) {
	const [previewed, setPreviewed] = useState<BioThemeId | null>(null);
	const save = useDashboardMutation({
		run: (theme: BioThemeId) => saveBioTheme({ data: { theme } }),
		failure: "Couldn't change the theme",
	});
	const selected = save.isPending && save.variables ? save.variables : saved;
	return {
		selected,
		shown: previewed ?? selected,
		select: (theme: BioThemeId) => {
			if (theme !== selected) save.mutate(theme);
		},
		preview: setPreviewed,
	};
}

export type BioThemeControl = ReturnType<typeof useBioTheme>;
