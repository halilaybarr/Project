import { Router } from "express";
import { readFileSync } from "fs";
import { fileURLToPath } from "url";
import path from "path";

const router = Router();

// Load the seed KB once at startup
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const kb = JSON.parse(
  readFileSync(path.join(__dirname, "../data/knowledgeBase.json"), "utf-8"),
);

// GET /api/kb?q=search+terms
// Naive keyword search – swap for Algolia / Typesense later
router.get("/", (req, res) => {
  const query = (req.query.q ?? "").toLowerCase().trim();

  if (!query) return res.json([]);

  const results = kb.articles
    .filter((article) => {
      const haystack =
        `${article.title} ${article.tags.join(" ")}`.toLowerCase();
      return query.split(" ").some((word) => haystack.includes(word));
    })
    .slice(0, 3); // return max 3 results

  res.json(results);
});

export default router;
