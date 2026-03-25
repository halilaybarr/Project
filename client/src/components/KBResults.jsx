import { useEffect, useState } from "react";

// Searches the knowledge base for articles relevant to the ticket description
export default function KBResults({ query }) {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!query) return;

    setLoading(true);
    fetch(`/api/kb?q=${encodeURIComponent(query)}`)
      .then((r) => r.json())
      .then((data) => setArticles(data))
      .finally(() => setLoading(false));
  }, [query]);

  if (loading) return <p>Searching knowledge base…</p>;
  if (!articles.length) return <p>No KB articles matched.</p>;

  return (
    <div>
      <h3>📚 Suggested Articles</h3>
      <ul>
        {articles.map((a) => (
          <li key={a.id}>
            <a href={a.url} target="_blank" rel="noreferrer">
              {a.title}
            </a>
            <p
              style={{
                margin: "2px 0 8px",
                fontSize: "0.875rem",
                color: "#555",
              }}
            >
              {a.summary}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}
