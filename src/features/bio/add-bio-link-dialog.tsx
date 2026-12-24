import { Input } from "@ui-sdk/react/input";
import {
	Listbox,
	ListboxGroup,
	ListboxGroupLabel,
	ListboxItem,
} from "@ui-sdk/react/listbox";
import {
	ClipboardPaste,
	CornerDownRight,
	Link2,
	LoaderCircle,
	RotateCw,
	Search,
	TriangleAlert,
} from "lucide-react";
import { useState } from "react";
import { Button } from "#/components/ui/button";
import { FormField, inputClass, monoInputClass } from "#/components/ui/field";
import { Modal, ModalFooter } from "#/components/ui/modal";
import { OptionRow, Toggle } from "#/components/ui/option-row";
import { Segmented } from "#/components/ui/segmented";
import { IconPicker, useIconImage } from "#/features/icons/icon-picker";
import type { LinkItem } from "#/features/links/links.schema";
import { cn } from "#/lib/cn";
import { formatPosition, plural } from "#/lib/format";
import { getSiteHost } from "#/lib/origin";
import { displayUrl } from "#/lib/url";
import { useAddBioLink } from "./use-add-bio-link";

export function AddBioLinkDialog({
	open,
	onClose,
	links,
	position,
}: {
	open: boolean;
	onClose: () => void;
	links: LinkItem[];
	position: number;
}) {
	return (
		<Modal
			className="mt-[10dvh] max-h-[80dvh]"
			description={`added at position ${formatPosition(position)} · drag to reorder later`}
			initialFocus="input:not([type=radio])"
			onClose={onClose}
			open={open}
			title="Add bio link"
		>
			<AddBioLinkForm links={links} onClose={onClose} />
		</Modal>
	);
}

type AddForm = ReturnType<typeof useAddBioLink>;

function AddBioLinkForm({
	links,
	onClose,
}: {
	links: LinkItem[];
	onClose: () => void;
}) {
	const form = useAddBioLink({ links, onAdded: onClose });
	const image = useIconImage(form.icon ?? null);
	const hasTarget =
		form.source === "short-link" ? form.link !== null : form.url !== null;
	const isUnreachable = form.source === "url" && form.page?.reachable === false;

	return (
		<form
			className="flex min-h-0 flex-1 flex-col"
			onSubmit={(event) => {
				event.preventDefault();
				form.submit();
			}}
		>
			<div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-5">
				<Segmented
					label="Add from"
					onChange={form.changeSource}
					segments={[
						{
							value: "short-link",
							label: (
								<>
									<Link2 aria-hidden="true" size={12} /> From short links
								</>
							),
						},
						{
							value: "url",
							label: (
								<>
									<ClipboardPaste aria-hidden="true" size={12} /> Paste a URL
								</>
							),
						},
					]}
					value={form.source}
				/>
				{form.source === "short-link" ? (
					<ShortLinkList form={form} links={links} />
				) : (
					<UrlFields form={form} />
				)}
				{hasTarget && (
					<div className="flex items-start gap-3">
						<FormField className="flex-1" label="button label">
							<Input
								className={inputClass}
								maxLength={120}
								onValueChange={(label) => form.setLabel(label)}
								value={form.label}
							/>
						</FormField>
						<div className="flex flex-col gap-2">
							<span className="font-mono text-11 text-fg2">icon</span>
							<IconPicker
								className="h-[38px] px-3 font-mono text-12"
								hasFavicon={
									form.source === "url" || form.link?.destination.kind === "url"
								}
								image={image}
								label="Change icon"
								onPick={form.setIcon}
								value={form.icon ?? null}
							>
								change
							</IconPicker>
						</div>
					</div>
				)}
				{form.error && (
					<p className="font-mono text-11 text-err" role="alert">
						{form.error}
					</p>
				)}
			</div>
			<ModalFooter hint="⏎ add">
				<Button onClick={onClose} variant="quiet">
					Cancel
				</Button>
				<Button disabled={!form.canAdd} type="submit" variant="solid">
					{form.isAdding
						? "Adding…"
						: isUnreachable
							? "Add anyway"
							: form.source === "short-link" && form.link
								? `Add /${form.link.slug} to bio`
								: "Add to bio"}
				</Button>
			</ModalFooter>
		</form>
	);
}

