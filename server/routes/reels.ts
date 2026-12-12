import { Router } from "express";
import type { Request, Response } from "express";
import { createReel, getReelById, getReelsPage } from "../store/reelsStore.ts";

const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 50;

export const reelsRouter = Router();

function parseLimit(rawLimit: unknown): number {
  const parsed = Number(rawLimit);
  if (!Number.isFinite(parsed) || parsed < 1) {
    return DEFAULT_LIMIT;
  }
  return Math.min(Math.floor(parsed), MAX_LIMIT);
}

function isValidMediaUrl(value: string): boolean {
  if (value.startsWith("/")) {
    return true;
  }
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

/**
 * GET /api/reels (also mounted at /api/feed)
 * Query params: limit (default 10, max 50), cursor (last seen reel id)
 */
reelsRouter.get("/", async (req: Request, res: Response) => {
  try {
    const limit = parseLimit(req.query.limit);
    const cursor = typeof req.query.cursor === "string" ? req.query.cursor : null;
    const feed = await getReelsPage(limit, cursor);
    res.json(feed);
  } catch (error) {
    console.error("Failed to fetch reels:", error);
    res.status(500).json({ error: "Failed to fetch reels" });
  }
});

/**
 * GET /api/reels/:id
 */
reelsRouter.get("/:id", async (req: Request, res: Response) => {
  try {
    const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const reel = await getReelById(id);
    if (!reel) {
      res.status(404).json({ error: "Reel not found" });
      return;
    }
    res.json(reel);
  } catch (error) {
    console.error("Failed to fetch reel:", error);
    res.status(500).json({ error: "Failed to fetch reel" });
  }
});

/**
 * POST /api/reels (also mounted at /api/feed)
 * Body: { author, mediaUrl, caption?, aspectRatio?, likesCount? }
 */
reelsRouter.post("/", async (req: Request, res: Response) => {
  try {
    const body = req.body as Record<string, unknown> | undefined;
    if (!body || typeof body !== "object") {
      res.status(400).json({ error: "Request body must be a JSON object" });
      return;
    }

    const author = typeof body.author === "string" ? body.author.trim() : "";
    const mediaUrl = typeof body.mediaUrl === "string" ? body.mediaUrl.trim() : "";
    const caption = typeof body.caption === "string" ? body.caption.trim() : "";

    if (!author) {
      res.status(400).json({ error: "author is required" });
      return;
    }

    if (!mediaUrl || !isValidMediaUrl(mediaUrl)) {
      res.status(400).json({ error: "mediaUrl must be a valid http(s) URL or relative path" });
      return;
    }

    let aspectRatio: number | undefined;
    if (body.aspectRatio !== undefined) {
      const parsedRatio = Number(body.aspectRatio);
      if (!Number.isFinite(parsedRatio) || parsedRatio <= 0) {
        res.status(400).json({ error: "aspectRatio must be a positive number" });
        return;
      }
      aspectRatio = parsedRatio;
    }

    let likesCount: number | undefined;
    if (body.likesCount !== undefined) {
      const parsedLikes = Number(body.likesCount);
      if (!Number.isInteger(parsedLikes) || parsedLikes < 0) {
        res.status(400).json({ error: "likesCount must be a non-negative integer" });
        return;
      }
      likesCount = parsedLikes;
    }

    const created = await createReel({
      author,
      mediaUrl,
      caption,
      aspectRatio,
      likesCount,
    });

    res.status(201).json(created);
  } catch (error) {
    console.error("Failed to create reel:", error);
    res.status(500).json({ error: "Failed to create reel" });
  }
});
