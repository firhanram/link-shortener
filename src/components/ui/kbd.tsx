export function Kbd({ children }: { children: string }) {
	return (
		<span
			aria-hidden="true"
			className="rounded-[3px] border border-line bg-raised px-1.5 py-0.5 font-mono text-10 text-fg2"
		>
			{children}
		</span>
	);
}
