import { Button as BaseButton } from "@ui-sdk/react/button";
import type { ComponentProps } from "react";
import { cn } from "#/lib/cn";

const variants = {
	solid: "bg-accent text-accent-ink font-semibold hover:brightness-110",
	outline: "border border-line text-fg hover:bg-raised",
	quiet: "border border-line text-fg2 hover:bg-raised hover:text-fg",
	danger: "border border-err font-semibold text-err hover:bg-err/10",
	text: "text-err hover:underline",
};

const sizes = {
	md: "h-9 px-3.5 gap-2.5 text-13",
	sm: "h-7 px-2.5 gap-2 text-12",
};

export type ButtonLook = {
	variant?: keyof typeof variants;
	size?: keyof typeof sizes;
};

export function buttonClass({
	variant = "outline",
	size = "md",
}: ButtonLook = {}): string {
	return cn(
		"inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded transition-[filter,background-color] disabled:opacity-45 data-pending:opacity-60 data-disabled:opacity-45",
		variants[variant],
		sizes[size],
	);
}

export function Button({
	variant,
	size,
	className,
	...props
}: Omit<ComponentProps<typeof BaseButton>, "className"> &
	ButtonLook & { className?: string }) {
	return (
		<BaseButton
			className={cn(buttonClass({ variant, size }), className)}
			{...props}
		/>
	);
}

export function IconButton({
	className,
	...props
}: Omit<ComponentProps<typeof BaseButton>, "className"> & {
	className?: string;
	"aria-label": string;
}) {
	return (
		<BaseButton
			className={cn(
				"inline-flex size-7 shrink-0 items-center justify-center rounded text-fg3 hover:bg-raised hover:text-fg data-pending:opacity-60",
				className,
			)}
			{...props}
		/>
	);
}
