import type {
    Book,
    BooksResponse,
    CategoriesResponse,
    Category,
    BookResponse,
    PurchaseInput,
    PurchaseResponse,
    ApiError,
} from "./types";

const API_BASE = "/api";

export class ApiRequestError extends Error {
    status: number;
    code: string;

    constructor(message: string, status: number, code: string) {
        super(message);
        this.name = "ApiRequestError";
        this.status = status;
        this.code = code;
    }
}

async function request<T>(url: string): Promise<T> {
    const response = await fetch(url);

    if (!response.ok) {
        throw new Error(`Request failed: ${response.status}`);
    }

    return response.json() as Promise<T>;
}

export async function getBooks(): Promise<Book[]> {
    const data = await request<BooksResponse>(
        `${API_BASE}/books`
    );
    return data.books;
}

export async function getCategories(): Promise<Category[]> {
    const data = await request<CategoriesResponse>(
        `${API_BASE}/categories`
    );
    return data.categories;
}

export async function searchBooks(query: string): Promise<Book[]> {
    const data = await request<BooksResponse>(
        `${API_BASE}/books/search?q=${encodeURIComponent(query)}`
    );
    return data.books;
}

export async function getBook(id: number): Promise<Book> {
    const data = await request<BookResponse>(
        `${API_BASE}/books/${id}`
    );
    return data.book;
}

export async function purchaseBook(
    input: PurchaseInput
): Promise<PurchaseResponse> {
    const response = await fetch(`${API_BASE}/orders`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(input),
    });

    const data = await response.json();

    if (!response.ok) {
        const error = data as ApiError;

        throw new ApiRequestError(
            error.error?.message ?? "Purchase failed.",
            response.status,
            error.error?.code ?? "UNKNOWN_ERROR"
        );
    }

    return data as PurchaseResponse;
}