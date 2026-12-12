import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { CreateReelInput, FeedResponse, Reel } from "../types/reel.ts";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, "..", "data");
const DATA_FILE = path.join(DATA_DIR, "reels.json");

const SEED_REELS: Reel[] = [
  {
    id: "reel-15",
    author: "coastal.frames",
    mediaUrl: "https://picsum.photos/seed/reel15/720/1280",
    aspectRatio: 0.5625,
    caption: "Golden hour waves rolling across the cliffs before dusk settles in.",
    likesCount: 1420,
    createdAt: "2026-12-12T12:15:00.000Z",
  },
  {
    id: "reel-14",
    author: "street.lens",
    mediaUrl: "https://picsum.photos/seed/reel14/720/1280",
    aspectRatio: 0.5625,
    caption: "Rain-slicked crosswalk reflections in downtown after midnight.",
    likesCount: 980,
    createdAt: "2026-12-12T12:14:00.000Z",
  },
  {
    id: "reel-13",
    author: "minimal.studio",
    mediaUrl: "https://picsum.photos/seed/reel13/720/1280",
    aspectRatio: 0.5625,
    caption: "Morning espresso pour and slow shadows across concrete walls.",
    likesCount: 645,
    createdAt: "2026-12-12T12:13:00.000Z",
  },
  {
    id: "reel-12",
    author: "alpine.trail",
    mediaUrl: "https://picsum.photos/seed/reel12/720/1280",
    aspectRatio: 0.5625,
    caption: "First light hitting the ridge above the cloud line at 3,200 meters.",
    likesCount: 2310,
    createdAt: "2026-12-12T12:12:00.000Z",
  },
  {
    id: "reel-11",
    author: "neon.nights",
    mediaUrl: "https://picsum.photos/seed/reel11/720/1280",
    aspectRatio: 0.5625,
    caption: "Late train passing through the glowing overpass in quiet motion.",
    likesCount: 1105,
    createdAt: "2026-12-12T12:11:00.000Z",
  },
  {
    id: "reel-10",
    author: "bakehouse.daily",
    mediaUrl: "https://picsum.photos/seed/reel10/720/1280",
    aspectRatio: 0.5625,
    caption: "Fresh sourdough straight from the stone deck oven, crisp crust and steam.",
    likesCount: 874,
    createdAt: "2026-12-12T12:10:00.000Z",
  },
  {
    id: "reel-9",
    author: "botanic.notes",
    mediaUrl: "https://picsum.photos/seed/reel9/720/1280",
    aspectRatio: 0.5625,
    caption: "Monstera leaves unfurling by the south window after spring repotting.",
    likesCount: 512,
    createdAt: "2026-12-12T12:09:00.000Z",
  },
  {
    id: "reel-8",
    author: "tempo.runs",
    mediaUrl: "https://picsum.photos/seed/reel8/720/1280",
    aspectRatio: 0.5625,
    caption: "5am bridge loop before the city wakes up. Easy pace, crisp air.",
    likesCount: 739,
    createdAt: "2026-12-12T12:08:00.000Z",
  },
  {
    id: "reel-7",
    author: "analog.grain",
    mediaUrl: "https://picsum.photos/seed/reel7/720/1280",
    aspectRatio: 0.5625,
    caption: "Shot on 35mm film during a quiet afternoon walk through the old quarter.",
    likesCount: 1640,
    createdAt: "2026-12-12T12:07:00.000Z",
  },
  {
    id: "reel-6",
    author: "desert.echo",
    mediaUrl: "https://picsum.photos/seed/reel6/720/1280",
    aspectRatio: 0.5625,
    caption: "Wind carving new lines across the dunes right before sunset.",
    likesCount: 1290,
    createdAt: "2026-12-12T12:06:00.000Z",
  },
  {
    id: "reel-5",
    author: "clay.craft",
    mediaUrl: "https://picsum.photos/seed/reel5/720/1280",
    aspectRatio: 0.5625,
    caption: "Trimming stoneware bowls on the wheel before the first bisque firing.",
    likesCount: 488,
    createdAt: "2026-12-12T12:05:00.000Z",
  },
  {
    id: "reel-4",
    author: "harbor.log",
    mediaUrl: "https://picsum.photos/seed/reel4/720/1280",
    aspectRatio: 0.5625,
    caption: "Early fog drifting past the moored sailboats in the northern cove.",
    likesCount: 623,
    createdAt: "2026-12-12T12:04:00.000Z",
  },
  {
    id: "reel-3",
    author: "synth.room",
    mediaUrl: "https://picsum.photos/seed/reel3/720/1280",
    aspectRatio: 0.5625,
    caption: "Patching warm ambient chords on tape delay for tonight's session.",
    likesCount: 915,
    createdAt: "2026-12-12T12:03:00.000Z",
  },
  {
    id: "reel-2",
    author: "forest.canopy",
    mediaUrl: "https://picsum.photos/seed/reel2/720/1280",
    aspectRatio: 0.5625,
    caption: "Sunbeams cutting through tall redwoods after an early morning shower.",
    likesCount: 1875,
    createdAt: "2026-12-12T12:02:00.000Z",
  },
  {
    id: "reel-1",
    author: "city.sketch",
    mediaUrl: "https://picsum.photos/seed/reel1/720/1280",
    aspectRatio: 0.5625,
    caption: "Quick ink and watercolor study from a corner cafe table.",
    likesCount: 410,
    createdAt: "2026-12-12T12:01:00.000Z",
  },
];

