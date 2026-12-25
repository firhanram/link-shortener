import { readdirSync, readFileSync } from "node:fs";
import { afterAll, beforeAll, beforeEach } from "vitest";
import { getPlatformProxy } from "wrangler";

const TABLES = ["clicks", "bio_views", "bio_links", "links", "files"];

export function useBindings(): Pick<Env, "DB" | "FILES"> {
	const bindings = {} as Pick<Env, "DB" | "FILES">;
	let dispose = async () => {};

	beforeAll(async () => {
		const proxy = await getPlatformProxy<Env>({ persist: false });
		dispose = proxy.dispose;
		bindings.DB = proxy.env.DB;
		bindings.FILES = proxy.env.FILES;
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
			bindings.DB.prepare("UPDATE profile SET badges = '[]', socials = '[]'"),
		]);
	});

	afterAll(() => dispose());
	return bindings;
}
