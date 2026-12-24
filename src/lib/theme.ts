import { useSyncExternalStore } from "react";

export type Theme = "dark" | "light";

const STORAGE_KEY = "theme";
const CHANGE_EVENT = "themechange";

export const THEME_SCRIPT = `(function(){var t;try{t=localStorage.getItem("${STORAGE_KEY}")}catch(e){}if(t!=="dark"&&t!=="light")t=matchMedia("(prefers-color-scheme: light)").matches?"light":"dark";document.documentElement.dataset.theme=t})()`;

function readTheme(): Theme {
	return document.documentElement.dataset.theme === "light" ? "light" : "dark";
}

function subscribe(onChange: () => void): () => void {
	window.addEventListener(CHANGE_EVENT, onChange);
	return () => window.removeEventListener(CHANGE_EVENT, onChange);
}

export function useTheme(): { theme: Theme; toggle: () => void } {
	const theme = useSyncExternalStore<Theme>(subscribe, readTheme, () => "dark");
	const toggle = () => {
		const next = readTheme() === "dark" ? "light" : "dark";
		document.documentElement.dataset.theme = next;
		try {
			localStorage.setItem(STORAGE_KEY, next);
		} catch {
			// Storage can be blocked; the theme still applies to this page.
		}
		window.dispatchEvent(new Event(CHANGE_EVENT));
	};
	return { theme, toggle };
}
