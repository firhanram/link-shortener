import { Menu, MenuContent, MenuItem, MenuTrigger } from "@ui-sdk/react/menu";
import { EllipsisVertical, type LucideIcon } from "lucide-react";

export type MenuAction = {
	label: string;
	icon: LucideIcon;
	onSelect: () => void;
	destructive?: boolean;
	disabled?: boolean;
};

export function ActionMenu({
	label,
	actions,
}: {
	label: string;
	actions: MenuAction[];
}) {
	return (
		<Menu>
			<MenuTrigger
				aria-label={label}
				className="grid size-7 place-items-center rounded text-fg3 hover:bg-raised hover:text-fg data-open:bg-raised data-open:text-fg"
			>
				<EllipsisVertical aria-hidden="true" size={14} />
			</MenuTrigger>
			<MenuContent
				align="end"
				className="pop-surface min-w-44 p-1 font-mono text-12"
				sideOffset={4}
			>
				{actions.map(({ label, icon: Icon, onSelect, ...item }) => (
					<MenuItem
						className="flex h-8 cursor-default items-center gap-2.5 rounded px-2.5 text-fg outline-none data-destructive:text-err data-highlighted:bg-raised data-disabled:opacity-40"
						key={label}
						// ui-sdk holds the menu open while a returned promise is pending.
						onSelect={() => {
							onSelect();
						}}
						{...item}
					>
						<Icon aria-hidden="true" className="opacity-70" size={13} />
						{label}
					</MenuItem>
				))}
			</MenuContent>
		</Menu>
	);
}
