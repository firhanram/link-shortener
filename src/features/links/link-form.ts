import type { StoredFile } from "#/features/files/files.server";
import { slugError } from "#/lib/slug";
import { parseWebUrl } from "#/lib/url";
import {
	type Expiry,
	expiryProblem,
	initialExpiry,
	resolveExpiry,
} from "./expiry";
import {
	type Disposition,
	type LinkItem,
	type SaveLinkInput,
	titleSchema,
} from "./links.schema";

export type LinkFormValues = {
	kind: "url" | "file";
	url: string;
	file: Pick<StoredFile, "id" | "name" | "size" | "contentType"> | null;
	disposition: Disposition;
	slug: string;
	title: string;
	inBio: boolean;
	expiry: Expiry;
};

export type LinkFormErrors = Partial<
	Record<"url" | "file" | "slug" | "title" | "expiry", string>
>;

export function linkFormValues(
	link: LinkItem | null,
	slug = "",
): LinkFormValues {
	const file = link?.destination.kind === "file" ? link.destination : null;
	return {
		kind: link?.destination.kind ?? "url",
		url: link?.destination.kind === "url" ? link.destination.url : "",
		file: file && {
			id: file.fileId,
			name: file.name,
			size: file.size,
			contentType: file.contentType,
		},
		disposition: file?.disposition ?? "view",
		slug: link?.slug ?? slug,
		title: link?.title ?? "",
		inBio: link?.inBio ?? false,
		expiry: initialExpiry(link?.expiresAt ?? null),
	};
}

export function linkFormErrors(
	values: LinkFormValues,
	now: number,
): LinkFormErrors | undefined {
	const errors: LinkFormErrors = {};
	if (values.kind === "url") {
		const parsed = parseWebUrl(values.url);
		if (!parsed.ok) errors.url = parsed.error;
	} else if (!values.file) {
		errors.file = "choose a file";
	}
	const slug = slugError(values.slug);
	if (slug) errors.slug = slug;
	if (values.title.trim()) {
		const title = titleSchema.safeParse(values.title);
		if (!title.success) errors.title = title.error.issues[0]?.message;
	}
	const expiry = expiryProblem(values.expiry, now);
	if (expiry) errors.expiry = expiry;
	return Object.keys(errors).length > 0 ? errors : undefined;
}

export function toSaveLinkInput(
	values: LinkFormValues,
	link: LinkItem | null,
	now: number,
): SaveLinkInput {
	const slug = values.slug.trim();
	const parsed = parseWebUrl(values.url);
	return {
		slug,
		title: values.title.trim() || slug,
		destination:
			values.kind === "file" && values.file
				? {
						kind: "file",
						fileId: values.file.id,
						disposition: values.disposition,
					}
				: { kind: "url", url: parsed.ok ? parsed.url : values.url },
		expiresAt: resolveExpiry(values.expiry, link?.expiresAt ?? null, now),
		inBio: values.inBio,
	};
}
