"use client";

import { Post } from "@/types/feeds";
import { useState } from "react";

interface ReelCardProps {
  post: Post;
  isMuted: boolean;
  onToggleMute: () => void;
}

const AVATAR_GRADIENTS = [
  "from-amber-500 to-rose-600",
  "from-cyan-500 to-blue-600",
  "from-emerald-500 to-teal-600",
  "from-fuchsia-500 to-purple-600",
  "from-orange-500 to-red-600",
];

function getAvatarGradient(author: string): string {
  let hash = 0;
  for (let i = 0; i < author.length; i += 1) {
    hash = (hash * 31 + author.charCodeAt(i)) | 0;
  }
  return AVATAR_GRADIENTS[Math.abs(hash) % AVATAR_GRADIENTS.length];
}

function getInitials(author: string): string {
  const cleaned = author.replace(/^@/, "").trim();
  return cleaned.slice(0, 2).toUpperCase() || "IG";
}

function VerifiedBadge() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-3.5 w-3.5 shrink-0 text-sky-400"
      fill="currentColor"
      aria-label="Verified"
    >
      <path d="M12 2.25c1.14 0 2.13.66 2.61 1.62a2.88 2.88 0 0 1 3.47 1.44 2.88 2.88 0 0 1 1.44 3.47c.96.48 1.62 1.47 1.62 2.61s-.66 2.13-1.62 2.61a2.88 2.88 0 0 1-1.44 3.47 2.88 2.88 0 0 1-3.47 1.44A2.88 2.88 0 0 1 12 20.53a2.88 2.88 0 0 1-2.61-1.62 2.88 2.88 0 0 1-3.47-1.44 2.88 2.88 0 0 1-1.44-3.47A2.88 2.88 0 0 1 2.86 11.4c0-1.14.66-2.13 1.62-2.61a2.88 2.88 0 0 1 1.44-3.47 2.88 2.88 0 0 1 3.47-1.44A2.88 2.88 0 0 1 12 2.25Zm-1.15 11.88 4.92-4.92a.75.75 0 1 0-1.06-1.06l-4.39 4.39-1.88-1.88a.75.75 0 1 0-1.06 1.06l2.41 2.41a.75.75 0 0 0 1.06 0Z" />
    </svg>
  );
}

function AudioIcon({ muted }: { muted: boolean }) {
  if (muted) {
    return (
      <svg
        viewBox="0 0 24 24"
        className="h-4 w-4"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M11 5 6 9H2v6h4l5 4V5Z" />
        <path d="m22 9-6 6" />
        <path d="m16 9 6 6" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 24 24"
      className="h-4 w-4"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M11 5 6 9H2v6h4l5 4V5Z" />
      <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
      <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
    </svg>
  );
}

/**
 * Full-bleed vertical Reel card on mobile and centered 9:16 card on desktop.
 */
export function ReelCard({ post, isMuted, onToggleMute }: ReelCardProps) {
  const [isFollowing, setIsFollowing] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  const handle = post.author.replace(/^@/, "");
  const isLongCaption = post.caption.length > 72;

  return (
    <article className="flex h-full w-full shrink-0 snap-start snap-always items-center justify-center md:px-6 md:py-4">
      <div className="relative h-full w-full overflow-hidden bg-neutral-950 md:aspect-[9/16] md:w-auto md:max-w-full md:rounded-xl md:shadow-2xl md:ring-1 md:ring-white/10">
        <img
          src={post.mediaUrl}
          alt={post.caption}
          loading="lazy"
          className="h-full w-full object-cover"
        />

        <button
          type="button"
          onClick={onToggleMute}
          aria-label={isMuted ? "Unmute audio" : "Mute audio"}
          className="absolute top-3.5 right-3.5 z-10 hidden h-8 w-8 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur-xs transition hover:bg-black/75 md:flex"
        >
          <AudioIcon muted={isMuted} />
        </button>

        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-black/85 via-black/45 to-transparent" />

        <div className="absolute inset-x-0 bottom-0 z-10 flex flex-col gap-2.5 p-4 md:p-5">
          <div className="flex items-center gap-2.5">
            <div
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-tr ${getAvatarGradient(handle)} text-xs font-bold text-white ring-1 ring-white/30`}
              aria-hidden="true"
            >
              {getInitials(handle)}
            </div>

            <div className="flex min-w-0 items-center gap-1.5">
              <span className="truncate text-sm font-semibold text-white">
                {handle}
              </span>
              <VerifiedBadge />
            </div>

            <button
              type="button"
              onClick={() => setIsFollowing((prev) => !prev)}
              className={`ml-1 shrink-0 rounded-md border px-2.5 py-0.5 text-xs font-semibold transition-colors ${isFollowing
                ? "border-white/25 bg-white/15 text-white/90"
                : "border-white/45 bg-transparent text-white hover:bg-white/15"
                }`}
            >
              {isFollowing ? "Following" : "Follow"}
            </button>
          </div>

          <div className="text-sm leading-snug text-white/95">
            <p className={isExpanded ? "" : "line-clamp-2"}>{post.caption}</p>
            {isLongCaption && (
              <button
                type="button"
                onClick={() => setIsExpanded((prev) => !prev)}
                className="mt-0.5 text-xs font-medium text-neutral-300 hover:text-white"
              >
                {isExpanded ? "less" : "more"}
              </button>
            )}
          </div>

          <div className="hidden w-fit max-w-full items-center gap-1.5 rounded-full border border-white/20 bg-black/45 px-2.5 py-1 text-xs text-white/90 backdrop-blur-xs md:inline-flex">
            <span aria-hidden="true">♪</span>
            <span className="truncate">{handle} · Original audio</span>
          </div>
        </div>
      </div>
    </article>
  );
}
