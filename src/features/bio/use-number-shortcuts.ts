import { registerShortcut } from "@ui-sdk/react/shortcuts";
import { useEffect } from "react";

export function useNumberShortcuts(hrefs: string[], enabled: boolean) {
	const key = hrefs.slice(0, 9).join("\n");
	useEffect(() => {
		if (!enabled || !key) return;
		const cleanups = key.split("\n").map((href, index) =>
			registerShortcut(String(index + 1), () => {
				window.location.assign(href);
			}),
		);
		return () => {
			for (const cleanup of cleanups) cleanup();
		};
	}, [key, enabled]);
}
