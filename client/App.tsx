
import { useEffect, useState } from "react";
import {
    getBooks,
    getCategories,
    searchBooks,
    semanticSearchBooks,
    getBook,
} from "./api";
import type { Book, Category } from "./types";
import BookCatalog from "./components/BookCatalog";
import KeywordSearch from "./components/KeywordSearch";
import BookDetail from "./components/BookDetail";
import PurchaseForm from "./components/PurchaseForm";
import RecommendationPanel from "./components/RecommendationPanel";
import CourseTextbooks from "./components/CourseTextbooks";

type SearchMode = "keyword" | "semantic";

export default function App() {
    const [books, setBooks] = useState<Book[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [selectedBook, setSelectedBook] = useState<Book | null>(null);
    const [query, setQuery] = useState("");
    const [searchMode, setSearchMode] = useState<SearchMode>("keyword");
    const [activeCategory, setActiveCategory] = useState("All");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        async function loadData() {
            try {
                const [bookData, categoryData] = await Promise.all([
                    getBooks(),
                    getCategories(),
                ]);
                setBooks(bookData);
                setCategories(categoryData);
            } catch {
                setError("Unable to load the bookstore. Please try again.");
            } finally {
                setLoading(false);
            }
        }

        loadData();
    }, []);

    async function handleSearch() {
        setLoading(true);
        setError(null);
        setSelectedBook(null);
        setActiveCategory("All");

        try {
            const trimmedQuery = query.trim();

            let results: Book[];

            if (!trimmedQuery) {
                results = await getBooks();
            } else if (searchMode === "semantic") {
                results = await semanticSearchBooks(trimmedQuery);
            } else {
                results = await searchBooks(trimmedQuery);
            }

            setBooks(results);
        } catch {
            setError("Search failed. Please try again.");
        } finally {
            setLoading(false);
        }
    }

    async function handleSelectBook(id: number) {
        setLoading(true);
        setError(null);

        try {
            const book = await getBook(id);
            setSelectedBook(book);
        } catch {
            setError("Unable to load book details.");
        } finally {
            setLoading(false);
        }
    }

    async function handlePurchaseSuccess() {
        if (!selectedBook) return;

        try {
            const updatedBook = await getBook(selectedBook.id);

            setSelectedBook(updatedBook);

            setBooks((currentBooks) =>
                currentBooks.map((book) =>
                    book.id === updatedBook.id ? updatedBook : book
                )
            );
        } catch {
            setError("Purchase completed, but inventory refresh failed.");
        }
    }

    const displayedBooks =
        activeCategory === "All"
            ? books
            : books.filter((book) => book.category === activeCategory);

    return (
        <div className="app">
            <header className="site-header">
                <div className="header-content">
                    <h1>BOOKSTORE</h1>
                    <span>Discover your next great read.</span>
                </div>
            </header>

            <main className="main-content">
                {selectedBook ? (
                    <>
                        <BookDetail
                            book={selectedBook}
                            onClose={() => setSelectedBook(null)}
                        />

                        <PurchaseForm
                            book={selectedBook}
                            onPurchaseSuccess={handlePurchaseSuccess}
                        />
                    </>
                ) : (
                    <>
                        <section className="hero">
                            <p className="eyebrow">WELCOME TO OUR BOOKSTORE</p>
                            <h2>Find your next favorite book.</h2>
                            <p>
                                Explore our collection of books across different subjects.
                            </p>
                        </section>

                        <CourseTextbooks onSelectBook={handleSelectBook} />

                        <KeywordSearch
                            query={query}
                            onQueryChange={setQuery}
                            searchMode={searchMode}
                            onSearchModeChange={setSearchMode}
                            onSearch={handleSearch}
                        />

                        <RecommendationPanel />

                        <section className="catalog-section">
                            <div className="catalog-heading">
                                <h2>Our Collection</h2>
                                <span>{displayedBooks.length} books</span>
                            </div>

                            <div className="category-filter">
                                <button
                                    className={activeCategory === "All" ? "active" : ""}
                                    onClick={() => setActiveCategory("All")}
                                >
                                    All Books
                                </button>

                                {categories.map((category) => (
                                    <button
                                        key={category.id}
                                        className={
                                            activeCategory === category.name ? "active" : ""
                                        }
                                        onClick={() => setActiveCategory(category.name)}
                                    >
                                        {category.name}
                                    </button>
                                ))}
                            </div>

                            <BookCatalog
                                books={displayedBooks}
                                loading={loading}
                                error={error}
                                onSelectBook={handleSelectBook}
                            />
                        </section>
                    </>
                )}
            </main>

            <footer className="site-footer">
                <p>Online Bookstore · 2026</p>
            </footer>
        </div>
    );
}
