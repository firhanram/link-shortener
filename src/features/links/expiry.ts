const HOUR = 60 * 60 * 1000;

const DURATIONS = {
	"24h": 24 * HOUR,
	"7d": 7 * 24 * HOUR,
	"30d": 30 * 24 * HOUR,
	"90d": 90 * 24 * HOUR,
} as const;

export type ExpiryChoice = keyof typeof DURATIONS | "never" | "keep" | "date";

export type Expiry = { choice: ExpiryChoice; date: string };

const dayLabel = new Intl.DateTimeFormat("en-US", {
	month: "short",
	day: "numeric",
	year: "numeric",
	timeZone: "UTC",
});

export function formatDay(at: number): string {
	return dayLabel.format(at);
}

export function initialExpiry(expiresAt: number | null): Expiry {
	return { choice: expiresAt === null ? "never" : "keep", date: "" };
}

export function expiryChoices(
	expiresAt: number | null,
): { value: ExpiryChoice; label: string }[] {
	return [
		...(expiresAt === null
			? []
			: [{ value: "keep" as const, label: formatDay(expiresAt) }]),
		{ value: "never", label: "never" },
		{ value: "24h", label: "in 24 hours" },
		{ value: "7d", label: "in 7 days" },
		{ value: "30d", label: "in 30 days" },
		{ value: "90d", label: "in 90 days" },
		{ value: "date", label: "on a date…" },
	];
}

export function resolveExpiry(
	{ choice, date }: Expiry,
	current: number | null,
	now: number,
): number | null {
	if (choice === "never") return null;
	if (choice === "keep") return current;
	if (choice === "date") return new Date(`${date}T23:59:59`).getTime();
	return now + DURATIONS[choice];
}

export function expiryProblem(expiry: Expiry, now: number): string | null {
	if (expiry.choice !== "date") return null;
	const at = resolveExpiry(expiry, null, now);
	if (at === null || Number.isNaN(at)) return "pick a date";
	return at <= now ? "pick a date that hasn't passed" : null;
}
