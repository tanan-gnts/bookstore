
import type {
    Book,
    BooksResponse,
    CategoriesResponse,
    Category,
    BookResponse,
} from "./types";

const API_BASE = "/api";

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
