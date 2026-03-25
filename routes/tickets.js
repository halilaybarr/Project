import { Router } from "express";

const router = Router();

// In-memory store for v1 – swap for a real DB later
let tickets = [];

// GET  /api/tickets
router.get("/", (_req, res) => {
  res.json(tickets);
});

// POST /api/tickets
router.post("/", (req, res) => {
  const { customerName, product, description, priority } = req.body;

  // TODO: validate required fields
  const ticket = {
    id: Date.now(),
    customerName,
    product,
    description,
    priority: priority ?? "medium",
    createdAt: new Date().toISOString(),
    savedResponse: null,
  };

  tickets.push(ticket);
  res.status(201).json(ticket);
});

// PATCH /api/tickets/:id/response  – save a macro/response to a ticket
router.patch("/:id/response", (req, res) => {
  const { id } = req.params;
  const { response } = req.body;

  const ticket = tickets.find((t) => t.id === Number(id));
  if (!ticket) return res.status(404).json({ error: "Ticket not found" });

  ticket.savedResponse = response;
  res.json(ticket);
});

// DELETE /api/tickets/:id
router.delete("/:id", (req, res) => {
  const { id } = req.params;
  tickets = tickets.filter((t) => t.id !== Number(id));
  res.status(204).send();
});

export default router;
