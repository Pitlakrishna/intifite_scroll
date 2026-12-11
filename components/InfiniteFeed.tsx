"use client"

import { FeedResponse, Post } from "@/types/feeds";
import { useInfiniteQuery } from "@tanstack/react-query"
import { useEffect, useMemo, useRef } from "react";

const API_BASE_URL = process.env.CLIENT_URL ?? "http://localhost:4000";
const PAGE_SIZE = 10;

async function fetchFeed(cursor: string | null): Promise<FeedResponse> {
    const endpoint = new URL("/api/feed", API_BASE_URL)
    endpoint.searchParams.set("limit", String(PAGE_SIZE))
    if (cursor) {
        endpoint.searchParams.set("cursor", cursor)
    }

    const response = await fetch(endpoint.toString(), {
        method: "GET",
        headers: { Accept: "application/json" },
    })

    if (!response.ok) {
        throw new Error(`Failed to fetch feed (${response.status})`)
    }

    return response.json();
}

export function InfiniteFeed() {
    const sentinelRef = useRef(null)

    const {
        data,
        error,
        status,
        fetchNextPage,
        hasNextPage,
        isFetchingNextPage,
        isFetchNextPageError
    } = useInfiniteQuery({
        queryKey: ["feed"],
        queryFn: ({ pageParam }) => fetchFeed(pageParam),
        initialPageParam: null as string | null,
        getNextPageParam: (lastPage) => (lastPage.hasMore ? lastPage.nextCursor : undefined)
    })

    const posts = useMemo(() => {
        if (!data) return [];
        const seen = new Set<string>();
        const list: Post[] = []
        for (const page of data.pages) {
            for (const post of page.items) {
                if (!seen.has(post.id)) {
                    seen.add(post.id)
                    list.push(post)
                }
            }
        }
        return list;
    }, [data])

    useEffect(() => {
        const sentinel = sentinelRef.current;
        if (!sentinel || !hasNextPage) return;

        const observer = new IntersectionObserver(
            (entries) => {
                if (entries[0]?.isIntersecting && hasNextPage && !isFetchingNextPage && !isFetchNextPageError) {
                    fetchNextPage();
                }
            },
            { rootMargin: "400px" }
        );
        observer.observe(sentinel)

        return () => observer.disconnect();

    }, [hasNextPage, isFetchingNextPage, isFetchNextPageError, fetchNextPage])


    if (status === "pending") {
        return <p className="py-12 text-center text-sm text-neutral-500">Loading feed...</p>;
    }

    if (status === "error") {
        return (
            <div className="py-12 text-center" >
                <p className="text-sm text-red-600" >{error.message}</p>
                <button className="mt-3 rounded-md bg-neutral-900 px-4 py-2 text-sm text-white"  >Retry</button>
            </div>
        )
    }

    if (posts.length === 0) {
        return <p className="text-sm py-12  text-center text-neutral-500" >No posts available yet.</p>
    }

    return (
        <div className="mx-auto max-w-lg space-y-6 py-6" >
            {posts.map((post) => (
                <article
                    key={post.id}
                    className="overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-xs"
                >
                    <header className="flex items-center justify-between px-4 py-3 text-sm font-semibold">
                        <span>@{post.author}</span>
                        <time className="text-xs font-normal text-neutral-400">
                            {new Date(post.createdAt).toLocaleTimeString([], {
                                hour: "2-digit",
                                minute: "2-digit",
                            })}
                        </time>
                    </header>
                    <div
                        style={{ aspectRatio: String(post.aspectRatio) }}
                        className="w-full bg-neutral-100"
                    >
                        <img
                            src={post.mediaUrl}
                            alt={post.caption}
                            loading="lazy"
                            className="h-full w-full object-cover"
                        />
                    </div>
                    <div className="px-4 py-3 text-sm">
                        <span className="mr-2 font-semibold">@{post.author}</span>
                        <span>{post.caption}</span>
                    </div>
                </article>
            ))}

            <div ref={sentinelRef} className="h-4" />

            {isFetchingNextPage && (
                <p className="py-4 text-center text-sm text-neutral-500">Loading more posts...</p>
            )}

            {isFetchNextPageError && (
                <div className="py-4 text-center">
                    <p className="text-sm text-red-600">Could not load more posts.</p>
                    <button
                        type="button"
                        onClick={() => fetchNextPage()}
                        className="mt-2 rounded-md bg-neutral-900 px-3 py-1.5 text-xs text-white"
                    >
                        Try again
                    </button>
                </div>
            )}

            {!hasNextPage && <p className="py-6 text-center text-sm text-neutral-400">You&apos;re all caught up.</p>}
        </div>
    );
}