let writeQueue: Promise<void> = Promise.resolve();

async function ensureStoreFile(): Promise<Reel[]> {
  try {
    const raw = await fs.readFile(DATA_FILE, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Reel[]) : [];
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") {
      throw error;
    }
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(DATA_FILE, JSON.stringify(SEED_REELS, null, 2), "utf8");
    return [...SEED_REELS];
  }
}

function sortBySeed(reels: Reel[], seed: string): Reel[] {
  return reels
    .map((reel) => ({
      reel,
      key: crypto.createHash("sha256").update(`${seed}:${reel.id}`).digest("hex"),
    }))
    .sort((a, b) => (a.key < b.key ? -1 : a.key > b.key ? 1 : a.reel.id.localeCompare(b.reel.id)))
    .map((entry) => entry.reel);
}

function parseCursor(cursor?: string | null): { seed: string; lastId: string | null } {
  if (!cursor) {
    return { seed: crypto.randomBytes(6).toString("hex"), lastId: null };
  }
  const sep = cursor.indexOf(":");
  if (sep <= 0 || sep === cursor.length - 1) {
    return { seed: crypto.randomBytes(6).toString("hex"), lastId: null };
  }
  return {
    seed: cursor.slice(0, sep),
    lastId: cursor.slice(sep + 1),
  };
}

/**
 * Return a cursor-paginated slice of reels in a per-refresh shuffled order.
 * The random seed is encoded into nextCursor so subsequent pages stay consistent.
 */
export async function getReelsPage(
  limit: number,
  cursor?: string | null,
): Promise<FeedResponse> {
  const { seed, lastId } = parseCursor(cursor);
  const ordered = sortBySeed(await ensureStoreFile(), seed);

  let startIndex = 0;
  if (lastId) {
    const cursorIndex = ordered.findIndex((reel) => reel.id === lastId);
    if (cursorIndex === -1) {
      return { items: [], nextCursor: null, hasMore: false };
    }
    startIndex = cursorIndex + 1;
  }

  const items = ordered.slice(startIndex, startIndex + limit);
  const hasMore = startIndex + items.length < ordered.length;
  const nextCursor =
    hasMore && items.length > 0 ? `${seed}:${items[items.length - 1].id}` : null;

  return { items, nextCursor, hasMore };
}

/**
 * Find a single reel by ID.
 */
export async function getReelById(id: string): Promise<Reel | null> {
  const reels = await ensureStoreFile();
  return reels.find((reel) => reel.id === id) ?? null;
}

/**
 * Persist a new reel at the top of the store (serialized to prevent concurrent write races).
 */
export function createReel(input: CreateReelInput): Promise<Reel> {
  const task = writeQueue.then(async () => {
    const reels = await ensureStoreFile();
    const newReel: Reel = {
      id: crypto.randomUUID(),
      author: input.author,
      mediaUrl: input.mediaUrl,
      aspectRatio: input.aspectRatio ?? 0.5625,
      caption: input.caption ?? "",
      likesCount: input.likesCount ?? 0,
      createdAt: new Date().toISOString(),
    };

    const updated = [newReel, ...reels];
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(DATA_FILE, JSON.stringify(updated, null, 2), "utf8");
    return newReel;
  });

  writeQueue = task.then(
    () => undefined,
    () => undefined,
  );

  return task;
}
