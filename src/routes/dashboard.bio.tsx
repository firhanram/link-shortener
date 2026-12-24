import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { BioPage } from "#/features/bio/bio-page";

export const Route = createFileRoute("/dashboard/bio")({
	validateSearch: z.object({
		add: z.boolean().optional().catch(undefined),
	}),
	head: () => ({ meta: [{ title: "Bio page · Dashboard" }] }),
	component: () => <BioPage isAdding={Route.useSearch().add === true} />,
});
