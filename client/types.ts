
export interface Book {
    id: number;
    title: string;
    author: string;
    description?: string;
    priceCents: number;
    stock: number;
    category: string;
}

export interface Category {
    id: number;
    name: string;
}

export interface BooksResponse {
    books: Book[];
}

export interface CategoriesResponse {
    categories: Category[];
}

export interface BookResponse {
    book: Book;
}

export interface ApiError {
    error: {
        code: string;
        message: string;
    };
}
