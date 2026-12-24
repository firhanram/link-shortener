import type { CropImageOptions, ImageCrop } from "@ui-sdk/react/image";

export const AVATAR_SIZE = 512;
export const AVATAR_MAX_ZOOM = 5;

// Keeps a small crop at its own size, since enlarging it only blurs it.
export function avatarOutput(
	source: Pick<File, "type">,
	crop: Pick<ImageCrop, "width">,
): CropImageOptions {
	const width = Math.max(1, Math.min(AVATAR_SIZE, Math.round(crop.width)));
	return source.type === "image/jpeg"
		? { type: "image/jpeg", quality: 0.9, width, height: width }
		: { type: "image/png", width, height: width };
}
