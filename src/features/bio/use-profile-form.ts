import { useForm, useStore } from "@tanstack/react-form";
import { toast } from "@ui-sdk/react/toast";
import { useState } from "react";
import { useDashboardMutation } from "#/features/dashboard/use-dashboard-mutation";
import { avatarProblem } from "#/features/files/file-rules";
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

export function useAvatar() {
	const [problem, setProblem] = useState<string | null>(null);
	const change = useDashboardMutation({
		run: (file: File | null) => {
			if (!file) return removeAvatar();
			const data = new FormData();
			data.set("file", file);
			return uploadAvatar({ data });
		},
		failure: "Couldn't change the picture",
	});
	return {
		problem,
		isChanging: change.isPending,
		upload: (file: File) => {
			const found = avatarProblem(file);
			setProblem(found);
			if (!found) change.mutate(file);
		},
		remove: () => {
			setProblem(null);
			change.mutate(null);
		},
	};
}
