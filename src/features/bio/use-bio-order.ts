import { toast } from "@ui-sdk/react/toast";
import { useState } from "react";
import {
	errorText,
	useDashboardMutation,
} from "#/features/dashboard/use-dashboard-mutation";
import { saveBioOrder } from "./bio.functions";
import type { BioLinkItem } from "./bio.schema";
import { applyOrder } from "./bio-order";

const TOAST_ID = "bio-order";

type Draft = { ids: string[]; movedId: string; failed: boolean };

export function useBioOrder(saved: BioLinkItem[]) {
	const [draft, setDraft] = useState<Draft | null>(null);
	const save = useDashboardMutation({
		run: (next: Draft) => saveBioOrder({ data: { ids: next.ids } }),
		failure: null,
		onSuccess: (_result, sent) => {
			setDraft((current) => (current === sent ? null : current));
			toast.dismiss(TOAST_ID);
		},
	});

	const undo = () => {
		setDraft(null);
		toast.dismiss(TOAST_ID);
	};

	const send = (next: Draft) => {
		setDraft(next);
		save.mutate(next, {
			onError: (error) => {
				setDraft((current) =>
					current === next ? { ...next, failed: true } : current,
				);
				toast.error("Couldn't save the new order", {
					id: TOAST_ID,
					description: `${errorText(error)} Visitors still see the last published order.`,
					duration: Number.POSITIVE_INFINITY,
					action: {
						label: "Retry",
						onAction: () => send({ ...next, failed: false }),
					},
					cancel: { label: "Undo move", onCancel: undo },
				});
			},
		});
	};

	const links = applyOrder(saved, draft?.ids ?? null);
	return {
		links,
		failedId: draft?.failed ? draft.movedId : null,
		isUnsaved: draft !== null,
		reorder: (ids: string[], movedId: string) => {
			const unchanged = ids.every((id, index) => id === links[index]?.id);
			if (!unchanged) send({ ids, movedId, failed: false });
		},
	};
}
