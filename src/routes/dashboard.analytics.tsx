import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import {
	analyticsQuery,
	clickLogQuery,
} from "#/features/analytics/analytics.queries";
import {
	type AnalyticsFilter,
	rangeSchema,
} from "#/features/analytics/analytics.schema";
import { AnalyticsPage } from "#/features/analytics/analytics-page";

type Search = { range?: AnalyticsFilter["range"]; link?: string };

const toFilter = ({ range, link }: Search): AnalyticsFilter => ({
	range: range ?? "7d",
	linkId: link ?? null,
});

export const Route = createFileRoute("/dashboard/analytics")({
	validateSearch: z.object({
		range: rangeSchema.optional().catch(undefined),
		link: z.uuid().optional().catch(undefined),
	}),
	loaderDeps: ({ search }) => toFilter(search),
	loader: ({ context: { queryClient }, deps }) =>
		Promise.all([
			queryClient.query(analyticsQuery(deps)),
			queryClient.query(clickLogQuery(deps.linkId)),
		]),
	head: () => ({ meta: [{ title: "Analytics · Dashboard" }] }),
	component: () => <AnalyticsPage filter={toFilter(Route.useSearch())} />,
});
