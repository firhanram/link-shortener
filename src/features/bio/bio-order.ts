export function moveBy(ids: string[], id: string, step: number): string[] {
	const from = ids.indexOf(id);
	const to = from + step;
	if (from < 0 || to < 0 || to >= ids.length) return ids;
	const next = ids.toSpliced(from, 1);
	next.splice(to, 0, id);
	return next;
}

// The saved list can gain or lose items while a new order is still being saved.
export function applyOrder<T extends { id: string }>(
	items: T[],
	order: string[] | null,
): T[] {
	if (!order) return items;
	const byId = new Map(items.map((item) => [item.id, item]));
	const ordered = order.flatMap((id) => byId.get(id) ?? []);
	const known = new Set(order);
	return [...ordered, ...items.filter((item) => !known.has(item.id))];
}
