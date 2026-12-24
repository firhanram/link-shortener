import { revalidateLogic, useForm, useStore } from "@tanstack/react-form";
import { useQuery } from "@tanstack/react-query";
import { toast } from "@ui-sdk/react/toast";
import { useDashboardMutation } from "#/features/dashboard/use-dashboard-mutation";
import { getSiteHost } from "#/lib/origin";
import { randomSlug, slugError, slugFromUrl } from "#/lib/slug";
import { parseWebUrl } from "#/lib/url";
import { useDebounced } from "#/lib/use-debounced";
import {
	type LinkFormErrors,
	linkFormErrors,
	linkFormValues,
	toSaveLinkInput,
} from "./link-form";
import { saveExistingLink, saveNewLink } from "./links.functions";
import { slugStatusQuery } from "./links.queries";
import type { LinkItem, SaveLinkInput } from "./links.schema";

export function useLinkForm({
	link,
	slug,
	onSaved,
}: {
	link: LinkItem | null;
	slug?: string;
	onSaved: () => void;
}) {
	const save = useDashboardMutation({
		run: (input: SaveLinkInput) =>
			link
				? saveExistingLink({ data: { id: link.id, link: input } })
				: saveNewLink({ data: input }),
		failure: "Couldn't save the link",
	});

	const form = useForm({
		defaultValues: linkFormValues(link, slug),
		validationLogic: revalidateLogic(),
		validators: {
			onDynamic: ({ value }) => {
				const fields = linkFormErrors(value, Date.now());
				return fields && { fields };
			},
		},
		onSubmit: async ({ value }) => {
			const result = await save
				.mutateAsync(toSaveLinkInput(value, link, Date.now()))
				.catch(() => null);
			if (!result) return;
			if (!result.ok) {
				toast.error("Couldn't save the link", { description: result.message });
				return;
			}
			toast.success(link ? "Link saved" : "Link created", {
				description: `${getSiteHost()}/${result.slug}`,
			});
			onSaved();
		},
	});

	const values = useStore(form.store, (state) => state.values);
	const fieldErrors = useStore(form.store, (state) =>
		Object.fromEntries(
			Object.entries(state.fieldMeta).map(([name, meta]) => [
				name,
				(meta?.errors as unknown[]).find((error) => typeof error === "string"),
			]),
		),
	) as LinkFormErrors;

	const parsedUrl = parseWebUrl(values.url);
	const url = values.kind === "url" && parsedUrl.ok ? parsedUrl.url : null;
	const debounced = useDebounced(
		JSON.stringify({
			slug: values.slug.trim(),
			url,
			exceptId: link?.id ?? null,
		}),
	);
	const slugCheck = JSON.parse(debounced) as Parameters<
		typeof slugStatusQuery
	>[0];
	const isSlugValid = slugError(values.slug) === null;
	const slugQuery = useQuery({
		...slugStatusQuery(slugCheck),
		enabled: isSlugValid && slugError(slugCheck.slug) === null,
	});
	const isSlugSettled =
		isSlugValid &&
		slugCheck.slug === values.slug.trim() &&
		!slugQuery.isPlaceholderData;
	const slugStatus = isSlugSettled ? slugQuery.data : undefined;
	const takenMessage =
		slugStatus && !slugStatus.available ? slugStatus.message : undefined;

	const errors: LinkFormErrors = {
		...fieldErrors,
		slug: fieldErrors.slug ?? takenMessage,
	};

	return {
		form,
		values,
		errors,
		errorCount: Object.values(errors).filter(Boolean).length,
		slugStatus,
		isChecking: isSlugValid && !isSlugSettled,
		isSaving: save.isPending,
		suggestSlug: () =>
			form.setFieldValue(
				"slug",
				url && !values.slug ? slugFromUrl(url) : randomSlug(),
			),
	};
}
