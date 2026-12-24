import { useForm, useStore } from "@tanstack/react-form";
import { cropImage, type ImageCrop } from "@ui-sdk/react/image";
import { toast } from "@ui-sdk/react/toast";
import { useEffect, useState } from "react";
import { useDashboardMutation } from "#/features/dashboard/use-dashboard-mutation";
import { avatarProblem } from "#/features/files/file-rules";
import { avatarOutput } from "./avatar-crop";
import { removeAvatar, saveProfile, uploadAvatar } from "./bio.functions";
import { type Profile, type ProfileInput, profileSchema } from "./bio.schema";

export function useProfileForm(profile: Profile, onSaved: () => void) {
	const save = useDashboardMutation({
		run: (data: ProfileInput) => saveProfile({ data }),
		failure: "Couldn't save the profile",
		onSuccess: () => {
			toast.success("Profile saved");
			onSaved();
		},
	});
	const form = useForm({
		defaultValues: {
			name: profile.name,
			tagline: profile.tagline,
			bio: profile.bio,
		} satisfies ProfileInput as ProfileInput,
		validators: { onChange: profileSchema },
		onSubmit: ({ value }) => save.mutate(profileSchema.parse(value)),
	});
	return {
		form,
		values: useStore(form.store, (state) => state.values),
		isDirty: useStore(form.store, (state) => !state.isDefaultValue),
		isSaving: save.isPending,
	};
}

type AvatarChange = { file: File; crop: ImageCrop } | null;

export function useAvatar() {
	const [problem, setProblem] = useState<string | null>(null);
	const [source, setSource] = useState<{ file: File; url: string } | null>(
		null,
	);
	const [isCropping, setIsCropping] = useState(false);
	useEffect(() => {
		return () => {
			if (source) URL.revokeObjectURL(source.url);
		};
	}, [source]);

	const change = useDashboardMutation({
		run: async (next: AvatarChange) => {
			if (!next) return removeAvatar();
			const { file, crop } = next;
			const data = new FormData();
			data.set("file", await cropImage(file, crop, avatarOutput(file, crop)));
			return uploadAvatar({ data });
		},
		failure: "Couldn't change the picture",
		onSuccess: () => setIsCropping(false),
	});
	return {
		problem,
		isChanging: change.isPending,
		isCropping,
		sourceUrl: source?.url ?? null,
		pick: (file: File) => {
			const found = avatarProblem(file);
			setProblem(found);
			if (found) return;
			setSource({ file, url: URL.createObjectURL(file) });
			setIsCropping(true);
		},
		cancelCrop: () => {
			if (!change.isPending) setIsCropping(false);
		},
		saveCrop: (crop: ImageCrop) => {
			if (source) change.mutate({ file: source.file, crop });
		},
		remove: () => {
			setProblem(null);
			change.mutate(null);
		},
	};
}
