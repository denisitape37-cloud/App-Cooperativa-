import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";

const db = new Database("recycling.db");

// Initialize database
db.exec(`
  CREATE TABLE IF NOT EXISTS deposits (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    latitude REAL NOT NULL,
    longitude REAL NOT NULL,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.get("/api/deposits", (req, res) => {
    try {
      const deposits = db.prepare("SELECT * FROM deposits").all();
      res.json(deposits);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch deposits" });
    }
  });

  app.post("/api/deposits", (req, res) => {
    const { latitude, longitude } = req.body;

    if (!latitude || !longitude) {
      return res.status(400).json({ error: "Latitude and longitude are required" });
    }

    // Check for nearby deposits (approx. 10 meters)
    // 0.0001 degrees is roughly 11 meters
    const radius = 0.0001;
    const existing = db.prepare(`
      SELECT id FROM deposits 
      WHERE ABS(latitude - ?) < ? 
      AND ABS(longitude - ?) < ?
      LIMIT 1
    `).get(latitude, radius, longitude, radius);

    if (existing) {
      return res.status(409).json({ error: "A deposit already exists in this location" });
    }

    try {
      const info = db.prepare("INSERT INTO deposits (latitude, longitude) VALUES (?, ?)").run(latitude, longitude);
      res.status(201).json({ id: info.lastInsertRowid, latitude, longitude });
    } catch (error) {
      res.status(500).json({ error: "Failed to save deposit" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(process.cwd(), "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(process.cwd(), "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
