
import { handleCatalogRequest } from "./routes/catalog";

export default {
	async fetch(
		request: Request,
		env: Env
	): Promise<Response> {
		if (request.method !== "GET") {
			return Response.json(
				{
					error: {
						code: "METHOD_NOT_ALLOWED",
						message: "Only GET requests are supported."
					}
				},
				{ status: 405 }
			);
		}

		return handleCatalogRequest(request, env);
	}
} satisfies ExportedHandler<Env>;
