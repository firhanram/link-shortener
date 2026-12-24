import { env, waitUntil } from "cloudflare:workers";
import { createFileRoute } from "@tanstack/react-router";
import { NotFoundPage } from "#/features/redirect/not-found-page";
import { openLink } from "#/features/redirect/open-link.server";
import { describeMissingLink } from "#/features/redirect/redirect.functions";

export const Route = createFileRoute("/$slug")({
	server: {
		handlers: {
			GET: async ({ request, params, next }) =>
				(await openLink(env, request, params.slug, waitUntil)) ?? next(),
		},
	},
	loader: () => describeMissingLink(),
	head: () => ({
		meta: [{ title: "404" }, { name: "robots", content: "noindex" }],
	}),
	component: MissingLink,
});

function MissingLink() {
	const { suggestions } = Route.useLoaderData();
	return (
		<NotFoundPage slug={Route.useParams().slug} suggestions={suggestions} />
	);
}
