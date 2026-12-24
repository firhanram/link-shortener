import { keepPreviousData, queryOptions } from "@tanstack/react-query";
import { fetchLinks, fetchSlugStatus } from "./links.functions";

export const linksQuery = () =>
	queryOptions({
		queryKey: ["dashboard", "links"],
		queryFn: () => fetchLinks(),
	});

export const slugStatusQuery = (input: {
	slug: string;
	url: string | null;
	exceptId: string | null;
}) =>
	queryOptions({
		queryKey: ["dashboard", "slug", input],
		queryFn: () => fetchSlugStatus({ data: input }),
		placeholderData: keepPreviousData,
	});
