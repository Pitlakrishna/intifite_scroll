export interface Post {
    id: string,
    author: string,
    mediaUrl: string,
    aspectRatio: number, // e.g., 1 for square, 0.8 (4/5) for portrait
    caption: string,
    likesCount: number,
    createdAt: string
}

export interface FeedPage {
    items: Post[],
    nextCursor: string | null,
    hasMore: boolean
}