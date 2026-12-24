import { useQuery } from "@tanstack/react-query";
import { toast } from "@ui-sdk/react/toast";
import { useState } from "react";
import { useDashboardMutation } from "#/features/dashboard/use-dashboard-mutation";
import { slugStatusQuery } from "#/features/links/links.queries";
import type { LinkItem } from "#/features/links/links.schema";
import { guessFileIcon, guessIcon } from "#/lib/icon-guess";
import { slugError, slugFromUrl } from "#/lib/slug";
import { hostOf, parseWebUrl } from "#/lib/url";
import { useDebounced } from "#/lib/use-debounced";
import { saveNewBioLink } from "./bio.functions";
import { pageInspectionQuery } from "./bio.queries";
import { type AddBioLinkInput, addBioLinkSchema } from "./bio.schema";

export type AddSource = "short-link" | "url";

function linkIcon({ destination }: LinkItem): string {
	return destination.kind === "url"
		? guessIcon(destination.url)
		: guessFileIcon(destination.contentType);
}

export function useAddBioLink({
	links,
	onAdded,
}: {
	links: LinkItem[];
	onAdded: () => void;
}) {
	const [source, setSource] = useState<AddSource>("short-link");
	const [linkId, setLinkId] = useState<string | null>(null);
	const [address, setAddress] = useState("");
	const [withSlug, setWithSlug] = useState(false);
	const [customSlug, setSlug] = useState<string | null>(null);
	const [customLabel, setLabel] = useState<string | null>(null);
	const [customIcon, setIcon] = useState<string | null | undefined>(undefined);
	const [serverError, setServerError] = useState<string | null>(null);

	const parsed = parseWebUrl(address);
	const url = parsed.ok ? parsed.url : null;
	const settledUrl = useDebounced(url, 500);
	const inspection = useQuery({
		...pageInspectionQuery(settledUrl ?? ""),
		enabled: source === "url" && settledUrl !== null,
	});
	const page = settledUrl === url ? inspection.data : undefined;

	const slug = customSlug ?? (url ? slugFromUrl(url) : "");
	const settledSlug = useDebounced(slug);
	const slugQuery = useQuery({
		...slugStatusQuery({ slug: settledSlug, url, exceptId: null }),
		enabled: source === "url" && withSlug && slugError(settledSlug) === null,
	});
	const slugProblem = !withSlug
		? null
		: (slugError(slug) ??
			(slugQuery.data?.available === false && settledSlug === slug
				? slugQuery.data.message
				: null));

	const link = links.find((candidate) => candidate.id === linkId) ?? null;
	const label =
		customLabel ??
		(source === "short-link"
			? (link?.title ?? "")
			: (page?.title ?? (url ? hostOf(url) : "")));
	const icon =
		customIcon !== undefined
			? customIcon
			: source === "short-link"
				? link && linkIcon(link)
				: url && guessIcon(url);

	const add = useDashboardMutation({
		run: (input: AddBioLinkInput) => saveNewBioLink({ data: input }),
		failure: "Couldn't add the bio link",
		onSuccess: (result) => {
			if (!result.ok) return setServerError(result.message);
			toast.success("Added to your bio page");
			onAdded();
		},
	});

	const candidate =
		source === "short-link"
			? { from: source, linkId, label, icon }
			: {
					from: source,
					url: address,
					label,
					icon,
					slug: withSlug ? slug : null,
				};
	const checked = addBioLinkSchema.safeParse(candidate);

	const resetDetails = () => {
		setLabel(null);
		setIcon(undefined);
		setServerError(null);
	};

	return {
		source,
		changeSource: (next: AddSource) => {
			setSource(next);
			resetDetails();
		},
		link,
		selectLink: (id: string | null) => {
			setLinkId(id);
			resetDetails();
		},
		address,
		changeAddress: (next: string) => {
			setAddress(next);
			setServerError(null);
		},
		addressError: address.trim() && !parsed.ok ? parsed.error : null,
		url,
		page,
		isInspecting:
			source === "url" &&
			url !== null &&
			(settledUrl !== url || inspection.isFetching),
		inspectAgain: () => void inspection.refetch(),
		withSlug,
		setWithSlug,
		slug,
		setSlug,
		slugProblem,
		label,
		setLabel,
		icon,
		setIcon,
		error: serverError,
		canAdd: checked.success && slugProblem === null && !add.isPending,
		isAdding: add.isPending,
		submit: () => {
			if (checked.success && slugProblem === null && !add.isPending) {
				setServerError(null);
				add.mutate(checked.data);
			}
		},
	};
}
