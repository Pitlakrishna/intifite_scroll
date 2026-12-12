import type { CreateReelInput, FeedResponse, Post } from "@/types/feeds";

const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000").trim();
export const PAGE_SIZE = 10;

async function parseErrorMessage(response: Response, fallback: string): Promise<string> {
  try {
    const data = (await response.json()) as { error?: string };
    if (data?.error) return data.error;
  } catch {
    // Ignore non-JSON error responses and fall back to status text.
  }
  return `${fallback} (${response.status})`;
}

/**
 * Fetch a cursor-paginated page of reels from GET /api/reels.
 */
export async function fetchFeed(
  cursor: string | null,
  limit = PAGE_SIZE,
): Promise<FeedResponse> {
  const endpoint = new URL("/api/reels", API_BASE_URL);
  endpoint.searchParams.set("limit", String(limit));
  if (cursor) {
    endpoint.searchParams.set("cursor", cursor);
  }

  const response = await fetch(endpoint.toString(), {
    method: "GET",
    headers: { Accept: "application/json" },
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(await parseErrorMessage(response, "Failed to fetch reels"));
  }

  return response.json();
}

/**
 * Create a new reel via POST /api/reels.
 */
export async function createReel(input: CreateReelInput): Promise<Post> {
  const endpoint = new URL("/api/reels", API_BASE_URL);

  const response = await fetch(endpoint.toString(), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(input),
  });

  if (!response.ok) {
    throw new Error(await parseErrorMessage(response, "Failed to create reel"));
  }

  return response.json();
}
