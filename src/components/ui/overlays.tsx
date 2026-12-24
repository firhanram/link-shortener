import {
	AlertDialog,
	AlertDialogBackdrop,
	AlertDialogClose,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogTitle,
	createConfirm,
} from "@ui-sdk/react/alert-dialog";
import {
	Toast,
	ToastAction,
	ToastClose,
	ToastDescription,
	ToastRegion,
	ToastTitle,
} from "@ui-sdk/react/toast";
import { CircleCheck, CircleX, X } from "lucide-react";
import { buttonClass } from "./button";
import { backdropClass } from "./modal";

export type Question = {
	title: string;
	description: string;
	confirmLabel: string;
};

export const askToConfirm = createConfirm<Question>();

function ConfirmDialog() {
	return (
		<AlertDialog controller={askToConfirm.controller}>
			<AlertDialogBackdrop className={backdropClass} />
			<AlertDialogContent<Question> className="pop-surface fixed inset-0 m-auto h-fit w-[420px] max-w-[calc(100vw-32px)] rounded-lg p-5 text-fg">
				{({ payload }) => (
					<>
						<AlertDialogTitle className="font-bold font-head text-[18px]">
							{payload?.title}
						</AlertDialogTitle>
						<AlertDialogDescription className="mt-2 text-13 text-fg2 leading-normal">
							{payload?.description}
						</AlertDialogDescription>
						<div className="mt-5 flex justify-end gap-2.5">
							<AlertDialogClose className={buttonClass({ variant: "quiet" })}>
								Cancel
							</AlertDialogClose>
							<AlertDialogClose
								className={buttonClass({ variant: "danger" })}
								value="confirm"
							>
								{payload?.confirmLabel}
							</AlertDialogClose>
						</div>
					</>
				)}
			</AlertDialogContent>
		</AlertDialog>
	);
}

export function Overlays() {
	return (
		<>
			<ConfirmDialog />
			<ToastRegion
				align="center"
				className="fixed inset-x-0 bottom-6 z-50 mx-auto border-0 bg-transparent p-0"
				side="bottom"
			>
				{() => (
					<Toast className="group flex gap-3 rounded-md border border-line bg-raised p-3.5 pr-10 text-fg shadow-pop data-[type=error]:border-err/50">
						<span className="grid size-7 shrink-0 place-items-center rounded bg-ok/15 text-ok group-data-[type=error]:bg-err/15 group-data-[type=error]:text-err">
							<CircleCheck
								aria-hidden="true"
								className="group-data-[type=error]:hidden"
								size={14}
							/>
							<CircleX
								aria-hidden="true"
								className="hidden group-data-[type=error]:block"
								size={14}
							/>
						</span>
						<div className="min-w-0 pt-1">
							<ToastTitle className="font-medium text-13" />
							<ToastDescription className="mt-1.5 break-words font-mono text-11 text-fg2 leading-normal empty:hidden" />
							<div className="mt-2.5 flex gap-2 empty:hidden">
								<ToastAction
									className={buttonClass({ variant: "solid", size: "sm" })}
								/>
							</div>
						</div>
						<ToastClose
							aria-label="Dismiss"
							className="absolute top-3 right-3 grid size-6 place-items-center rounded text-fg3 hover:text-fg"
						>
							<X aria-hidden="true" size={14} />
						</ToastClose>
					</Toast>
				)}
			</ToastRegion>
		</>
	);
}
