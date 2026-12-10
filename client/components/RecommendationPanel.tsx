
import { useState } from "react";
import {
    getRecommendations,
    type BookRecommendation
} from "../api";

export default function RecommendationPanel() {
    const [query, setQuery] = useState("");
    const [recommendations, setRecommendations] = useState<BookRecommendation[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [searched, setSearched] = useState(false);

    async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();

        const trimmedQuery = query.trim();

        if (!trimmedQuery || loading) {
            return;
        }

        setLoading(true);
        setError("");
        setSearched(false);
        setRecommendations([]);

        try {
            const result = await getRecommendations(trimmedQuery);
            setRecommendations(result.recommendations);
            setSearched(true);
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Unable to load recommendations."
            );
        } finally {
            setLoading(false);
        }
    }

    return (
        <section className="recommendation-panel">
            <h2>AI Book Recommendations</h2>
            <p>
                Describe what you are interested in, and discover books
                selected from our catalogue.
            </p>

            <form onSubmit={handleSubmit}>
                <input
                    type="text"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="e.g. Books about artificial intelligence"
                    maxLength={500}
                    disabled={loading}
                    required
                />

                <button
                    type="submit"
                    disabled={loading || !query.trim()}
                >
                    {loading ? "Finding books..." : "Get recommendations"}
                </button>
            </form>

            {loading && (
                <p role="status">Searching the catalogue and generating recommendations...</p>
            )}

            {error && (
                <p role="alert" className="recommendation-error">
                    {error}
                </p>
            )}

            {searched && recommendations.length === 0 && (
                <p>
                    No matching books were found. Try describing your interests differently.
                </p>
            )}

            {recommendations.length > 0 && (
                <div className="recommendation-results">
                    {recommendations.map((book) => (
                        <article
                            key={book.id}
                            className="recommendation-card"
                        >
                            <h3>{book.title}</h3>

                            <p>By {book.author}</p>

                            <p>{book.description}</p>

                            <p>
                                <strong>Why we recommend it:</strong>{" "}
                                {book.reason}
                            </p>

                            <p>
                                Price: {(book.price_cents / 100).toLocaleString()}
                            </p>

                            <p>
                                Stock: {book.stock > 0
                                    ? `${book.stock} available`
                                    : "Out of stock"}
                            </p>
                        </article>
                    ))}
                </div>
            )}
        </section>
    );
}
