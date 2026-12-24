import { sniffContentType } from "#/features/files/files.server";
import { hostOf } from "#/lib/url";

export type PageInspection = {
	reachable: boolean;
	status: string;
	host: string;
	title: string | null;
};

const TIMEOUT = 8000;
const FAVICON_MAX_BYTES = 256 * 1024;
const FAVICON_TYPES = [
	"image/png",
	"image/x-icon",
	"image/jpeg",
	"image/webp",
	"image/gif",
];

function open(url: string): Promise<Response> {
	return fetch(url, {
		headers: {
			"user-agent": "Mozilla/5.0 (compatible; link-check)",
			accept: "text/html,*/*;q=0.8",
		},
		signal: AbortSignal.timeout(TIMEOUT),
	});
}

async function readHead(
	response: Response,
): Promise<{ title: string | null; iconHref: string | null }> {
	let title = "";
	let iconHref: string | null = null;
	const parsed = new HTMLRewriter()
		.on("head title", {
			text(chunk) {
				title += chunk.text;
			},
		})
		.on('link[rel~="icon"]', {
			element(element) {
				const href = element.getAttribute("href");
				const isVector = /svg/i.test(
					`${element.getAttribute("type")} ${href?.split("?")[0]}`,
				);
				if (href && !isVector) iconHref ??= href;
			},
		})
		.transform(response);
	await parsed.body?.pipeTo(new WritableStream());
	return {
		title: decodeEntities(title).trim().slice(0, 200) || null,
		iconHref,
	};
}

function decodeEntities(text: string): string {
	const named: Record<string, string> = {
		amp: "&",
		lt: "<",
		gt: ">",
		quot: '"',
		apos: "'",
		nbsp: " ",
	};
	return text.replace(/&(#x?[\da-f]+|\w+);/gi, (entity, body: string) => {
		if (!body.startsWith("#")) return named[body.toLowerCase()] ?? entity;
		const code = /^#x/i.test(body)
			? Number.parseInt(body.slice(2), 16)
			: Number.parseInt(body.slice(1), 10);
		return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : entity;
	});
}

export async function inspectPage(url: string): Promise<PageInspection> {
	const host = hostOf(url);
	try {
		const response = await open(url);
		const isHtml = response.headers.get("content-type")?.includes("html");
		const title =
			response.ok && isHtml ? (await readHead(response)).title : null;
		return {
			reachable: response.ok,
			status: `${response.status} ${response.statusText}`.trim(),
			host,
			title,
		};
	} catch (error) {
		const timedOut = error instanceof Error && error.name === "TimeoutError";
		return {
			reachable: false,
			status: timedOut ? "timed out" : "no response",
			host,
			title: null,
		};
	}
}

export async function storeFavicon(
	FILES: R2Bucket,
	pageUrl: string,
): Promise<string | null> {
	try {
		const page = await open(pageUrl);
		const { iconHref } = await readHead(page);
		const iconUrl = new URL(iconHref ?? "/favicon.ico", page.url || pageUrl);
		if (!/^https?:$/.test(iconUrl.protocol)) return null;
		const icon = await open(iconUrl.href);
		if (Number(icon.headers.get("content-length")) > FAVICON_MAX_BYTES) {
			return null;
		}
		const bytes = new Uint8Array(await icon.arrayBuffer());
		const contentType = sniffContentType(bytes);
		if (
			!icon.ok ||
			!contentType ||
			!FAVICON_TYPES.includes(contentType) ||
			bytes.byteLength > FAVICON_MAX_BYTES
		) {
			return null;
		}
		const key = `favicons/${crypto.randomUUID()}`;
		await FILES.put(key, bytes, { httpMetadata: { contentType } });
		return key;
	} catch {
		return null;
	}
}
