import { useState } from "react";

// Submits a new ticket to POST /api/tickets and surfaces it to the parent
export default function TicketForm({ onTicketCreated }) {
  const [form, setForm] = useState({
    customerName: "",
    product: "",
    description: "",
    priority: "medium",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  function handleChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      if (!res.ok) throw new Error("Failed to create ticket");

      const ticket = await res.json();
      onTicketCreated(ticket);
      // TODO: reset form or show success state
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <h2>Create Ticket</h2>

      <label>
        Customer Name
        <input
          name="customerName"
          value={form.customerName}
          onChange={handleChange}
          required
        />
      </label>

      <label>
        Product
        <input
          name="product"
          value={form.product}
          onChange={handleChange}
          required
        />
      </label>

      <label>
        Issue Description
        <textarea
          name="description"
          value={form.description}
          onChange={handleChange}
          required
          rows={4}
        />
      </label>

      <label>
        Priority
        <select name="priority" value={form.priority} onChange={handleChange}>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
          <option value="critical">Critical</option>
        </select>
      </label>

      {error && <p style={{ color: "red" }}>{error}</p>}

      <button type="submit" disabled={loading}>
        {loading ? "Submitting…" : "Submit Ticket"}
      </button>
    </form>
  );
}