function ShortLinkList({ form, links }: { form: AddForm; links: LinkItem[] }) {
	const [query, setQuery] = useState("");
	const text = query.trim().toLowerCase();
	const matching = links.filter((link) =>
		`${link.slug} ${link.title} ${linkTarget(link)}`
			.toLowerCase()
			.includes(text),
	);
	const groups = [
		{ label: "not in bio", items: matching.filter((link) => !link.inBio) },
		{ label: "already in bio", items: matching.filter((link) => link.inBio) },
	].filter((group) => group.items.length > 0);

	if (links.length === 0) {
		return (
			<p className="rounded border border-line border-dashed p-6 text-center text-13 text-fg2">
				You have no short links yet. Paste a URL instead.
			</p>
		);
	}

	return (
		<>
			<div className="flex h-[38px] items-center gap-2.5 rounded border border-line bg-bg px-3 text-fg3 focus-within:border-accent">
				<Search aria-hidden="true" size={13} />
				<Input
					aria-label="Search short links"
					className="h-full min-w-0 flex-1 bg-transparent font-mono text-12 text-fg outline-none"
					onValueChange={(next) => setQuery(next)}
					placeholder={`grep ${plural(links.length, "short link")}…`}
					value={query}
				/>
			</div>
			{groups.length === 0 ? (
				<p className="py-4 text-center font-mono text-12 text-fg3">
					No short link matches "{query}".
				</p>
			) : (
				<Listbox
					aria-label="Short links"
					className="max-h-[280px] overflow-y-auto rounded border border-line"
					onValueChange={(id) =>
						form.selectLink(typeof id === "string" ? id : null)
					}
					value={form.link?.id ?? null}
				>
					{groups.map((group) => (
						<ListboxGroup key={group.label}>
							<ListboxGroupLabel className="border-line border-b bg-raised px-3 py-2 font-mono text-10 text-fg3 uppercase tracking-[1px]">
								{group.label} · {group.items.length}
							</ListboxGroupLabel>
							{group.items.map((link) => (
								<ListboxItem
									className="group flex min-h-[50px] cursor-pointer items-center gap-3 border-line border-b px-3 py-2 font-mono hover:bg-raised focus-visible:-outline-offset-2 data-disabled:cursor-default data-disabled:opacity-45 data-selected:bg-hover"
									disabled={link.inBio}
									key={link.id}
									label={link.slug}
									value={link.id}
								>
									<span
										aria-hidden="true"
										className="grid size-3.5 shrink-0 place-items-center rounded-full border border-fg3 group-data-selected:border-accent"
									>
										<span className="hidden size-1.5 rounded-full bg-accent group-data-selected:block" />
									</span>
									<span className="min-w-0 flex-1">
										<span className="block truncate text-12">
											<span className="text-fg3">{getSiteHost()}/</span>
											<span className="text-accent">{link.slug}</span>
										</span>
										<span className="mt-1 flex items-center gap-1 text-11 text-fg3">
											<CornerDownRight aria-hidden="true" size={10} />
											<span className="truncate">{linkTarget(link)}</span>
										</span>
									</span>
									<span className="shrink-0 text-11 text-fg3">
										{link.inBio ? "in bio" : plural(link.clicks, "click")}
									</span>
								</ListboxItem>
							))}
						</ListboxGroup>
					))}
				</Listbox>
			)}
		</>
	);
}

function linkTarget({ destination }: LinkItem): string {
	return destination.kind === "url"
		? displayUrl(destination.url)
		: destination.name;
}

function UrlFields({ form }: { form: AddForm }) {
	return (
		<>
			<FormField error={form.addressError} label="URL">
				<Input
					autoCapitalize="none"
					autoFocus
					className={monoInputClass}
					inputMode="url"
					onValueChange={(value) => form.changeAddress(value)}
					placeholder="https://"
					spellCheck={false}
					value={form.address}
				/>
			</FormField>
			{form.url && <PageCard form={form} />}
			{form.url && (
				<div className="rounded border border-line">
					<OptionRow
						hint="so clicks are counted"
						title="Also create a short link"
					>
						<Toggle
							checked={form.withSlug}
							label="Also create a short link"
							onChange={form.setWithSlug}
						/>
					</OptionRow>
					{form.withSlug && (
						<div className="p-3">
							<FormField error={form.slugProblem} label="slug">
								<Input
									autoCapitalize="none"
									className={monoInputClass}
									onValueChange={(slug) => form.setSlug(slug.toLowerCase())}
									spellCheck={false}
									value={form.slug}
								/>
							</FormField>
						</div>
					)}
				</div>
			)}
		</>
	);
}

function PageCard({ form }: { form: AddForm }) {
	const { page, isInspecting } = form;
	if (isInspecting || !page) {
		return (
			<output className="flex items-center gap-2.5 rounded border border-line bg-bg p-3 font-mono text-11 text-fg3">
				{isInspecting && (
					<LoaderCircle
						aria-hidden="true"
						className="animate-spin text-accent"
						size={13}
					/>
				)}
				{isInspecting ? "checking the page…" : "couldn't check the page"}
			</output>
		);
	}
	return (
		<output
			className={cn(
				"flex items-center gap-3 rounded border p-3",
				page.reachable ? "border-line bg-bg" : "border-err/50 bg-err/5",
			)}
		>
			<span className="min-w-0 flex-1">
				<span className="flex items-center gap-2 truncate font-medium text-13">
					{!page.reachable && (
						<TriangleAlert
							aria-hidden="true"
							className="shrink-0 text-err"
							size={13}
						/>
					)}
					{page.reachable
						? (page.title ?? page.host)
						: "This page didn't respond as expected"}
				</span>
				<span className="mt-1 block truncate font-mono text-11 text-fg3">
					{page.host} ·{" "}
					<span className={page.reachable ? "text-ok" : "text-err"}>
						{page.status}
					</span>
				</span>
			</span>
			{!page.reachable && (
				<Button onClick={form.inspectAgain} size="sm" variant="quiet">
					<RotateCw aria-hidden="true" size={12} />
					Retry
				</Button>
			)}
		</output>
	);
}
