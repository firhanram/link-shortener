import { env } from "cloudflare:workers";
import { createFileRoute } from "@tanstack/react-router";
import { servePublicFile } from "#/features/files/files.server";

export const Route = createFileRoute("/files/$")({
	server: {
		handlers: {
			GET: ({ params }) => servePublicFile(env.FILES, params._splat ?? ""),
		},
	},
});
