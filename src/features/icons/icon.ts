export type IconNode = [tag: string, attributes: Record<string, string>][];
export type IconData = { name: string; node: IconNode };

export type IconGroup = { label: string; icons: IconData[] };
export type IconPickerKind = "link" | "badge";

export const FAVICON = "favicon";

export type IconImage =
	| { type: "icon"; icon: IconData }
	| { type: "favicon"; src: string }
	| null;
