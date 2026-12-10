
interface KeywordSearchProps {
    query: string;
    onQueryChange: (value: string) => void;
    searchMode: "keyword" | "semantic";
    onSearchModeChange: (value: "keyword" | "semantic") => void;
    onSearch: () => void;
}

export default function KeywordSearch({
    query,
    onQueryChange,
    searchMode,
    onSearchModeChange,
    onSearch,
}: KeywordSearchProps) {
    return (
        <div className="search-container">
            <select
                value={searchMode}
                onChange={(event) =>
                    onSearchModeChange(
                        event.target.value as "keyword" | "semantic"
                    )
                }
                aria-label="Search mode"
            >
                <option value="keyword">Keyword Search</option>
                <option value="semantic">Semantic Search</option>
            </select>

            <input
                type="search"
                placeholder={
                    searchMode === "semantic"
                        ? "Describe the kind of book you are looking for..."
                        : "Search books by title or author..."
                }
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
