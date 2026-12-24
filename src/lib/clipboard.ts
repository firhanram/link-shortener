import { toast } from "@ui-sdk/react/toast";

export async function copyText(text: string): Promise<void> {
	try {
		await navigator.clipboard.writeText(text);
		toast.success("Copied", { description: text.replace(/^https?:\/\//, "") });
	} catch {
		toast.error("Couldn't copy", { description: text });
	}
}
