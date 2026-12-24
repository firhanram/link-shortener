import { defineConfig } from "vitest/config";

// Separate from vite.config.ts because the Cloudflare plugin can't start
// inside Vitest.
export default defineConfig({
	resolve: { tsconfigPaths: true },
	test: { include: ["src/**/*.test.{ts,tsx}"] },
});
