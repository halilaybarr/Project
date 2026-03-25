import { useState } from "react";

// Lets the agent compose and save a response template against an open ticket
export default function ResponsePanel({ ticket }) {
  const [response, setResponse] = useState(
    `Hi ${ticket.customerName},\n\nThank you for reaching out about ${ticket.product}.\n\n[Your response here]\n\nBest,\nSupport Team`,
  );
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  async function handleSave() {
    setSaving(true);
    try {
      await fetch(`/api/tickets/${ticket.id}/response`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ response }),
      });
      setSaved(true);
    } catch {
      alert("Failed to save response");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div style={{ marginTop: 24 }}>
      <h3>✍️ Response Template</h3>
      <textarea
        rows={8}
        style={{ width: "100%" }}
        value={response}
        onChange={(e) => {
          setResponse(e.target.value);
          setSaved(false);
        }}
      />
      <button onClick={handleSave} disabled={saving || saved}>
        {saved ? "✅ Saved" : saving ? "Saving…" : "Save Response"}
      </button>
    </div>
  );
}
