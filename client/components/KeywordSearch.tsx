
interface KeywordSearchProps {
    query: string;
    onQueryChange: (value: string) => void;
    onSearch: () => void;
}

export default function KeywordSearch({
    query,
    onQueryChange,
    onSearch,
}: KeywordSearchProps) {
    return (
        <div className="search-container">
            <input
                type="search"
                placeholder="Search books by title or author..."
                value={query}
                onChange={(event) => onQueryChange(event.target.value)}
                onKeyDown={(event) => {
                    if (event.key === "Enter") onSearch();
                }}
            />

            <button onClick={onSearch}>
                Search
            </button>
        </div>
    );
}
