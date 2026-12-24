import { createFileRoute } from "@tanstack/react-router";
import { Overlays } from "#/components/ui/overlays";
import { openPublicBio } from "#/features/bio/bio.functions";
import { BioView } from "#/features/bio/bio-view";

export const Route = createFileRoute("/")({
	loader: () => openPublicBio(),
	head: ({ loaderData }) => {
		if (!loaderData) return {};
		const { name, bio, tagline } = loaderData.profile;
		const description = bio || tagline;
		return {
			meta: [
				{ title: name },
				{ property: "og:title", content: name },
				...(description
					? [
							{ name: "description", content: description },
							{ property: "og:description", content: description },
						]
					: []),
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
