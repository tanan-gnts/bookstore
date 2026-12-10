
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

export type BookRecommendation = {
    id: number;
    title: string;
    author: string;
    description: string;
    price_cents: number;
    stock: number;
    reason: string;
};

export type RecommendationsResponse = {
    recommendations: BookRecommendation[];
    message?: string;
};

async function request<T>(url: string): Promise<T> {
    const response = await fetch(url);

    if (!response.ok) {
        throw new Error(`Request failed: ${response.status}`);
    }

    return response.json() as Promise<T>;
}

export type Course = {
    id: number;
    code: string;
    name: string;
};

export async function getCourses(): Promise<Course[]> {
    const data = await request<{ courses: Course[] }>(
        `${API_BASE}/courses`
    );
    return data.courses;
}

export async function getCourseBooks(courseId: number): Promise<Book[]> {
    const data = await request<BooksResponse>(
        `${API_BASE}/courses/${courseId}/books`
    );
    return data.books;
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

export async function semanticSearchBooks(query: string): Promise<Book[]> {
    const data = await request<BooksResponse>(
        `${API_BASE}/books/semantic-search?q=${encodeURIComponent(query)}`
    );
    return data.books;
}

export async function getBook(id: number): Promise<Book> {
    const data = await request<BookResponse>(
        `${API_BASE}/books/${id}`
    );
    return data.book;
}

export async function getRecommendations(
    query: string
): Promise<RecommendationsResponse> {
    const response = await fetch(`${API_BASE}/recommendations`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({ query }),
    });

    const data = await response.json();

    if (!response.ok) {
        const error = data as ApiError;

        throw new ApiRequestError(
            error.error?.message ?? "Could not retrieve recommendations.",
            response.status,
            error.error?.code ?? "UNKNOWN_ERROR"
        );
    }

    return data as RecommendationsResponse;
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

export async function getOrderStatus(
    orderId: number,
    requestKey: string
): Promise<{ status: "pending" | "processed" }> {
    const response = await fetch(
        `${API_BASE}/orders/${orderId}/status`,
        {
            method: "GET",
            headers: {
                "X-Request-Key": requestKey,
            },
            cache: "no-store",
        }
    );

    const data = await response.json();

    if (!response.ok) {
        const error = data as ApiError;

        throw new ApiRequestError(
            error.error?.message ?? "Could not retrieve order status.",
            response.status,
            error.error?.code ?? "UNKNOWN_ERROR"
        );
    }

    return data as { status: "pending" | "processed" };
}
