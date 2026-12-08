
import { handleCatalogRequest } from "./routes/catalog";
import { handlePurchaseRequest } from "./routes/purchase";

export default {
	async fetch(
		request: Request,
		env: Env
	): Promise<Response> {
		const url = new URL(request.url);

		if (request.method === "GET") {
			return handleCatalogRequest(request, env);
		}

		if (
			request.method === "POST" &&
			url.pathname === "/api/orders"
		) {
			return handlePurchaseRequest(request, env);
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
	}
} satisfies ExportedHandler<Env>;
