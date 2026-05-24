import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { TranslationPipeline } from "./src/services/TranslationPipeline";
import { MangaProfile } from "./src/services/MangaProfile";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;
  const LAMA_PORT = 5001;

  app.use(express.json());

  // Project-level context store (In-memory for demo)
  const projectProfiles: Record<string, MangaProfile> = {};

  // API Routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", version: "1.2.0-obsidian" });
  });

  app.post("/api/translate-page", async (req, res) => {
    const { projectId, imageUrl, pageNumber, glossary } = req.body;
    
    // 1. Get or create profile (Chapter-level context)
    if (!projectProfiles[projectId]) {
      console.log(`[INIT] Creating new MangaProfile for Project ${projectId}`);
      projectProfiles[projectId] = new MangaProfile(glossary || []);
    }
    const profile = projectProfiles[projectId];

    // 2. Run Pipeline
    const pipeline = new TranslationPipeline(process.env.GEMINI_API_KEY || "", profile);
    const results = await pipeline.processPage(imageUrl, pageNumber);

    res.json({
      success: true,
      bubbles: results,
      context: profile.getRollingContext()
    });
  });

  // Mock LaMa Service on Port 5001
  const lamaApp = express();
  lamaApp.get("/health", (req, res) => res.json({ status: "ready" }));
  lamaApp.post("/inpaint", (req, res) => {
    console.log("[LAMA] Received inpainting request...");
    res.json({ success: true, maskedImageUrl: "https://picsum.photos/seed/inpainted/800/1200" });
  });
  lamaApp.listen(LAMA_PORT, "0.0.0.0", () => {
    console.log(`[SYSTEM] LaMa Inpainting Service started on port ${LAMA_PORT}`);
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[SYSTEM] MangaReview Pro Backend running on http://localhost:${PORT}`);
  });
}

startServer();
