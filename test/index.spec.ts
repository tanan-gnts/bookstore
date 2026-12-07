
import { describe, it, expect } from "vitest";
import { SELF } from "cloudflare:test";

describe("Bookstore API", () => {
	it("returns database health status", async () => {
		const response = await SELF.fetch(
			"https://example.com/api/health"
		);

		expect(response.status).toBe(200);
		expect(await response.json()).toEqual({
			status: "ok",
			database: "connected",
		});
	});

	it("rejects an empty search query", async () => {
		const response = await SELF.fetch(
			"https://example.com/api/books/search?q="
		);

		expect(response.status).toBe(400);

		const data = await response.json() as {
			error: { code: string };
		};

		expect(data.error.code).toBe("INVALID_INPUT");
	});

	it("rejects unsupported HTTP methods", async () => {
		const response = await SELF.fetch(
			"https://example.com/api/books",
			{ method: "POST" }
		);

		expect(response.status).toBe(405);
	});
});
