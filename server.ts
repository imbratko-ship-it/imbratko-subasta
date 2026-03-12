import express from "express";
import { createServer as createViteServer } from "vite";
import { scrapeEntreRios } from "./src/scraper";

async function startServer() {
  const app = express();
  const PORT = 3000;

  // API routes FIRST
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  app.get("/api/test-scrape", async (req, res) => {
    try {
      console.log("Iniciando scraping de prueba...");
      const data = await scrapeEntreRios();
      res.json({ success: true, count: data.length, data });
    } catch (error) {
      console.error("Error en el scraping:", error);
      res.status(500).json({ success: false, error: "Error al realizar el scraping" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
