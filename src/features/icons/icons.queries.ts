import { keepPreviousData, queryOptions } from "@tanstack/react-query";
import type { IconPickerKind } from "./icon";
import {
	fetchIcon,
	fetchIconGroups,
	fetchMatchingIcons,
} from "./icons.functions";

const FOREVER = Number.POSITIVE_INFINITY;

export const iconGroupsQuery = (kind: IconPickerKind) =>
	queryOptions({
		queryKey: ["icons", "groups", kind],
		queryFn: () => fetchIconGroups({ data: { kind } }),
		staleTime: FOREVER,
	});

export const iconSearchQuery = (query: string) =>
	queryOptions({
		queryKey: ["icons", "search", query],
		queryFn: () => fetchMatchingIcons({ data: { query } }),
		staleTime: FOREVER,
		placeholderData: keepPreviousData,
	});

export const iconQuery = (name: string) =>
	queryOptions({
		queryKey: ["icons", "one", name],
		queryFn: () => fetchIcon({ data: { name } }),
		staleTime: FOREVER,
	});
