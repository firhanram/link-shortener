import { Monitor, Smartphone } from "lucide-react";
import { useState } from "react";
import { Segmented } from "#/components/ui/segmented";
import { cn } from "#/lib/cn";
import type { PublicBio } from "./bio.schema";
import { BioView } from "./bio-view";

const FRAMES = {
	mobile: { width: 340, height: 660, scale: 1 },
	desktop: { width: 1200, height: 800, scale: 0.32 },
};

export function BioPreview({ bio }: { bio: PublicBio }) {
	const [device, setDevice] = useState<keyof typeof FRAMES>("mobile");
	const { width, height, scale } = FRAMES[device];

	return (
		<aside
			aria-label="Live preview"
			className="hidden w-[420px] shrink-0 flex-col border-line border-l bg-panel xl:flex"
		>
			<div className="flex h-12 shrink-0 items-center justify-between border-line border-b px-4">
				<h2 className="font-mono text-12 text-fg2">live preview</h2>
				<Segmented
					label="Preview size"
					look="compact"
					onChange={setDevice}
					segments={[
						{
							value: "mobile",
							name: "Mobile",
							label: <Smartphone aria-hidden="true" size={13} />,
						},
						{
							value: "desktop",
							name: "Desktop",
							label: <Monitor aria-hidden="true" size={13} />,
						},
					]}
					value={device}
				/>
			</div>
			<div className="grid flex-1 place-items-center overflow-y-auto p-4">
				<div
					className={cn(
						"overflow-y-auto border border-line bg-bg",
						device === "mobile" ? "rounded-[28px]" : "rounded-md",
					)}
					style={{ width: width * scale, height: height * scale }}
				>
					<div
						className="grid"
						inert
						style={{ width, minHeight: height, zoom: scale }}
					>
						<BioView bio={bio} preview />
					</div>
				</div>
			</div>
		</aside>
	);
}
