export interface Reel {
  id: string;
  author: string;
  mediaUrl: string;
  aspectRatio: number;
  caption: string;
  likesCount: number;
  createdAt: string;
}

export interface CreateReelInput {
  author: string;
  mediaUrl: string;
  aspectRatio?: number;
  caption?: string;
  likesCount?: number;
}

export interface FeedResponse {
  items: Reel[];
  nextCursor: string | null;
  hasMore: boolean;
}
