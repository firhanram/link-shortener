import type { Range } from "./analytics.schema";

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;

export type Bucket = {
	key: number;
	start: number;
	label: string;
	title: string;
};
export type Period = {
	start: number;
	end: number;
	previousStart: number | null;
	unit: "hour" | "day" | "month";
	offset: number;
	label: string;
	buckets: Bucket[];
};

export function zoneOffset(at: number, timeZone: string): number {
	const parts = new Intl.DateTimeFormat("en-US", {
		timeZone,
		hourCycle: "h23",
		year: "numeric",
		month: "numeric",
		day: "numeric",
		hour: "numeric",
		minute: "numeric",
		second: "numeric",
	}).formatToParts(at);
	const part = (type: string) =>
		Number(parts.find((entry) => entry.type === type)?.value);
	const local = Date.UTC(
		part("year"),
		part("month") - 1,
		part("day"),
		part("hour"),
		part("minute"),
		part("second"),
	);
	return local - Math.floor(at / 1000) * 1000;
}

const formatter = (options: Intl.DateTimeFormatOptions) => {
	const format = new Intl.DateTimeFormat("en-US", {
		timeZone: "UTC",
		hourCycle: "h23",
		...options,
	});
	return (localTime: number) => format.format(localTime);
};

const monthDay = formatter({ month: "short", day: "numeric" });
const monthDayYear = formatter({
	month: "short",
	day: "numeric",
	year: "numeric",
});
const weekday = formatter({ weekday: "short", month: "short", day: "numeric" });
const hourMinute = formatter({ hour: "2-digit", minute: "2-digit" });
const month = formatter({ month: "short", year: "numeric" });

export const clockTime = formatter({
	hour: "2-digit",
	minute: "2-digit",
	second: "2-digit",
});

const DAYS_IN_RANGE = { "7d": 7, "30d": 30, "90d": 90 } as const;
const MAX_DAILY_BUCKETS = 90;

// Buckets use one offset for the whole period, so a daylight saving change
// inside it shifts the days before the change by an hour.
export function getPeriod(
	range: Range,
	now: number,
	timeZone: string,
	firstEventAt: number | null,
): Period {
	const offset = zoneOffset(now, timeZone);
	const localNow = now + offset;
	const end = now + 1;

	if (range === "24h") {
		const current = Math.floor(localNow / HOUR);
		const buckets = Array.from({ length: 24 }, (_, index) => {
			const key = current - 23 + index;
			const local = key * HOUR;
			return {
				key,
				start: local - offset,
				label: hourMinute(local),
				title: `${weekday(local)}, ${hourMinute(local)}`,
			};
		});
		const start = buckets[0]?.start ?? now;
		return {
			start,
			end,
			previousStart: start - DAY,
			unit: "hour",
			offset,
			label: `${monthDay(start + offset)} – ${monthDayYear(localNow)}`,
			buckets,
		};
	}

	const today = Math.floor(localNow / DAY);
	const firstDay =
		firstEventAt === null ? today : Math.floor((firstEventAt + offset) / DAY);
	const days =
		range === "all" ? Math.max(7, today - firstDay + 1) : DAYS_IN_RANGE[range];

	if (days > MAX_DAILY_BUCKETS) {
		return monthlyPeriod(firstDay, localNow, offset, end);
	}

	const buckets = Array.from({ length: days }, (_, index) => {
		const key = today - days + 1 + index;
		const local = key * DAY;
		return {
			key,
			start: local - offset,
			label: key === today ? "today" : monthDay(local),
			title: weekday(local),
		};
	});
	const start = buckets[0]?.start ?? now;
	return {
		start,
		end,
		previousStart: range === "all" ? null : start - days * DAY,
		unit: "day",
		offset,
		label: `${monthDay(start + offset)} – ${monthDayYear(localNow)}`,
		buckets,
	};
}

export function monthKey(localTime: number): number {
	const date = new Date(localTime);
	return date.getUTCFullYear() * 12 + date.getUTCMonth();
}

function monthlyPeriod(
	firstDay: number,
	localNow: number,
	offset: number,
	end: number,
): Period {
	const first = monthKey(firstDay * DAY);
	const buckets = Array.from(
		{ length: monthKey(localNow) - first + 1 },
		(_, index) => {
			const key = first + index;
			const local = Date.UTC(Math.floor(key / 12), key % 12, 1);
			return {
				key,
				start: local - offset,
				label: month(local),
				title: month(local),
			};
		},
	);
	return {
		start: buckets[0]?.start ?? 0,
		end,
		previousStart: null,
		unit: "month",
		offset,
		label: `${monthDayYear(firstDay * DAY)} – ${monthDayYear(localNow)}`,
		buckets,
	};
}
