import { useEffect, useState } from "react";

const INDICATOR_COLOR = {
  none: "green",
  minor: "orange",
  major: "red",
  critical: "darkred",
};

// Fetches platform status from GET /api/status on mount
export default function StatusBanner() {
  const [status, setStatus] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch("/api/status")
      .then((r) => r.json())
      .then(setStatus)
      .catch(() => setError("Could not load platform status"));
  }, []);

  if (error) return <p style={{ color: "red" }}>{error}</p>;
  if (!status) return <p>Loading platform status…</p>;

  const { indicator, description } = status.status;
  const color = INDICATOR_COLOR[indicator] ?? "gray";

  return (
    <div
      style={{
        padding: "8px 16px",
        borderLeft: `4px solid ${color}`,
        background: "#f9f9f9",
      }}
    >
      <strong style={{ color }}>● {status.page.name}</strong> — {description}
      {status.incidents.length > 0 && (
        <ul>
          {status.incidents.map((inc) => (
            <li key={inc.id}>{inc.name}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
