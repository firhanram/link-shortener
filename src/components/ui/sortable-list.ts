"use client";

import {
	type ChangeDetails,
	createChange,
	createReorder,
	definePrimitive,
	type ReorderDraft,
} from "@ui-sdk/core";
import { createParts } from "@ui-sdk/react/primitive";
import { formatPosition } from "#/lib/format";

type SortReason = "drag" | "move-key" | "imperative";

export type SortableOptions = {
	value: string[];
	names: Record<string, string>;
	onValueChange: (value: string[], details: ChangeDetails<SortReason>) => void;
};

const sortable = definePrimitive({
	name: "sortable",
	options: {
		value: "list",
		names: "value",
		onValueChange: "callback",
	},
	controlled: ["value"],
	state: (options: SortableOptions) => ({
		value: options.value,
		names: options.names,
		moving: null as ReorderDraft | null,
	}),
	sync: (options) => ({ value: options.value, names: options.names }),
	api: (context) => {
		const change = createChange(context);
		return {
			reorder: createReorder(context, {
				slot: "item",
				key: "value",
				draft: "moving",
				set: (value, details) => change("value", value, details),
				label: (key) => context.options().names[key],
			}),
		};
	},
	slots: (slot) => ({
		root: slot<object, { order: string[] }>({
			role: "list",
			state: (state, { api }) => ({ order: api.reorder.order(state) }),
		}),
		item: slot<{ value: string }>({
			role: "listitem",
			props: { value: "string" },
			attrs: (state, { api, key }) => ({
				"data-moving": api.reorder.moving(state, key) ? "" : undefined,
				"data-position": formatPosition(api.reorder.order(state).indexOf(key)),
				"data-dragging": api.reorder.dragging(state, key) ? "" : undefined,
			}),
			bind: (el, part) => part.api.reorder.bind(el, part),
		}),
		handle: slot<{ value: string }>({
			props: { value: "string" },
			attrs: (state, { key }) => ({
				type: "button",
				"aria-label": `Reorder ${state.names[key]}`,
				style: "touch-action:none",
			}),
			on: {
				keydown: (event, { api, key }) => {
					api.reorder.keydown(event, key);
				},
				pointerdown: (event, { api, key }) => {
					api.reorder.pointerdown(event, key);
				},
			},
		}),
	}),
});

export const {
	Root: SortableList,
	Item: SortableItem,
	Handle: SortableHandle,
} = createParts(sortable, { root: "ol", item: "li", handle: "button" });
