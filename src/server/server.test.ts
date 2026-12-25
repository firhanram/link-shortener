import { createLocalJWKSet, exportJWK, generateKeyPair, SignJWT } from "jose";
import { beforeAll, describe, expect, it } from "vitest";
import { hasValidAccessToken, isDashboardPath } from "./access.server";
import { deviceFrom, readVisit, visitorId } from "./visitor.server";

describe("hasValidAccessToken", () => {
	const config = { teamDomain: "team.example.com", audience: "aud-1" };
	let keys: ReturnType<typeof createLocalJWKSet>;
	let sign: (overrides?: {
		issuer?: string;
		audience?: string;
		expires?: string;
		key?: CryptoKey;
	}) => Promise<string>;

	beforeAll(async () => {
		const pair = await generateKeyPair("RS256");
		const jwk = await exportJWK(pair.publicKey);
		keys = createLocalJWKSet({ keys: [{ ...jwk, kid: "k", alg: "RS256" }] });
		sign = ({ issuer, audience, expires, key } = {}) =>
			new SignJWT({ email: "me@example.com" })
				.setProtectedHeader({ alg: "RS256", kid: "k" })
				.setIssuer(issuer ?? "https://team.example.com")
				.setAudience(audience ?? "aud-1")
				.setExpirationTime(expires ?? "1h")
				.sign(key ?? pair.privateKey);
	});

	const check = (token?: string, settings = config) =>
		hasValidAccessToken(
			new Request("https://example.com/dashboard", {
				headers: token ? { "cf-access-jwt-assertion": token } : {},
			}),
			settings,
			keys,
		);

	it("accepts a token from the right team and application", async () => {
		expect(await check(await sign())).toBe(true);
	});
	it("rejects everything else", async () => {
		const other = await generateKeyPair("RS256");
		expect(await check()).toBe(false);
		expect(await check("nonsense")).toBe(false);
		expect(await check(await sign({ audience: "aud-2" }))).toBe(false);
		expect(await check(await sign({ issuer: "https://evil.dev" }))).toBe(false);
		expect(await check(await sign({ expires: "-1h" }))).toBe(false);
		expect(await check(await sign({ key: other.privateKey }))).toBe(false);
	});
	it("rejects valid tokens while the settings are empty", async () => {
		const token = await sign();
		expect(await check(token, { teamDomain: "", audience: "" })).toBe(false);
		expect(await check(token, { ...config, audience: "" })).toBe(false);
	});
});

describe("isDashboardPath", () => {
	it.each([
		"/dashboard",
		"/dashboard/bio",
		"/Dashboard",
		"/%64ashboard",
		"//dashboard",
		"/dashboard/_serverFn/x",
		"/%",
	])("guards %s", (path) => {
		expect(isDashboardPath(path)).toBe(true);
	});
	it.each(["/", "/gh", "/dashboards", "/files/x"])("leaves %s", (path) => {
		expect(isDashboardPath(path)).toBe(false);
	});
});

describe("readVisit", () => {
	const PHONE =
		"Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Mobile/15E148";
	const visit = (
		headers: Record<string, string> = {},
		method = "GET",
		path = "/gh",
	) =>
		readVisit(
			new Request(`https://hello.example.com${path}`, {
				method,
				headers: { "user-agent": PHONE, ...headers },
			}),
		);

	it("tells direct, bio and outside clicks apart", () => {
		expect(visit()).toMatchObject({
			counts: true,
			viaBio: false,
			source: null,
			device: "mobile",
		});
		expect(visit({ referer: "https://hello.example.com/" })).toMatchObject({
			viaBio: true,
			source: null,
		});
		expect(visit({ referer: "https://www.github.com/a" })).toMatchObject({
			viaBio: false,
			source: "github.com",
		});
	});
	it.each([
		["/gh", "https://lnkd.in/", "lnkd.in"],
		["/gh", "android-app://com.linkedin.android/", "com.linkedin.android"],
		["/gh?from=LinkedIn", null, "linkedin"],
		["/gh?utm_source=chatgpt.com", "https://www.google.com/", "chatgpt.com"],
		["/gh?from=<b>", "https://www.google.com/", "google.com"],
		["/gh?bio_from=linkedin", "https://hello.example.com/", "linkedin"],
		["/gh?bio_from=linkedin", null, null],
	])("reads the source of %s from %s", (path, referer, source) => {
		const headers: Record<string, string> = referer ? { referer } : {};
		expect(visit(headers, "GET", path).source).toBe(source);
	});
	it("falls back to the app whose browser opened the link", () => {
		const app = { "user-agent": `${PHONE} [LinkedInApp]/9.31` };
		expect(visit(app)).toMatchObject({ counts: true, source: "linkedin" });
		expect(visit({ ...app, referer: "https://dev.to/a" }).source).toBe(
			"dev.to",
		);
	});
	it("doesn't count the owner, bots, prefetches or HEAD", () => {
		expect(
			visit({ referer: "https://hello.example.com/dashboard" }).counts,
		).toBe(false);
		expect(visit({ "user-agent": "Slackbot 1.0" }).counts).toBe(false);
		expect(visit({ "sec-purpose": "prefetch" }).counts).toBe(false);
		expect(visit({}, "HEAD").counts).toBe(false);
	});
	it("names devices", () => {
		expect(deviceFrom("Mozilla/5.0 (Macintosh)")).toBe("desktop");
		expect(deviceFrom("Mozilla/5.0 (iPad)")).toBe("tablet");
	});
});

describe("visitorId", () => {
	const request = (ip: string) =>
		new Request("https://example.com", {
			headers: { "cf-connecting-ip": ip, "user-agent": "x" },
		});
	it("is stable per visitor and never holds the address", async () => {
		const first = await visitorId(request("1.2.3.4"), "secret");
		expect(first).toBe(await visitorId(request("1.2.3.4"), "secret"));
		expect(first).not.toBe(await visitorId(request("1.2.3.5"), "secret"));
		expect(first).not.toContain("1.2.3.4");
		expect(await visitorId(request("1.2.3.4"), undefined)).toBeNull();
	});
});
