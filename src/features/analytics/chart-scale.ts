export function niceCeiling(max: number): number {
	if (max <= 4) return 4;
	const magnitude = 10 ** Math.floor(Math.log10(max / 4));
	const step = [1, 2, 2.5, 5, 10].find(
		(factor) =>
			factor * magnitude * 4 >= max && Number.isInteger(factor * magnitude),
	);
	return (step ?? 10) * magnitude * 4;
}

export function axisTicks(max: number): number[] {
	const ceiling = niceCeiling(max);
	return [4, 3, 2, 1, 0].map((part) => (ceiling / 4) * part);
}

export function isLabelShown(
	index: number,
	total: number,
	maxLabels = 8,
): boolean {
	const step = Math.ceil(total / maxLabels);
	return (total - 1 - index) % step === 0;
}
