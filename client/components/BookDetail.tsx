
import type { Book } from "../types";

interface BookDetailProps {
    book: Book;
    onClose: () => void;
}

export default function BookDetail({
    book,
    onClose,
}: BookDetailProps) {
    return (
        <section className="book-detail">
            <button className="back-button" onClick={onClose}>
                ← Back to catalog
            </button>

            <div className="detail-content">
                <div className="detail-cover">
                    <span>BOOK</span>
                </div>

                <div className="detail-info">
                    <span className="book-category">
                        {book.category}
                    </span>

                    <h2>{book.title}</h2>
                    <p className="book-author">by {book.author}</p>

                    <p className="description">
                        {book.description || "No description available."}
                    </p>

                    <h3>${(book.priceCents / 100).toFixed(2)}</h3>

                    <p>
                        Availability:{" "}
                        {book.stock > 0
                            ? `${book.stock} copies available`
                            : "Out of stock"}
                    </p>
                </div>
            </div>
        </section>
    );
}
