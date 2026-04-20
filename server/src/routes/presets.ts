import { Router, Request, Response } from "express";
import fs from "fs/promises";
import path from "path";

const router = Router();
const PRESETS_FILE = path.resolve(import.meta.dirname, "../../data/presets.json");

interface StylePreset {
  id: string;
  name: string;
  stylePrompt: string;
  breakdown: {
    renderingTechnique: string;
    colorPalette: string;
    lighting: string;
    lineWork: string;
    texture: string;
    aesthetic: string;
  };
  createdAt: string;
}

async function ensureDataDir() {
  const dir = path.dirname(PRESETS_FILE);
  await fs.mkdir(dir, { recursive: true });
}

async function readPresets(): Promise<StylePreset[]> {
  try {
    const data = await fs.readFile(PRESETS_FILE, "utf-8");
    return JSON.parse(data);
  } catch {
    return [];
  }
}

async function writePresets(presets: StylePreset[]) {
  await ensureDataDir();
  await fs.writeFile(PRESETS_FILE, JSON.stringify(presets, null, 2));
}

// GET all presets
router.get("/", async (_req: Request, res: Response) => {
  try {
    const presets = await readPresets();
    res.json(presets);
  } catch (error: any) {
    res.status(500).json({ error: "Failed to load presets" });
  }
});

// POST create preset
router.post("/", async (req: Request, res: Response) => {
  try {
    const { name, stylePrompt, breakdown } = req.body;

    if (!name || !stylePrompt) {
      res.status(400).json({ error: "name and stylePrompt are required" });
      return;
    }

    const presets = await readPresets();
    const preset: StylePreset = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      name,
      stylePrompt,
      breakdown: breakdown || {},
      createdAt: new Date().toISOString(),
    };

    presets.push(preset);
    await writePresets(presets);
    res.status(201).json(preset);
  } catch (error: any) {
    res.status(500).json({ error: "Failed to save preset" });
  }
});

// DELETE preset
router.delete("/:id", async (req: Request, res: Response) => {
  try {
    const presets = await readPresets();
    const filtered = presets.filter((p) => p.id !== req.params.id);

    if (filtered.length === presets.length) {
      res.status(404).json({ error: "Preset not found" });
      return;
    }

    await writePresets(filtered);
    res.status(204).end();
  } catch (error: any) {
    res.status(500).json({ error: "Failed to delete preset" });
  }
});

export default router;
