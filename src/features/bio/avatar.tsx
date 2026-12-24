import { cn } from "#/lib/cn";

export function Avatar({
	name,
	url,
	className,
}: {
	name: string;
	url: string | null;
	className?: string;
}) {
	return (
		<span
			className={cn(
				"grid shrink-0 place-items-center overflow-hidden border border-line bg-raised font-bold font-head text-accent",
				className,
			)}
		>
			{url ? (
				<img alt="" className="size-full object-cover" src={url} />
			) : (
				<span aria-hidden="true">{name.trim().charAt(0).toUpperCase()}</span>
			)}
		</span>
	);
}
