const count = new Intl.NumberFormat("en-US");

export function formatCount(value: number): string {
	return count.format(value);
}

export function plural(value: number, noun: string): string {
	return `${formatCount(value)} ${noun}${value === 1 ? "" : "s"}`;
}

export function formatBytes(bytes: number): string {
	if (bytes < 1024) return `${bytes} B`;
	if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
	return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

export function formatPosition(index: number): string {
	return String(index + 1).padStart(2, "0");
}

export function formatPercent(ratio: number, digits = 1): string {
	return `${(ratio * 100).toFixed(digits)}%`;
}

export function percentChange(
	current: number,
	previous: number,
): number | null {
	return previous === 0 ? null : (current - previous) / previous;
}

export function timeAgo(at: number, now: number): string {
	const seconds = Math.max(0, Math.round((now - at) / 1000));
	if (seconds < 60) return "just now";
	const minutes = Math.floor(seconds / 60);
	if (minutes < 60) return `${minutes}m ago`;
	const hours = Math.floor(minutes / 60);
	if (hours < 24) return `${hours}h ago`;
	return `${Math.floor(hours / 24)}d ago`;
}
