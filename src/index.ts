
import { handleCatalogRequest } from "./routes/catalog";
import { handleCourseRequest } from "./routes/courses";
import { handlePurchaseRequest } from "./routes/purchase";
import { handleOrderStatusRequest } from "./routes/order-status";
import { handleRecommendations } from "./routes/recommendations";
import { processOrderEvent } from "./services/events";
import { drainOutbox } from "./services/outbox";
import { semanticSearch } from "./services/semantic-search";

export default {
	async fetch(
		request: Request,
		env: Env,
		ctx: ExecutionContext
	): Promise<Response> {
		const url = new URL(request.url);

		// GET /api/orders/:id/status
		const statusMatch = url.pathname.match(
			/^\/api\/orders\/(\d+)\/status$/
		);

		if (request.method === "GET" && statusMatch) {
			const orderId = Number(statusMatch[1]);

			if (!Number.isSafeInteger(orderId) || orderId <= 0) {
				return Response.json(
					{
						error: {
							code: "ORDER_NOT_FOUND",
							message: "Order not found."
						}
					},
					{
						status: 404,
						headers: { "Cache-Control": "no-store" }
					}
				);
			}

			return handleOrderStatusRequest(request, env, orderId);
		}

		// GET /api/books/semantic-search?q=...
		if (
			request.method === "GET" &&
			url.pathname === "/api/books/semantic-search"
		) {
			const query = url.searchParams.get("q");

			if (!query || !query.trim() || query.length > 200) {
				return Response.json(
					{
						error: {
							code: "INVALID_INPUT",
							message: "A search query of 1-200 characters is required."
						}
					},
					{ status: 400 }
				);
			}

			try {
				const result = await semanticSearch(env, query);
				return Response.json(result);
			} catch (error) {
				if (
					error instanceof Error &&
					error.message === "INVALID_QUERY"
				) {
					return Response.json(
						{
							error: {
								code: "INVALID_INPUT",
								message: "Invalid search query."
							}
						},
						{ status: 400 }
					);
				}

				console.error("Semantic search failed: - index.ts:82", error);

				return Response.json(
					{
						error: {
							code: "INTERNAL_ERROR",
							message: "Semantic search is temporarily unavailable."
						}
					},
					{ status: 500 }
				);
			}
		}

		// POST /api/recommendations
		if (
			request.method === "POST" &&
			url.pathname === "/api/recommendations"
		) {
			return handleRecommendations(request, env);
		}

		// University textbook store endpoints
        if (
            request.method === "GET" &&
            url.pathname.startsWith("/api/courses")
        ) {
            return handleCourseRequest(request, env);
        }

        // Other GET catalog endpoints
		if (request.method === "GET") {
			return handleCatalogRequest(request, env);
		}

		// POST /api/orders
		if (
			request.method === "POST" &&
			url.pathname === "/api/orders"
		) {
			return handlePurchaseRequest(request, env, ctx);
		}

		return Response.json(
			{
				error: {
					code: "METHOD_NOT_ALLOWED",
					message: "HTTP method not allowed."
				}
			},
			{ status: 405 }
		);
	},

	async queue(
		batch: MessageBatch<{ eventId: number }>,
		env: Env
	): Promise<void> {
		if (env.WRITES_ENABLED !== "true") {
			for (const message of batch.messages) {
				message.retry();
			}
			return;
		}

		for (const message of batch.messages) {
			try {
				await processOrderEvent(env, message.body.eventId);
				message.ack();
			} catch (error) {
				console.error("Order event processing failed: - index.ts:144", error);
				message.retry();
			}
		}
	},

	async scheduled(
		controller: ScheduledController,
		env: Env,
		ctx: ExecutionContext
	): Promise<void> {
		if (env.WRITES_ENABLED !== "true") {
			return;
		}

		ctx.waitUntil(drainOutbox(env));
	}
} satisfies ExportedHandler<Env, { eventId: number }>;
