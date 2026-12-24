export function WindowDots() {
	return (
		<span aria-hidden="true" className="flex gap-1.5">
			<span className="size-[9px] rounded-full bg-[#f85149cc]" />
			<span className="size-[9px] rounded-full bg-[#ffb020cc]" />
			<span className="size-[9px] rounded-full bg-[#3fb950cc]" />
		</span>
	);
}

export function Caret() {
	return (
		<span
			aria-hidden="true"
			className="inline-block h-3 w-1.5 animate-caret bg-accent"
		/>
	);
}
