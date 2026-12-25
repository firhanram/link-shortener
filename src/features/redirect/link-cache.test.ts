import { describe, expect, it } from "vitest";
import type { SaveLinkInput } from "#/features/links/links.schema";
import {
	createLink,
	deleteLink,
	updateLink,
} from "#/features/links/links.server";
import { useBindings } from "#/test/bindings";
import { cacheLink, readCachedLink } from "./link-cache.server";
import { openLink } from "./open-link.server";
import type { ActiveLink } from "./redirect.server";

const NOW = Date.now();

const input = (overrides: Partial<SaveLinkInput> = {}): SaveLinkInput => ({
	slug: "gh",
	title: "GitHub",
	destination: { kind: "url", url: "https://github.com/firhan" },
	expiresAt: null,
	inBio: false,
	...overrides,
});

const link = (expiresAt: number | null): ActiveLink => ({
	id: "a",
	destination: { kind: "url", url: "https://example.com" },
	expiresAt,
});

describe("link cache", () => {
	const env = useBindings();
	const bindings = () => ({ ...env, VISITOR_HASH_SECRET: "secret" });
	const open = async (slug: string) => {
		const pending: Promise<unknown>[] = [];
		const response = await openLink(
			bindings(),
			new Request(`https://hello.test/${slug}`, {
				headers: { "user-agent": "curl/8" },
			}),
			slug,
			(promise) => pending.push(promise),
		);
		await Promise.all(pending);
		return response?.headers.get("location") ?? null;
	};
	const create = async (overrides?: Partial<SaveLinkInput>) => {
		const result = await createLink(env.DB, input(overrides), NOW);
		if (!result.ok) throw new Error(result.message);
		return result.id;
	};

	it("serves a link from the cache once D1 has been read", async () => {
		const id = await create();
		expect(await open("GH")).toBe("https://github.com/firhan");
		await env.DB.prepare("DELETE FROM links WHERE id = ?").bind(id).run();
		expect(await open("gh")).toBe("https://github.com/firhan");
	});

	it("forgets a link when it is edited or deleted", async () => {
		const id = await create();
		await open("gh");
		await updateLink(
			env,
			id,
			input({
				slug: "code",
				destination: { kind: "url", url: "https://x.com" },
			}),
			NOW,
		);
		expect(await open("gh")).toBeNull();
		expect(await open("code")).toBe("https://x.com");
		await deleteLink(env, id, NOW);
		expect(await open("code")).toBeNull();
	});

	it("never serves a link past its expiry", async () => {
		await cacheLink(env.LINK_CACHE, "soon", link(NOW + 30_000), NOW);
		expect(await readCachedLink(env.LINK_CACHE, "soon", NOW)).toBeNull();

		await cacheLink(env.LINK_CACHE, "later", link(NOW + 120_000), NOW);
		expect(await readCachedLink(env.LINK_CACHE, "later", NOW)).not.toBeNull();
		expect(
			await readCachedLink(env.LINK_CACHE, "later", NOW + 120_000),
		).toBeNull();
	});
});
