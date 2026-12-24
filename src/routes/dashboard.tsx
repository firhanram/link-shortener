import { createFileRoute, Outlet } from "@tanstack/react-router";
import { bioQuery } from "#/features/bio/bio.queries";
import { DashboardShell } from "#/features/dashboard/dashboard-shell";
import { linksQuery } from "#/features/links/links.queries";

export const Route = createFileRoute("/dashboard")({
	loader: ({ context: { queryClient } }) =>
		Promise.all([
			queryClient.query({ ...linksQuery(), staleTime: "static" }),
			queryClient.query({ ...bioQuery(), staleTime: "static" }),
		]),
	head: () => ({
		meta: [{ title: "Dashboard" }, { name: "robots", content: "noindex" }],
	}),
	component: () => (
		<DashboardShell>
			<Outlet />
		</DashboardShell>
	),
});
