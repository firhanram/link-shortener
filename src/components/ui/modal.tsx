import {
	Dialog,
	DialogBackdrop,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogTitle,
} from "@ui-sdk/react/dialog";
import type { ReactNode } from "react";
import { cn } from "#/lib/cn";
import { Kbd } from "./kbd";

export const backdropClass =
	"fixed inset-0 bg-(--backdrop) transition-opacity duration-150 data-starting-style:opacity-0 data-ending-style:opacity-0";

export function Modal({
	open,
	onClose,
	title,
	description,
	children,
	className,
	initialFocus,
}: {
	open: boolean;
	onClose: () => void;
	title: string;
	description: ReactNode;
	children: ReactNode;
	className?: string;
	initialFocus?: string;
}) {
	return (
		<Dialog onOpenChange={(next) => !next && onClose()} open={open}>
			<DialogBackdrop className={backdropClass} />
			<DialogContent
				className={cn(
					"pop-surface fixed inset-0 m-auto flex h-fit max-h-[calc(100dvh-32px)] w-[580px] max-w-[calc(100vw-32px)] flex-col rounded-lg text-fg",
					className,
				)}
				initialFocus={initialFocus}
			>
				<header className="flex items-center justify-between gap-4 border-line border-b px-5 py-5">
					<div>
						<DialogTitle className="font-bold font-head text-[20px]">
							{title}
						</DialogTitle>
						<DialogDescription className="mt-1.5 font-mono text-11 text-fg3">
							{description}
						</DialogDescription>
					</div>
					<DialogClose aria-label="Close">
						<Kbd>esc</Kbd>
					</DialogClose>
				</header>
				{children}
			</DialogContent>
		</Dialog>
	);
}

export function ModalFooter({
	hint,
	children,
}: {
	hint: ReactNode;
	children: ReactNode;
}) {
	return (
		<footer className="flex items-center justify-between gap-3 rounded-b-lg border-line border-t bg-bg px-5 py-3.5">
			<div className="font-mono text-11 text-fg3">{hint}</div>
			<div className="flex gap-2.5">{children}</div>
		</footer>
	);
}
