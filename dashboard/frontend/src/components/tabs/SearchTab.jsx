import { useState } from "react";
import { API_BASE } from "../../constants";

export default function SearchTab({ onOpen }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSearch = async () => {
    if (!query.trim()) return;

    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${API_BASE}/api/search`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        query: query,
      }),
    });


      if (!response.ok) {
        throw new Error("Failed to fetch search results");
      }

      const data = await response.json();

      setResults(data.results || []);
    } catch (err) {
      setError(err.message || "Search failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        background: "#fff",
        borderRadius: 16,
        padding: 20,
        marginTop: 12,
      }}
    >
      {/* Search Box */}
      <div
        style={{
          display: "flex",
          gap: 12,
          marginBottom: 20,
        }}
      >
        <input
          type="text"
          placeholder="Search meetings, mails..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleSearch();
          }}
          style={{
            flex: 1,
            padding: 12,
            borderRadius: 10,
            border: "1px solid #d1d5db",
            fontSize: 14,
          }}
        />

        <button
          onClick={handleSearch}
          style={{
            padding: "12px 20px",
            border: "none",
            borderRadius: 10,
            background: "#1c2240",
            color: "#fff",
            cursor: "pointer",
            fontWeight: 600,
          }}
        >
          Search
        </button>
      </div>

      {/* Loading */}
      {loading && <p>Searching...</p>}

      {/* Error */}
      {error && (
        <p style={{ color: "red", marginBottom: 12 }}>
          {error}
        </p>
      )}

      {/* Empty State */}
      {!loading && query && results.length === 0 && (
        <p style={{ color: "#6b7280" }}>
          No search results
        </p>
      )}

      {/* Results */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 12,
        }}
      >
        {results.map((item, index) => (
  <div
    key={item.id || index}
    onClick={() => onOpen(item, item.type || "search")}
    style={{
      border: "1px solid #e5e7eb",
      borderRadius: 12,
      padding: 16,
      background: "#f9fafb",
      cursor: "pointer",
    }}
  >
    {/* Header */}
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        marginBottom: 10,
        alignItems: "center",
      }}
    >
      <div
        style={{
          fontWeight: 600,
          fontSize: 15,
          color: "#111827",
        }}
      >
        Result #{index + 1}
      </div>

      <span
        style={{
          fontSize: 12,
          padding: "4px 8px",
          borderRadius: 20,
          background: "#e0e7ff",
          color: "#3730a3",
          textTransform: "capitalize",
        }}
      >
        {item.type}
      </span>
    </div>

    {/* Content */}
    <div
      style={{
        fontSize: 14,
        color: "#4b5563",
        lineHeight: 1.6,
        whiteSpace: "pre-wrap",
      }}
    >
     <div style={{ marginBottom: 10 }}>
    <strong>Subject:</strong> {item.subject}
  </div>

  <div>
    <strong>Description:</strong> {item.preview}
  </div>
      
    </div>
  </div>
))}
      </div>
    </div>
  );
}