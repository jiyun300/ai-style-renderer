import { Router, Request, Response } from "express";
import multer from "multer";
import sharp from "sharp";
import { generateImageFromText } from "../services/replicate.js";

const router = Router();
const upload = multer({ limits: { fileSize: 10 * 1024 * 1024 } });

async function normalizeImage(buffer: Buffer): Promise<{ base64: string; mediaType: string }> {
  const resized = await sharp(buffer)
    .resize({ width: 1568, height: 1568, fit: "inside", withoutEnlargement: true })
    .jpeg({ quality: 85 })
    .toBuffer();
  return { base64: resized.toString("base64"), mediaType: "image/jpeg" };
}

router.post(
  "/",
  upload.fields([{ name: "referenceImage", maxCount: 1 }]),
  async (req: Request, res: Response) => {
    try {
      const prompt = req.body.prompt;

      if (!prompt || typeof prompt !== "string") {
        res.status(400).json({ error: "prompt is required" });
        return;
      }

      const files = req.files as { [fieldname: string]: Express.Multer.File[] } | undefined;
      const refFile = files?.referenceImage?.[0];

      let referenceImageBase64: string | undefined;
      let referenceMediaType: string | undefined;

      if (refFile) {
        const normalized = await normalizeImage(refFile.buffer);
        referenceImageBase64 = normalized.base64;
        referenceMediaType = normalized.mediaType;
      }

      const imageUrl = await generateImageFromText({ prompt, referenceImageBase64, referenceMediaType });

      res.json({ imageUrl, promptUsed: prompt });
    } catch (error: any) {
      console.error("Text-to-image error:", error?.message || error);
      res.status(500).json({ error: "Image generation failed", detail: error?.message });
    }
  }
);

export default router;
