import { Input } from "@ui-sdk/react/input";
import { Copy } from "lucide-react";
import { useState } from "react";
import { Button } from "#/components/ui/button";
import { FormField, monoInputClass } from "#/components/ui/field";
import { Modal, ModalFooter } from "#/components/ui/modal";
import { Picker } from "#/components/ui/picker";
import { SuggestInput } from "#/components/ui/suggest-input";
import type { LinkItem } from "#/features/links/links.schema";
import { useUtmForm } from "./use-utm-form";
import { SOURCE_GROUPS, utmTargets } from "./utm-link";

export function UtmDialog({
	target,
	links,
	onClose,
}: {
	target: string | null;
	links: LinkItem[];
	onClose: () => void;
}) {
	return (
		<Modal
			description="tag a link, then see its clicks in Analytics"
			initialFocus="[aria-label=Link]"
			onClose={onClose}
			open={target !== null}
			title="UTM link"
		>
			{target !== null && (
				<UtmForm key={target} links={links} onClose={onClose} target={target} />
			)}
		</Modal>
	);
}

const optional = <span className="text-fg3">optional</span>;

function UtmForm({
	target,
	links,
	onClose,
}: {
	target: string;
	links: LinkItem[];
	onClose: () => void;
}) {
	const [targets] = useState(() => utmTargets(links, Date.now()));
	const { form, errors, url } = useUtmForm({ target, targets });

	return (
		<form
			className="flex min-h-0 flex-1 flex-col"
			noValidate
			onSubmit={(event) => {
				event.preventDefault();
				void form.handleSubmit();
			}}
		>
			<div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto p-5">
				<form.Field name="target">
					{(field) => (
						<div className="flex flex-col gap-2">
							<span className="font-mono text-11 text-fg2">link</span>
							<Picker
								choices={targets}
								className="h-[38px] w-full bg-bg"
								label="Link"
								onChange={field.handleChange}
								value={field.state.value}
							/>
						</div>
					)}
				</form.Field>
				<form.Field name="source">
					{(field) => (
						<FormField
							error={errors.source}
							label="utm_source"
							note="pick one or type your own"
						>
							<SuggestInput
								groups={SOURCE_GROUPS}
								onBlur={field.handleBlur}
								onChange={field.handleChange}
								placeholder="where you share it"
								triggerLabel="Show all sources"
								value={field.state.value}
							/>
						</FormField>
					)}
				</form.Field>
				<div className="grid gap-4 sm:grid-cols-2">
					<form.Field name="medium">
						{(field) => (
							<FormField
								aside={optional}
								error={errors.medium}
								label="utm_medium"
							>
								<Input
									autoCapitalize="none"
									className={monoInputClass}
									onBlur={field.handleBlur}
									onValueChange={(value) => field.handleChange(value)}
									placeholder="social, email, qr"
									spellCheck={false}
									value={field.state.value}
								/>
							</FormField>
						)}
					</form.Field>
					<form.Field name="campaign">
						{(field) => (
							<FormField
								aside={optional}
								error={errors.campaign}
								label="utm_campaign"
							>
								<Input
									autoCapitalize="none"
									className={monoInputClass}
									onBlur={field.handleBlur}
									onValueChange={(value) => field.handleChange(value)}
									placeholder="job-search"
									spellCheck={false}
									value={field.state.value}
								/>
							</FormField>
						)}
					</form.Field>
				</div>
				<div className="flex flex-col gap-2">
					<span className="font-mono text-11 text-fg2">your link</span>
					<output className="break-all rounded border border-line bg-bg p-3 font-mono text-12 text-accent leading-relaxed">
						{url}
					</output>
					<p className="font-mono text-11 text-fg3">
						The tags stay here. They aren't passed on to the destination.
					</p>
				</div>
			</div>
			<ModalFooter hint="⏎ copy">
				<Button onClick={onClose} variant="quiet">
					Close
				</Button>
				<Button type="submit" variant="solid">
					<Copy aria-hidden="true" size={13} />
					Copy link
				</Button>
			</ModalFooter>
		</form>
	);
}
