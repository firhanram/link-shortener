import { createCsrfMiddleware, createStart } from "@tanstack/react-start";
import { guardDashboardPages } from "./server/access";

const csrf = createCsrfMiddleware({
	filter: (context) => context.handlerType === "serverFn",
});

export const startInstance = createStart(() => ({
	requestMiddleware: [csrf, guardDashboardPages],
}));
