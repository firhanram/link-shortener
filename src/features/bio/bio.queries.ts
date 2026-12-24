import { queryOptions } from "@tanstack/react-query";
import { fetchBio, inspectUrl } from "./bio.functions";

export const bioQuery = () =>
	queryOptions({
		queryKey: ["dashboard", "bio"],
		queryFn: () => fetchBio(),
	});

export const pageInspectionQuery = (url: string) =>
	queryOptions({
		queryKey: ["inspect", url],
		queryFn: () => inspectUrl({ data: { url } }),
		staleTime: 60_000,
		retry: false,
	});
