import { readdirSync, readFileSync } from "node:fs";
import { afterAll, beforeAll, beforeEach } from "vitest";
import { getPlatformProxy } from "wrangler";

const TABLES = ["clicks", "bio_views", "bio_links", "links", "files"];

export function useBindings(): Pick<Env, "DB" | "FILES" | "LINK_CACHE"> {
	const bindings = {} as Pick<Env, "DB" | "FILES" | "LINK_CACHE">;
	let dispose = async () => {};

	beforeAll(async () => {
		const proxy = await getPlatformProxy<Env>({ persist: false });
		dispose = proxy.dispose;
		bindings.DB = proxy.env.DB;
		bindings.FILES = proxy.env.FILES;
		bindings.LINK_CACHE = proxy.env.LINK_CACHE;
		const sql = readdirSync("migrations")
			.sort()
			.map((file) => readFileSync(`migrations/${file}`, "utf8"))
			.join("\n");
		const statements = sql
			.split(";")
			.map((statement) => statement.trim())
			.filter(Boolean);
		await bindings.DB.batch(
			statements.map((statement) => bindings.DB.prepare(statement)),
		);
	}, 30_000);

	beforeEach(async () => {
		await bindings.DB.batch([
			...TABLES.map((table) => bindings.DB.prepare(`DELETE FROM ${table}`)),
			bindings.DB.prepare(
				"UPDATE profile SET badges = '[]', socials = '[]', theme = 'default'",
			),
		]);
		const { keys } = await bindings.LINK_CACHE.list();
		await Promise.all(keys.map((key) => bindings.LINK_CACHE.delete(key.name)));
	});

	afterAll(() => dispose());
	return bindings;
}
