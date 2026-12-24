import { keepPreviousData, queryOptions } from "@tanstack/react-query";
import { fetchAnalytics, fetchClickLog } from "./analytics.functions";
import type { AnalyticsFilter } from "./analytics.schema";

export const CLICK_LOG_INTERVAL = 5000;

export const analyticsQuery = (filter: AnalyticsFilter) =>
	queryOptions({
		queryKey: ["dashboard", "analytics", filter],
		queryFn: () => fetchAnalytics({ data: filter }),
		placeholderData: keepPreviousData,
	});

export const clickLogQuery = (linkId: string | null) =>
	queryOptions({
		queryKey: ["dashboard", "click-log", linkId],
		queryFn: () => fetchClickLog({ data: { linkId } }),
		refetchInterval: CLICK_LOG_INTERVAL,
	});
