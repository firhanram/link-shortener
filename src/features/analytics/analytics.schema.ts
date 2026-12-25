import { z } from "zod";
import type { Device } from "#/server/visitor.server";

export const RANGES = ["24h", "7d", "30d", "90d", "all"] as const;
export const rangeSchema = z.enum(RANGES);
export type Range = z.infer<typeof rangeSchema>;

export const analyticsFilterSchema = z.object({
	range: rangeSchema,
	linkId: z.uuid().nullable(),
});
export type AnalyticsFilter = z.infer<typeof analyticsFilterSchema>;

export type Metric = { value: number; previous: number | null };

export type ClickBucket = {
	key: number;
	label: string;
	title: string;
	direct: number;
	viaBio: number;
};

export type Share = { key: string; label: string; clicks: number };

export type Analytics = {
	period: string;
	bucketUnit: "hour" | "day" | "month";
	clicks: Metric;
	visitors: Metric;
	bioViews: Metric;
	bioClicks: number;
	buckets: ClickBucket[];
	topLinks: { id: string; slug: string; clicks: number }[];
	sources: Share[];
	mediums: Share[];
	campaigns: Share[];
	countries: Share[];
	devices: { device: Device; clicks: number }[];
};

export type ClickLogEntry = {
	id: number;
	time: string;
	slug: string;
	source: string;
	viaBio: boolean;
	country: string;
	device: Device;
};
