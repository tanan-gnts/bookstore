
import type { Book } from "../types";

interface BookCardProps {
    book: Book;
    onSelect: (id: number) => void;
}

export default function BookCard({
    book,
    onSelect,
}: BookCardProps) {
    return (
        <article className="book-card">
            <div className="book-cover">
                <span>BOOK</span>
            </div>

            <div className="book-info">
                <span className="book-category">
                    {book.category}
                </span>

                <h3>{book.title}</h3>
                <p className="book-author">by {book.author}</p>

                <div className="book-card-footer">
                    <strong>
                        ${(book.priceCents / 100).toFixed(2)}
                    </strong>

                    <button onClick={() => onSelect(book.id)}>
                        View Details
                    </button>
                </div>

                <p className="stock">
                    {book.stock > 0
                        ? `${book.stock} in stock`
                        : "Out of stock"}
                </p>
            </div>
        </article>
    );
}
