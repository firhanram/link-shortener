import { Input } from "@ui-sdk/react/input";
import {
	Popover,
	PopoverContent,
	PopoverTitle,
	PopoverTrigger,
} from "@ui-sdk/react/popover";
import { Radio, RadioGroup } from "@ui-sdk/react/radio";
import { Plus } from "lucide-react";
import { type ReactNode, useState } from "react";
import { Button } from "#/components/ui/button";
import { FormField, inputClass } from "#/components/ui/field";
import { IconPicture } from "#/components/ui/icon-glyph";
import { IconGrid, useIconImage } from "#/features/icons/icon-picker";
import { cn } from "#/lib/cn";
import { badgeText } from "./badge-chip";
import {
	BADGE_COLORS,
	type Badge,
	type BadgeColor,
	type BadgeInput,
	badgeSchema,
	type Social,
	type SocialInput,
} from "./bio.schema";
import { resolveSocial } from "./social";

const chipClass =
	"inline-flex h-[26px] items-center gap-1.5 rounded border border-line bg-raised px-2 font-mono text-11 text-fg2 hover:border-accent hover:text-fg data-open:border-accent";
const addClass =
	"inline-flex h-[26px] items-center gap-1.5 rounded border border-line border-dashed px-2 font-mono text-11 text-fg3 hover:border-accent hover:text-fg data-open:border-accent";

function ChipPopover({
	title,
	trigger,
	triggerLabel,
	triggerClass,
	children,
}: {
	title: string;
	trigger: ReactNode;
	triggerLabel?: string;
	triggerClass: string;
	children: (close: () => void) => ReactNode;
}) {
	const [open, setOpen] = useState(false);
	return (
		<Popover onOpenChange={(next) => setOpen(next)} open={open}>
			<PopoverTrigger aria-label={triggerLabel} className={triggerClass}>
				{trigger}
			</PopoverTrigger>
			<PopoverContent
				align="start"
				className="pop-surface w-[320px] max-w-[calc(100vw-24px)] text-fg"
				sideOffset={6}
			>
				<PopoverTitle className="px-3 pt-3 font-medium text-13">
					{title}
				</PopoverTitle>
				{children(() => setOpen(false))}
			</PopoverContent>
		</Popover>
	);
}

function ChipFooter({
	onRemove,
	isSaving,
}: {
	onRemove?: () => void;
	isSaving: boolean;
}) {
	return (
		<div className="flex justify-between border-line border-t bg-bg p-2.5">
			{onRemove && (
				<Button onClick={onRemove} size="sm" variant="text">
					Remove
				</Button>
			)}
			<Button
				className="ml-auto"
				disabled={isSaving}
				size="sm"
				type="submit"
				variant="solid"
			>
				{isSaving ? "Saving…" : "Save"}
			</Button>
		</div>
	);
}

function useChipSave(save: () => Promise<unknown>, close: () => void) {
	const [isSaving, setSaving] = useState(false);
	return {
		isSaving,
		submit: async () => {
			setSaving(true);
			try {
				await save();
				close();
			} catch {
				setSaving(false);
			}
		},
	};
}

export function BadgeEditor({
	badge,
	onSave,
	onRemove,
}: {
	badge?: Badge;
	onSave: (badge: BadgeInput) => Promise<unknown>;
	onRemove?: () => void;
}) {
	return (
		<ChipPopover
			title={badge ? "Edit badge" : "Add badge"}
			trigger={
				badge ? (
					<>
						<IconPicture
							className={badgeText[badge.color]}
							image={badge.image}
							size={11}
						/>
						{badge.label}
					</>
				) : (
					<>
						<Plus aria-hidden="true" size={11} /> add badge
					</>
				)
			}
			triggerClass={badge ? chipClass : addClass}
			triggerLabel={badge && `Edit badge ${badge.label}`}
		>
			{(close) => (
				<BadgeForm
					badge={badge}
					onClose={close}
					onRemove={onRemove}
					onSave={onSave}
				/>
			)}
		</ChipPopover>
	);
}

