import { IconPicture } from "#/components/ui/icon-glyph";
import type { IconImage } from "#/features/icons/icon";
import { cn } from "#/lib/cn";
import type { BadgeColor } from "./bio.schema";

export const badgeText: Record<BadgeColor, string> = {
	gray: "text-fg2",
	green: "text-ok",
	amber: "text-syn-yellow",
	blue: "text-syn-blue",
	purple: "text-syn-purple",
	red: "text-err",
};

export function BadgeChip({
	label,
	color,
	image,
	className,
}: {
	label: string;
	color: BadgeColor;
	image: IconImage;
	className?: string;
}) {
	return (
		<span
			className={cn(
				"inline-flex items-center gap-1.5 rounded border border-line bg-raised px-2 py-1 font-mono text-11 text-fg2",
				className,
			)}
		>
			<IconPicture className={badgeText[color]} image={image} size={11} />
			{label}
		</span>
	);
}
