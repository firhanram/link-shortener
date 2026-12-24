import { formatBytes } from "#/lib/format";

export const LINK_FILE_TYPES = [
	"application/pdf",
	"image/png",
	"image/jpeg",
	"image/webp",
] as const;
export const AVATAR_TYPES = ["image/png", "image/jpeg"] as const;

export const LINK_FILE_MAX_BYTES = 25 * 1024 * 1024;
export const AVATAR_MAX_BYTES = 2 * 1024 * 1024;

export type FileProblem = { title: string; detail: string };

export function linkFileProblem(file: File): FileProblem | null {
	const allowed = (LINK_FILE_TYPES as readonly string[]).includes(file.type);
	const kind = file.type.split("/")[0];
	if (!allowed) {
		const label =
			kind === "video" || kind === "audio" ? kind : "this file type";
		return {
			title: `${label} not supported · PDF or image, max 25 MB`,
			detail: `${file.name} is ${formatBytes(file.size)}${kind === "video" ? " and a video" : ""}. Files must be PDF, PNG, JPG or WEBP, max 25 MB.`,
		};
	}
	if (file.size > LINK_FILE_MAX_BYTES) {
		return {
			title: "file too large · PDF or image, max 25 MB",
			detail: `${file.name} is ${formatBytes(file.size)}. Files must be PDF, PNG, JPG or WEBP, max 25 MB.`,
		};
	}
	if (file.size === 0) {
		return { title: "file is empty", detail: `${file.name} has no content.` };
	}
	return null;
}

export function avatarProblem(file: File): string | null {
	if (!(AVATAR_TYPES as readonly string[]).includes(file.type)) {
		return "Use a PNG or JPG image.";
	}
	return file.size > AVATAR_MAX_BYTES
		? "The image must be 2 MB or less."
		: null;
}

export function fileExtension(name: string): string {
	return name.includes(".") ? (name.split(".").at(-1) ?? "").toUpperCase() : "";
}

export function fileFrom(data: FormData): File {
	const file = data instanceof FormData ? data.get("file") : null;
	if (!(file instanceof File)) throw new Error("Choose a file to upload.");
	return file;
}
