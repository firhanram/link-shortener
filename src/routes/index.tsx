import { createFileRoute } from "@tanstack/react-router";
import { Overlays } from "#/components/ui/overlays";
import { openPublicBio } from "#/features/bio/bio.functions";
import { findBioTheme } from "#/features/bio/bio-themes";
import { BioView } from "#/features/bio/bio-view";

export const Route = createFileRoute("/")({
	loader: () => openPublicBio(),
	head: ({ loaderData }) => {
		if (!loaderData) return {};
		const { name, bio, tagline, theme: themeId } = loaderData.profile;
		const description = bio || tagline;
		const theme = findBioTheme(themeId);
		return {
			// Paints the page behind the bio view, which shows when the page
			// overscrolls, in the theme's colours rather than the site's.
			styles: theme
				? [
						{
							children: `html{background:${theme.palette.bg};color-scheme:${theme.scheme}}`,
						},
					]
				: [],
			meta: [
				{ title: name },
				{ property: "og:title", content: name },
				...(description
					? [
							{ name: "description", content: description },
							{ property: "og:description", content: description },
						]
					: []),
				...(theme ? [{ name: "theme-color", content: theme.palette.bg }] : []),
			],
		};
	},
	component: BioPage,
});

function BioPage() {
	return (
		<main className="min-h-dvh [&>*]:min-h-dvh">
			<BioView bio={Route.useLoaderData()} />
			<Overlays />
		</main>
	);
}
