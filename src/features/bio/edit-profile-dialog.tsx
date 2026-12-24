import { FileInput, FileInputTrigger } from "@ui-sdk/react/file-input";
import { Input } from "@ui-sdk/react/input";
import { useShortcut, useShortcutHint } from "@ui-sdk/react/shortcuts";
import { Textarea } from "@ui-sdk/react/textarea";
import { useRef } from "react";
import { Button, buttonClass } from "#/components/ui/button";
import { FormField, inputClass } from "#/components/ui/field";
import { Modal, ModalFooter } from "#/components/ui/modal";
import { cn } from "#/lib/cn";
import { Avatar } from "./avatar";
import { AvatarCropDialog } from "./avatar-crop-dialog";
import { BIO_MAX_LENGTH, type Profile } from "./bio.schema";
import { useAvatar, useProfileForm } from "./use-profile-form";

export function EditProfileDialog({
	open,
	onClose,
	profile,
}: {
	open: boolean;
	onClose: () => void;
	profile: Profile;
}) {
	return (
		<Modal
			className="w-[560px]"
			description="shown at the top of your bio page"
			onClose={onClose}
			open={open}
			title="Edit profile"
		>
			<EditProfileForm onClose={onClose} profile={profile} />
		</Modal>
	);
}

type FieldError = { message?: string } | undefined;
const firstError = (errors: FieldError[]) => errors[0]?.message;

function EditProfileForm({
	profile,
	onClose,
}: {
	profile: Profile;
	onClose: () => void;
}) {
	const formRef = useRef<HTMLFormElement>(null);
	const { form, values, isDirty, isSaving } = useProfileForm(profile, onClose);
	const avatar = useAvatar();
	const hint = useShortcutHint("mod+s");
	useShortcut("mod+s", () => formRef.current?.requestSubmit(), {
		layer: formRef,
	});

	return (
		<>
			<form
				className="flex min-h-0 flex-1 flex-col"
				noValidate
				onSubmit={(event) => {
					event.preventDefault();
					void form.handleSubmit();
				}}
				ref={formRef}
			>
				<div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto p-5">
					<AvatarField avatar={avatar} profile={profile} />
					<div className="grid gap-4 sm:grid-cols-2">
						<form.Field name="name">
							{(field) => (
								<FormField
									error={firstError(field.state.meta.errors)}
									label="name"
								>
									<Input
										className={inputClass}
										onBlur={field.handleBlur}
										onValueChange={(value) => field.handleChange(value)}
										value={field.state.value}
									/>
								</FormField>
							)}
						</form.Field>
						<form.Field name="tagline">
							{(field) => (
								<FormField
									aside={<span className="text-fg3">optional</span>}
									error={firstError(field.state.meta.errors)}
									label="tagline"
								>
									<Input
										className={inputClass}
										onBlur={field.handleBlur}
										onValueChange={(value) => field.handleChange(value)}
										value={field.state.value}
									/>
								</FormField>
							)}
						</form.Field>
					</div>
					<form.Field name="bio">
						{(field) => (
							<FormField
								aside={
									<span
										className={
											values.bio.trim().length > BIO_MAX_LENGTH
												? "text-err"
												: "text-fg3"
										}
									>
										{values.bio.trim().length}/{BIO_MAX_LENGTH}
									</span>
								}
								error={firstError(field.state.meta.errors)}
								label="bio"
							>
								<Textarea
									className={cn(
										inputClass,
										"h-24 resize-none py-2.5 leading-normal",
									)}
									onBlur={field.handleBlur}
									onValueChange={(value) => field.handleChange(value)}
									value={field.state.value}
								/>
							</FormField>
						)}
					</form.Field>
				</div>
				<ModalFooter hint={isDirty ? "unsaved changes" : "no changes"}>
					<Button onClick={onClose} variant="quiet">
						Cancel
					</Button>
					<Button disabled={!isDirty || isSaving} type="submit" variant="solid">
						{isSaving ? "Saving…" : "Save changes"}
						<span aria-hidden="true" className="font-mono text-11 opacity-60">
							{hint.text}
						</span>
					</Button>
				</ModalFooter>
			</form>
			<AvatarCropDialog avatar={avatar} />
		</>
	);
}

function AvatarField({
	profile,
	avatar,
}: {
	profile: Profile;
	avatar: ReturnType<typeof useAvatar>;
}) {
	return (
		<div className="flex items-center gap-4">
			<Avatar
				className="size-16 rounded-lg text-[28px]"
				name={profile.name}
				url={profile.avatarUrl}
			/>
			<div>
				<div className="flex gap-2">
					<FileInput
						disabled={avatar.isChanging}
						onValueChange={([file]) => {
							if (file) avatar.pick(file);
						}}
						value={[]}
					>
						<FileInputTrigger className={buttonClass({ size: "sm" })}>
							{avatar.isChanging ? "Saving…" : "Upload new"}
						</FileInputTrigger>
					</FileInput>
					{profile.avatarUrl && (
						<Button
							disabled={avatar.isChanging}
							onClick={avatar.remove}
							size="sm"
							variant="quiet"
						>
							Remove
						</Button>
					)}
				</div>
				<p
					className={cn(
						"mt-2 font-mono text-11",
						avatar.problem ? "text-err" : "text-fg3",
					)}
					role={avatar.problem ? "alert" : undefined}
				>
					{avatar.problem ??
						"PNG or JPG · max 2 MB · crop it before it's published"}
				</p>
			</div>
		</div>
	);
}
