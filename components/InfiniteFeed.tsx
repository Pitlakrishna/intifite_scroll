"use client";

import { FeedResponse, Post } from "@/types/feeds";
import { useInfiniteQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useRef, useState } from "react";
import { ReelCard } from "./ReelCard";
import { DesktopSidebar, MobileBottomNav, NavTab } from "./ReelsNav";
import { IoReloadOutline } from "react-icons/io5";


const API_BASE_URL = process.env.CLIENT_URL ?? "http://localhost:4000";
const PAGE_SIZE = 10;

async function fetchFeed(cursor: string | null): Promise<FeedResponse> {
    const endpoint = new URL("/api/feed", API_BASE_URL);
    endpoint.searchParams.set("limit", String(PAGE_SIZE));
    if (cursor) {
        endpoint.searchParams.set("cursor", cursor);
    }

    const response = await fetch(endpoint.toString(), {
        method: "GET",
        headers: { Accept: "application/json" },
    });

    if (!response.ok) {
        throw new Error(`Failed to fetch feed (${response.status})`);
    }

    return response.json();
}

export function InfiniteFeed() {
    const scrollContainerRef = useRef<HTMLDivElement | null>(null);
    const sentinelRef = useRef<HTMLDivElement | null>(null);
    const [activeTab, setActiveTab] = useState<NavTab>("reels");
    const [isMuted, setIsMuted] = useState(true);

    const {
        data,
        error,
        status,
        refetch,
        fetchNextPage,
        hasNextPage,
        isFetchingNextPage,
        isFetchNextPageError,
    } = useInfiniteQuery({
        queryKey: ["feed"],
        queryFn: ({ pageParam }) => fetchFeed(pageParam),
        initialPageParam: null as string | null,
        getNextPageParam: (lastPage) => (lastPage.hasMore ? lastPage.nextCursor : undefined),
    });

    const posts = useMemo(() => {
        if (!data) return [];
        const seen = new Set<string>();
        const list: Post[] = [];
        for (const page of data.pages) {
            for (const post of page.items) {
                if (!seen.has(post.id)) {
                    seen.add(post.id);
                    list.push(post);
                }
            }
        }
        return list;
    }, [data]);

    const showFeed = activeTab === "reels" || activeTab === "home";

    useEffect(() => {
        const root = scrollContainerRef.current;
        const sentinel = sentinelRef.current;
        if (!showFeed || !root || !sentinel || !hasNextPage) return;

        const observer = new IntersectionObserver(
            (entries) => {
                if (
                    entries[0]?.isIntersecting &&
                    hasNextPage &&
                    !isFetchingNextPage &&
                    !isFetchNextPageError
                ) {
                    fetchNextPage();
                }
            },
            { root, rootMargin: "600px" },
        );
        observer.observe(sentinel);

        return () => observer.disconnect();
    }, [showFeed, hasNextPage, isFetchingNextPage, isFetchNextPageError, fetchNextPage, posts.length]);

    const handleSelectTab = (tab: NavTab) => {
        if (tab === "reels" && activeTab === "reels") {
            scrollContainerRef.current?.scrollTo({ top: 0, behavior: "smooth" });
        }
        setActiveTab(tab);
    };

    return (
        <div className="flex h-full w-full flex-col bg-black text-white md:flex-row md:bg-[#0a0a0a]">
            <DesktopSidebar activeTab={activeTab} onSelectTab={handleSelectTab} />

            <div className="relative flex min-h-0 min-w-0 flex-1 flex-col">
                {!showFeed ? (
                    <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
                        <p className="text-base font-semibold capitalize text-white">{activeTab}</p>
                        {/* <button
                            type="button"
                            className="mt-1 rounded-lg px-4 py-2 text-xs font-semibold text-black transition hover:bg-neutral-200"
                        >
                            <IoReloadOutline size={40} />
                        </button> */}
                    </div>
                ) : status === "pending" ? (
                    <div className="flex flex-1 items-center justify-center">
                        <p className="text-sm text-neutral-400">Loading reels...</p>
                    </div>
                ) : status === "error" && !data ? (
                    <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
                        <button
                            type="button"
                            onClick={() => refetch()}
                            className="mt-3 px-4 py-2 text-xs font-semibold text-white transition hover:bg-neutral-200"
                        >
                            <IoReloadOutline size={40} />
                        </button>
                    </div>
                ) : posts.length === 0 ? (
                    <div className="flex flex-1 items-center justify-center">
                        <p className="text-sm text-neutral-400">No posts available yet.</p>
                    </div>
                ) : (
                    <div
                        ref={scrollContainerRef}
                        className="no-scrollbar h-full w-full snap-y snap-mandatory overflow-y-auto"
                    >
                        {posts.map((post) => (
                            <ReelCard
                                key={post.id}
                                post={post}
                                isMuted={isMuted}
                                onToggleMute={() => setIsMuted((prev) => !prev)}
                            />
                        ))}

                        <div ref={sentinelRef} className="h-px w-full shrink-0" />

                        {(isFetchingNextPage || isFetchNextPageError || !hasNextPage) && (
                            <div className="flex h-24 w-full shrink-0 snap-end flex-col items-center justify-center gap-2 px-4 text-center">
                                {isFetchingNextPage && (
                                    <p className="text-sm text-neutral-400">Loading more reels...</p>
                                )}

                                {isFetchNextPageError && (
                                    <>
                                        <p className="text-sm text-red-400">Could not load more posts.</p>
                                        <button
                                            type="button"
                                            onClick={() => fetchNextPage()}
                                            className="rounded-lg bg-white px-3.5 py-1.5 text-xs font-semibold text-black transition hover:bg-neutral-200"
                                        >
                                            Try again
                                        </button>
                                    </>
                                )}

                                {!hasNextPage && !isFetchingNextPage && !isFetchNextPageError && (
                                    <p className="text-xs text-neutral-500">You&apos;re all caught up.</p>
                                )}
                            </div>
                        )}
                    </div>
                )}

                <MobileBottomNav activeTab={activeTab} onSelectTab={handleSelectTab} />
            </div>
        </div>
    );
}
