import {
	AVATAR_MAX_BYTES,
	AVATAR_TYPES,
	LINK_FILE_MAX_BYTES,
	LINK_FILE_TYPES,
} from "./file-rules";

export type StoredFile = {
	id: string;
	name: string;
	contentType: string;
	size: number;
	pages: number | null;
};

const UNCLAIMED_TTL = 24 * 60 * 60 * 1000;

export const linkFileKey = (id: string) => `links/${id}`;

export function sniffContentType(bytes: Uint8Array): string | null {
	const ascii = (start: number, end: number) =>
		String.fromCharCode(...bytes.subarray(start, end));
	if (ascii(0, 5) === "%PDF-") return "application/pdf";
	if (ascii(1, 4) === "PNG" && bytes[0] === 0x89) return "image/png";
	if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
		return "image/jpeg";
	}
	if (ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP") return "image/webp";
	if (ascii(0, 4) === "GIF8") return "image/gif";
	if (bytes[0] === 0 && bytes[1] === 0 && bytes[2] === 1 && bytes[3] === 0) {
		return "image/x-icon";
	}
	return null;
}

// Only finds the count when the PDF keeps its page tree uncompressed.
export function countPdfPages(bytes: Uint8Array): number | null {
	const text = new TextDecoder("latin1").decode(bytes);
	const counts = Array.from(
		text.matchAll(/\/Type\s*\/Pages\b[^>]*?\/Count\s+(\d+)/g),
		(match) => Number(match[1]),
	);
	return counts.length > 0 ? Math.max(...counts) : null;
}

async function readChecked(
	file: File,
	allowed: readonly string[],
	maxBytes: number,
): Promise<{ bytes: Uint8Array<ArrayBuffer>; contentType: string }> {
	if (file.size === 0 || file.size > maxBytes) {
		throw new Error("The file is empty or too large.");
	}
	const bytes = new Uint8Array(await file.arrayBuffer());
	const contentType = sniffContentType(bytes);
	if (!contentType || !allowed.includes(contentType)) {
		throw new Error("The file's content isn't a supported type.");
	}
	return { bytes, contentType };
}

export async function storeLinkFile(
	{ DB, FILES }: Pick<Env, "DB" | "FILES">,
	file: File,
	now: number,
): Promise<StoredFile> {
	const { bytes, contentType } = await readChecked(
		file,
		LINK_FILE_TYPES,
		LINK_FILE_MAX_BYTES,
	);
	const id = crypto.randomUUID();
	const pages = contentType === "application/pdf" ? countPdfPages(bytes) : null;
	await DB.prepare(
		"INSERT INTO files (id, name, content_type, size, pages, created_at) VALUES (?, ?, ?, ?, ?, ?)",
	)
		.bind(id, file.name, contentType, bytes.byteLength, pages, now)
		.run();
	await FILES.put(linkFileKey(id), bytes, { httpMetadata: { contentType } });
	return { id, name: file.name, contentType, size: bytes.byteLength, pages };
}

export async function discardFile(
	{ DB, FILES }: Pick<Env, "DB" | "FILES">,
	id: string,
): Promise<void> {
	const { meta } = await DB.prepare(
		"DELETE FROM files WHERE id = ? AND claimed = 0",
	)
		.bind(id)
		.run();
	if (meta.changes > 0) await FILES.delete(linkFileKey(id));
}

export async function purgeAbandonedFiles(
	bindings: Pick<Env, "DB" | "FILES">,
	now: number,
): Promise<void> {
	const { results } = await bindings.DB.prepare(
		"SELECT id FROM files WHERE claimed = 0 AND created_at < ? LIMIT 50",
	)
		.bind(now - UNCLAIMED_TTL)
		.all<{ id: string }>();
	for (const { id } of results) await discardFile(bindings, id);
}

export async function storeAvatar(
	FILES: R2Bucket,
	file: File,
): Promise<string> {
	const { bytes, contentType } = await readChecked(
		file,
		AVATAR_TYPES,
		AVATAR_MAX_BYTES,
	);
	const key = `avatars/${crypto.randomUUID()}`;
	await FILES.put(key, bytes, { httpMetadata: { contentType } });
	return key;
}

export async function servePublicFile(
	FILES: R2Bucket,
	key: string,
): Promise<Response> {
	const isPublic = /^(avatars|favicons)\/[a-f0-9-]+$/.test(key);
	const object = isPublic ? await FILES.get(key) : null;
	if (!object) return new Response("Not found", { status: 404 });
	return new Response(object.body, {
		headers: {
			"content-type":
				object.httpMetadata?.contentType ?? "application/octet-stream",
			"content-length": String(object.size),
			"cache-control": "public, max-age=31536000, immutable",
			"x-content-type-options": "nosniff",
		},
	});
}