function BadgeForm({
	badge,
	onSave,
	onRemove,
	onClose,
}: {
	badge?: Badge;
	onSave: (badge: BadgeInput) => Promise<unknown>;
	onRemove?: () => void;
	onClose: () => void;
}) {
	const [draft, setDraft] = useState<BadgeInput>(() => ({
		id: badge?.id ?? crypto.randomUUID(),
		label: badge?.label ?? "",
		icon: badge ? badge.icon : "circle",
		color: badge?.color ?? "green",
	}));
	const [error, setError] = useState<string>();
	const { isSaving, submit } = useChipSave(() => onSave(draft), onClose);

	return (
		<form
			onSubmit={(event) => {
				event.preventDefault();
				const checked = badgeSchema.safeParse(draft);
				setError(checked.error?.issues[0]?.message);
				if (checked.success) void submit();
			}}
		>
			<div className="flex flex-col gap-3 p-3">
				<FormField error={error} label="text">
					<Input
						className={inputClass}
						maxLength={40}
						onValueChange={(label) => setDraft({ ...draft, label })}
						placeholder="open to talks"
						value={draft.label}
					/>
				</FormField>
				<div className="flex items-center justify-between font-mono text-11 text-fg2">
					color
					<RadioGroup
						aria-label="Color"
						className="flex gap-2"
						onValueChange={(color) =>
							setDraft({ ...draft, color: color as BadgeColor })
						}
						value={draft.color}
					>
						{BADGE_COLORS.map((color) => (
							<Radio
								aria-label={color}
								className={cn(
									"grid size-5 cursor-pointer place-items-center rounded-full border border-transparent data-checked:border-current",
									badgeText[color],
								)}
								key={color}
								value={color}
							>
								<span className="size-3 rounded-full bg-current" />
							</Radio>
						))}
					</RadioGroup>
				</div>
			</div>
			<div className="border-line border-t">
				<IconGrid
					kind="badge"
					onPick={(icon) => setDraft({ ...draft, icon })}
					value={draft.icon}
				/>
			</div>
			<ChipFooter isSaving={isSaving} onRemove={onRemove} />
		</form>
	);
}

export function SocialEditor({
	social,
	onSave,
	onRemove,
}: {
	social?: Social;
	onSave: (social: SocialInput) => Promise<unknown>;
	onRemove?: () => void;
}) {
	return (
		<ChipPopover
			title={social ? "Edit social" : "Add social"}
			trigger={
				social ? (
					<>
						<IconPicture image={social.image} size={11} />
						{social.label}
					</>
				) : (
					<>
						<Plus aria-hidden="true" size={11} /> add
					</>
				)
			}
			triggerClass={social ? chipClass : addClass}
			triggerLabel={social ? `Edit social ${social.label}` : "Add social"}
		>
			{(close) => (
				<SocialForm
					onClose={close}
					onRemove={onRemove}
					onSave={onSave}
					social={social}
				/>
			)}
		</ChipPopover>
	);
}

function SocialForm({
	social,
	onSave,
	onRemove,
	onClose,
}: {
	social?: Social;
	onSave: (social: SocialInput) => Promise<unknown>;
	onRemove?: () => void;
	onClose: () => void;
}) {
	const [draft, setDraft] = useState<SocialInput>(() => ({
		id: social?.id ?? crypto.randomUUID(),
		value: social?.value ?? "",
		icon: social?.icon ?? null,
	}));
	const [error, setError] = useState<string>();
	const { isSaving, submit } = useChipSave(() => onSave(draft), onClose);
	const resolved = resolveSocial(draft.value, draft.icon);
	const image = useIconImage(resolved.ok ? resolved.icon : draft.icon);

	return (
		<form
			onSubmit={(event) => {
				event.preventDefault();
				setError(resolved.ok ? undefined : resolved.error);
				if (resolved.ok) void submit();
			}}
		>
			<div className="p-3">
				<FormField
					error={error}
					label="URL, email or handle"
					note={
						resolved.ok ? (
							<span className="flex items-center gap-1.5 break-all">
								<IconPicture image={image} size={11} />
								{resolved.url}
							</span>
						) : undefined
					}
				>
					<Input
						autoCapitalize="none"
						className={inputClass}
						onValueChange={(value) => setDraft({ ...draft, value })}
						placeholder="github.com/you"
						spellCheck={false}
						value={draft.value}
					/>
				</FormField>
			</div>
			<div className="border-line border-t">
				<IconGrid
					kind="link"
					onPick={(icon) => setDraft({ ...draft, icon })}
					value={draft.icon}
				/>
			</div>
			<ChipFooter isSaving={isSaving} onRemove={onRemove} />
		</form>
	);
}
