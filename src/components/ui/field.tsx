import {
	FieldError as BaseFieldError,
	FieldLabel as BaseFieldLabel,
	Field,
	FieldDescription,
} from "@ui-sdk/react/field";
import { CircleAlert } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "#/lib/cn";

export const inputClass =
	"h-[38px] w-full min-w-0 rounded border border-line bg-bg px-3 text-13 text-fg outline-none focus:border-accent aria-invalid:border-err";

export const monoInputClass = cn(inputClass, "font-mono text-12");

export function FormField({
	label,
	aside,
	error,
	note,
	children,
	className,
}: {
	label: string;
	aside?: ReactNode;
	error?: string | null;
	note?: ReactNode;
	children: ReactNode;
	className?: string;
}) {
	return (
		<Field
			className={cn("flex min-w-0 flex-col gap-2", className)}
			invalid={error ? true : undefined}
		>
			<div className="flex justify-between font-mono text-11">
				<BaseFieldLabel className="text-fg2">{label}</BaseFieldLabel>
				{aside}
			</div>
			{children}
			{error ? (
				<BaseFieldError className="flex items-start gap-1.5 font-mono text-11 text-err">
					<CircleAlert
						aria-hidden="true"
						className="mt-px shrink-0"
						size={12}
					/>
					<span>{error}</span>
				</BaseFieldError>
			) : note ? (
				<FieldDescription className="font-mono text-11 text-fg3">
					{note}
				</FieldDescription>
			) : null}
		</Field>
	);
}
