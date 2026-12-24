import { createRemoteJWKSet, type JWTVerifyGetKey, jwtVerify } from "jose";

export type AccessConfig = { teamDomain: string; audience: string };

const keySets = new Map<string, JWTVerifyGetKey>();

function keySetFor(teamDomain: string): JWTVerifyGetKey {
	const existing = keySets.get(teamDomain);
	if (existing) return existing;
	const keySet = createRemoteJWKSet(
		new URL(`https://${teamDomain}/cdn-cgi/access/certs`),
	);
	keySets.set(teamDomain, keySet);
	return keySet;
}

export async function hasValidAccessToken(
	request: Request,
	config: AccessConfig,
	keys?: JWTVerifyGetKey,
): Promise<boolean> {
	const token = request.headers.get("cf-access-jwt-assertion");
	if (!token || !config.teamDomain || !config.audience) return false;
	try {
		await jwtVerify(token, keys ?? keySetFor(config.teamDomain), {
			issuer: `https://${config.teamDomain}`,
			audience: config.audience,
			algorithms: ["RS256"],
		});
		return true;
	} catch {
		return false;
	}
}

export function isDashboardPath(pathname: string): boolean {
	let path = pathname;
	try {
		path = decodeURIComponent(pathname);
	} catch {
		return true;
	}
	return /^\/+dashboard(\/|$)/i.test(path);
}
