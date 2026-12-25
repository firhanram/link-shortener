import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { LinksPage } from "#/features/links/links-page";

export const Route = createFileRoute("/dashboard/")({
	validateSearch: z.object({
		panel: z.enum(["new", "closed"]).optional().catch(undefined),
		edit: z.uuid().optional().catch(undefined),
		utm: z
			.union([z.literal("bio"), z.uuid()])
			.optional()
			.catch(undefined),
		slug: z.string().max(64).optional().catch(undefined),
	}),
	head: () => ({ meta: [{ title: "Links · Dashboard" }] }),
	component: () => <LinksPage search={Route.useSearch()} />,
});
