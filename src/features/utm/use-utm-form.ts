import { revalidateLogic, useForm, useStore } from "@tanstack/react-form";
import { copyText } from "#/lib/clipboard";
import { getOrigin } from "#/lib/origin";
import {
	BIO_TARGET,
	type UtmErrors,
	type UtmTarget,
	type UtmValues,
	utmErrors,
	utmUrl,
} from "./utm-link";

export function useUtmForm({
	target,
	targets,
}: {
	target: string;
	targets: UtmTarget[];
}) {
	const isKnown = targets.some(({ value }) => value === target);
	const defaultValues: UtmValues = {
		target: isKnown ? target : BIO_TARGET,
		source: "",
		medium: "",
		campaign: "",
	};
	const linkFor = (values: UtmValues) =>
		utmUrl(
			getOrigin(),
			targets.find(({ value }) => value === values.target)?.path ?? "/",
			values,
		);

	const form = useForm({
		defaultValues,
		validationLogic: revalidateLogic(),
		validators: {
			onDynamic: ({ value }) => {
				const fields = utmErrors(value);
				return fields && { fields };
			},
		},
		onSubmit: ({ value }) => copyText(linkFor(value)),
	});
	const values = useStore(form.store, (state) => state.values);
	const errors = useStore(form.store, (state) =>
		Object.fromEntries(
			Object.entries(state.fieldMeta).map(([name, meta]) => [
				name,
				(meta?.errors as unknown[]).find((error) => typeof error === "string"),
			]),
		),
	) as UtmErrors;

	return { form, values, errors, url: linkFor(values) };
}
