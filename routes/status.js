import { Router } from "express";

const router = Router();

// GET /api/status
// Proxies an external status page API.
// For v1 we return a hardcoded stub; swap the TODO block for a real fetch later.
router.get("/", async (_req, res) => {
  try {
    // TODO: replace stub with a real call, e.g.:
    // const response = await fetch("https://www.githubstatus.com/api/v2/summary.json");
    // const data = await response.json();

    const stub = {
      page: { name: "Acme Platform", url: "https://status.example.com" },
      status: { indicator: "none", description: "All Systems Operational" },
      incidents: [], // populate from real API
    };

    res.json(stub);
  } catch (err) {
    res
      .status(502)
      .json({ error: "Could not reach status API", detail: err.message });
  }
});

export default router;
