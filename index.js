import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import ticketRoutes from "./routes/tickets.js";
import statusRoutes from "./routes/status.js";
import kbRoutes from "./routes/kb.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// ── Middleware ────────────────────────────────────────────────
app.use(cors({ origin: "http://localhost:5173" })); // Vite dev server
app.use(express.json());

// ── Routes ───────────────────────────────────────────────────
app.use("/api/tickets", ticketRoutes);
app.use("/api/status", statusRoutes);
app.use("/api/kb", kbRoutes);

// ── Health check ─────────────────────────────────────────────
app.get("/health", (_req, res) => res.json({ status: "ok" }));

// ── Start ─────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`🚀  Server running on http://localhost:${PORT}`);
});
