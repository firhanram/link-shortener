import type { ImageCrop } from "@ui-sdk/react/image";
import {
	ImageCropper,
	ImageCropperGrid,
	ImageCropperImage,
	ImageCropperSelection,
	ImageCropperViewport,
	ImageCropperZoom,
} from "@ui-sdk/react/image-cropper";
import { ZoomIn, ZoomOut } from "lucide-react";
import { useState } from "react";
import { Button } from "#/components/ui/button";
import { Modal, ModalFooter } from "#/components/ui/modal";
import { formatPercent } from "#/lib/format";
import { AVATAR_MAX_ZOOM } from "./avatar-crop";
import type { useAvatar } from "./use-profile-form";

export function AvatarCropDialog({
	avatar,
}: {
	avatar: ReturnType<typeof useAvatar>;
}) {
	return (
		<Modal
			description="drag to move · scroll or pinch to zoom"
			onClose={avatar.cancelCrop}
			open={avatar.isCropping}
			title="Crop picture"
		>
			{avatar.sourceUrl && (
				<AvatarCropper
					isSaving={avatar.isChanging}
					key={avatar.sourceUrl}
					onCancel={avatar.cancelCrop}
					onSave={avatar.saveCrop}
					src={avatar.sourceUrl}
				/>
			)}
		</Modal>
	);
}

function AvatarCropper({
	src,
	isSaving,
	onCancel,
	onSave,
}: {
	src: string;
	isSaving: boolean;
	onCancel: () => void;
	onSave: (crop: ImageCrop) => void;
}) {
	const [crop, setCrop] = useState<ImageCrop | null>(null);
	return (
		<>
			<ImageCropper
				aria-label="Bio page picture"
				aspectRatio={1}
				className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-5"
				disabled={isSaving}
				maxZoom={AVATAR_MAX_ZOOM}
				mode="frame"
				onCropChange={setCrop}
				src={src}
			>
				{({ error, zoom }) => (
					<>
						<ImageCropperViewport className="group h-[320px] max-h-[50dvh] min-h-40 w-full cursor-grab touch-none rounded-md border border-line bg-bg p-5 data-dragging:cursor-grabbing">
							<ImageCropperImage
								alt="The picture you chose"
								className="max-w-none select-none"
							/>
							<ImageCropperSelection className="rounded-lg shadow-[0_0_0_9999px_var(--backdrop)] outline-2 outline-accent data-loading:hidden focus-visible:outline-4">
								<ImageCropperGrid className="size-full opacity-0 transition-opacity [background:linear-gradient(to_right,transparent_33.2%,#fff8_33.2%_33.5%,transparent_33.5%_66.5%,#fff8_66.5%_66.8%,transparent_66.8%),linear-gradient(transparent_33.2%,#fff8_33.2%_33.5%,transparent_33.5%_66.5%,#fff8_66.5%_66.8%,transparent_66.8%)] data-dragging:opacity-100" />
							</ImageCropperSelection>
						</ImageCropperViewport>
						{error ? (
							<p className="font-mono text-11 text-err" role="alert">
								This picture can't be opened. Choose another one.
							</p>
						) : (
							<div className="flex items-center gap-3 text-fg2">
								<ZoomOut aria-hidden="true" size={14} />
								<ImageCropperZoom className="h-5 min-w-0 flex-1 cursor-pointer accent-accent" />
								<ZoomIn aria-hidden="true" size={14} />
								<span
									aria-hidden="true"
									className="w-10 text-right font-mono text-11"
								>
									{formatPercent(zoom, 0)}
								</span>
							</div>
						)}
					</>
				)}
			</ImageCropper>
			<ModalFooter hint="published right away">
				<Button disabled={isSaving} onClick={onCancel} variant="quiet">
					Cancel
				</Button>
				<Button
					disabled={!crop || isSaving}
					onClick={() => crop && onSave(crop)}
					variant="solid"
				>
					{isSaving ? "Saving…" : "Save picture"}
				</Button>
			</ModalFooter>
		</>
	);
}
