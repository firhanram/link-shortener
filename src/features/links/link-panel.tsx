import { Input } from "@ui-sdk/react/input";
import { useShortcut, useShortcutHint } from "@ui-sdk/react/shortcuts";
import { CircleCheck, FileText, Link2, Shuffle, X } from "lucide-react";
import { useRef } from "react";
import { Button, IconButton } from "#/components/ui/button";
import { FormField, inputClass, monoInputClass } from "#/components/ui/field";
import { OptionRow, Toggle } from "#/components/ui/option-row";
import { Picker } from "#/components/ui/picker";
import { Segmented } from "#/components/ui/segmented";
import { FileDrop } from "#/features/files/file-drop";
import { useLinkFile } from "#/features/files/use-link-file";
import { plural } from "#/lib/format";
import { getSiteHost } from "#/lib/origin";
import { type ExpiryChoice, expiryChoices } from "./expiry";
import type { Disposition, LinkItem } from "./links.schema";
import { useLinkForm } from "./use-link-form";

export function LinkPanel({
	link,
	slug,
	focusOnOpen,
	onClose,
}: {
	focusOnOpen: boolean;
	link: LinkItem | null;
	slug?: string;
	onClose: () => void;
}) {
	const formRef = useRef<HTMLFormElement>(null);
	const {
		form,
		values,
		errors,
		errorCount,
		slugStatus,
		isChecking,
		isSaving,
		suggestSlug,
	} = useLinkForm({
		link,
		slug,
		onSaved: () => {
			if (values.kind === "file") file.claim();
			else file.cancel();
			onClose();
		},
	});
	const file = useLinkFile((stored) => form.setFieldValue("file", stored));
	const submitHint = useShortcutHint("mod+enter");
	useShortcut("mod+enter", () => formRef.current?.requestSubmit());

	const close = () => {
		file.cancel();
		onClose();
	};

	return (
		<section
			aria-label={link ? `Edit /${link.slug}` : "New link"}
			className="flex min-h-0 flex-1 flex-col bg-panel"
		>
			<div className="flex h-10 shrink-0 items-center border-line border-b bg-raised">
				<span className="flex h-full items-center gap-2.5 border-line border-r bg-panel px-4 font-mono text-12 shadow-[inset_0_2px_var(--accent)]">
					<span
						aria-hidden="true"
						className="font-semibold text-10 text-syn-blue"
					>
						TS
					</span>
					{link ? `${link.slug}.ts` : "new_link.ts"}
				</span>
				<IconButton
					aria-label="Close panel"
					className="mr-2 ml-auto"
					onClick={close}
				>
					<X aria-hidden="true" size={14} />
				</IconButton>
			</div>

			<form
				className="flex min-h-0 flex-1 flex-col"
				noValidate
				onSubmit={(event) => {
					event.preventDefault();
					if (!file.uploading) void form.handleSubmit();
				}}
				ref={formRef}
			>
				<div className="flex flex-1 flex-col gap-5 overflow-y-auto p-6">
					<div>
						<h2 className="font-bold font-head text-[20px]">
							{link ? "Edit short link" : "Create short link"}
						</h2>
						<p className="mt-1.5 font-mono text-11 text-fg3">
							{link ? `$ vim ${link.slug}` : "$ shorten <url> --slug <name>"}
						</p>
					</div>
					<Segmented
						label="Destination type"
						onChange={(kind) => form.setFieldValue("kind", kind)}
						segments={[
							{
								value: "url",
								label: (
									<>
										<Link2 aria-hidden="true" size={12} /> URL
									</>
								),
							},
							{
								value: "file",
								label: (
									<>
										<FileText aria-hidden="true" size={12} /> File
									</>
								),
							},
						]}
						value={values.kind}
					/>

					{values.kind === "url" ? (
						<form.Field name="url">
							{(field) => (
								<FormField error={errors.url} label="destination_url">
									<Input
										autoCapitalize="none"
										autoFocus={focusOnOpen && !link}
										className={monoInputClass}
										inputMode="url"
										onBlur={field.handleBlur}
										onValueChange={(value) => field.handleChange(value)}
										placeholder="https://"
										spellCheck={false}
										value={field.state.value}
									/>
								</FormField>
							)}
						</form.Field>
					) : (
						<form.Field name="file">
							{(field) => (
								<div className="flex flex-col gap-2">
									<span className="font-mono text-11 text-fg2">file</span>
									<FileDrop
										controls={file}
										error={errors.file}
										file={field.state.value}
									/>
								</div>
							)}
						</form.Field>
					)}

					<form.Field name="slug">
						{(field) => (
							<div className="flex flex-col gap-2">
								<FormField
									error={errors.slug}
									label="slug"
									note={
										isChecking ? (
											"checking…"
										) : slugStatus?.available ? (
											<span className="flex items-center gap-1.5 text-ok">
												<CircleCheck aria-hidden="true" size={12} />
												{field.state.value === link?.slug
													? "current slug"
													: "available"}
											</span>
										) : (
											"lowercase letters, numbers and hyphens"
										)
									}
								>
									<div className="flex h-[38px] items-center rounded border border-line bg-bg pr-1 focus-within:border-accent has-aria-invalid:border-err">
										<span className="shrink-0 pl-3 font-mono text-12 text-fg3">
											{getSiteHost()}/
										</span>
										<Input
											autoCapitalize="none"
											className="h-full min-w-0 flex-1 bg-transparent font-mono text-12 text-accent outline-none"
											onBlur={field.handleBlur}
											onValueChange={(value) =>
												field.handleChange(
													value.toLowerCase().replace(/\s/g, "-"),
												)
											}
											spellCheck={false}
											value={field.state.value}
										/>
										<IconButton
											aria-label="Suggest a slug"
											onClick={suggestSlug}
										>
											<Shuffle aria-hidden="true" size={13} />
										</IconButton>
									</div>
								</FormField>
								{slugStatus &&
									!slugStatus.available &&
									slugStatus.suggestions.length > 0 && (
										<div className="flex flex-wrap items-center gap-2 font-mono text-11 text-fg3">
											try
											{slugStatus.suggestions.map((suggestion) => (
												<button
													className="rounded border border-line bg-raised px-2 py-1 text-accent hover:border-accent"
													key={suggestion}
													onClick={() => field.handleChange(suggestion)}
													type="button"
												>
													{suggestion}
												</button>
											))}
										</div>
									)}
							</div>
						)}
					</form.Field>

					<form.Field name="title">
						{(field) => (
							<FormField
								aside={<span className="text-fg3">optional</span>}
								error={errors.title}
								label="title"
							>
								<Input
									className={inputClass}
									onBlur={field.handleBlur}
									onValueChange={(value) => field.handleChange(value)}
									placeholder={values.slug || "Shown on the bio page"}
									value={field.state.value}
								/>
							</FormField>
						)}
					</form.Field>

					<div className="rounded border border-line">
						<OptionRow hint="show on the public page" title="Add to bio page">
							<form.Field name="inBio">
								{(field) => (
									<Toggle
										checked={field.state.value}
										label="Add to bio"
										onChange={field.handleChange}
									/>
								)}
							</form.Field>
						</OptionRow>
						<form.Field name="expiry">
							{(field) => (
								<>
									<OptionRow hint="then the link shows a 404" title="Expires">
										<Picker
											choices={expiryChoices(link?.expiresAt ?? null)}
											label="Expires"
											onChange={(choice) =>
												field.handleChange({
													...field.state.value,
													choice: choice as ExpiryChoice,
												})
											}
											value={field.state.value.choice}
										/>
									</OptionRow>
									{field.state.value.choice === "date" && (
										<div className="border-line border-b px-3 py-2.5 last:border-b-0">
											<FormField error={errors.expiry} label="last day">
												<Input
													className={monoInputClass}
													onValueChange={(date) =>
														field.handleChange({ choice: "date", date })
													}
													type="date"
													value={field.state.value.date}
												/>
											</FormField>
										</div>
									)}
								</>
							)}
						</form.Field>
						{values.kind === "file" && (
							<OptionRow hint="how the browser opens it" title="When clicked">
								<form.Field name="disposition">
									{(field) => (
										<Segmented<Disposition>
											label="When clicked"
											look="compact"
											onChange={field.handleChange}
											segments={[
												{ value: "view", label: "view" },
												{ value: "download", label: "download" },
											]}
											value={field.state.value}
										/>
									)}
								</form.Field>
							</OptionRow>
						)}
					</div>
				</div>

				<div className="flex shrink-0 gap-2.5 border-line border-t bg-bg px-6 py-4">
					<Button onClick={close} variant="quiet">
						Cancel
					</Button>
					<Button
						className="flex-1"
						disabled={file.uploading !== null || isSaving}
						type="submit"
						variant="solid"
					>
						{errorCount > 0 ? (
							`Fix ${plural(errorCount, "error")}`
						) : isSaving ? (
							"Saving…"
						) : (
							<>
								{link ? "Save link" : "Create link"}
								<span
									aria-hidden="true"
									className="font-mono text-11 opacity-60"
								>
									{submitHint.text}
								</span>
							</>
						)}
					</Button>
				</div>
			</form>
		</section>
	);
}
