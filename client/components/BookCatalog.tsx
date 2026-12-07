
import type { Book } from "../types";
import BookCard from "./BookCard";

interface BookCatalogProps {
    books: Book[];
    loading: boolean;
    error: string | null;
    onSelectBook: (id: number) => void;
}

export default function BookCatalog({
    books,
    loading,
    error,
    onSelectBook,
}: BookCatalogProps) {
    if (loading) {
        return <p className="status-message">Loading books...</p>;
    }

    if (error) {
        return <p className="error-message">{error}</p>;
    }

    if (books.length === 0) {
        return <p className="status-message">No books found.</p>;
    }

    return (
        <div className="book-grid">
            {books.map((book) => (
                <BookCard
                    key={book.id}
                    book={book}
                    onSelect={onSelectBook}
                />
            ))}
        </div>
    );
}
