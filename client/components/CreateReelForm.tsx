"use client";

import { createReel } from "@/lib/feedApi";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";

interface CreateReelFormProps {
  onSuccess: () => void;
  onCancel: () => void;
}

/**
 * Form rendered on the Create tab to submit a new reel via POST /api/reels.
 */
export function CreateReelForm({ onSuccess, onCancel }: CreateReelFormProps) {
  const queryClient = useQueryClient();
  const [author, setAuthor] = useState("");
  const [mediaUrl, setMediaUrl] = useState("");
  const [caption, setCaption] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: createReel,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["feed"] });
      setAuthor("");
      setMediaUrl("");
      setCaption("");
      setValidationError(null);
      onSuccess();
    },
  });

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedAuthor = author.trim();
    const trimmedUrl = mediaUrl.trim();

    if (!trimmedAuthor) {
      setValidationError("Author handle is required.");
      return;
    }
    if (!trimmedUrl) {
      setValidationError("Image URL is required.");
      return;
    }

    setValidationError(null);
    mutation.mutate({
      author: trimmedAuthor,
      mediaUrl: trimmedUrl,
      caption: caption.trim(),
    });
  };

  const errorMessage =
    validationError ?? (mutation.error instanceof Error ? mutation.error.message : null);

  return (
    <div className="flex flex-1 items-center justify-center overflow-y-auto px-4 py-6">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md space-y-4 rounded-2xl border border-neutral-800 bg-neutral-950 p-6 shadow-2xl"
      >
        <div>
          <h1 className="text-lg font-semibold text-white">Create new reel</h1>
          <p className="mt-1 text-xs text-neutral-400">
            Post a reel to the live feed.
          </p>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="reel-author" className="block text-xs font-medium text-neutral-300">
            Author
          </label>
          <input
            id="reel-author"
            type="text"
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            placeholder="e.g. coastal.frames"
            className="w-full rounded-lg border border-neutral-800 bg-neutral-900 px-3 py-2 text-sm text-white placeholder:text-neutral-500 focus:border-neutral-500 focus:outline-none"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="reel-media-url" className="block text-xs font-medium text-neutral-300">
            Media URL
          </label>
          <input
            id="reel-media-url"
            type="url"
            value={mediaUrl}
            onChange={(e) => setMediaUrl(e.target.value)}
            placeholder="https://picsum.photos/seed/myreel/720/1280"
            className="w-full rounded-lg border border-neutral-800 bg-neutral-900 px-3 py-2 text-sm text-white placeholder:text-neutral-500 focus:border-neutral-500 focus:outline-none"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="reel-caption" className="block text-xs font-medium text-neutral-300">
            Caption
          </label>
          <textarea
            id="reel-caption"
            rows={3}
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="Write a caption..."
            className="w-full resize-none rounded-lg border border-neutral-800 bg-neutral-900 px-3 py-2 text-sm text-white placeholder:text-neutral-500 focus:border-neutral-500 focus:outline-none"
          />
        </div>

        {errorMessage && (
          <p role="alert" className="text-xs font-medium text-red-400">
            {errorMessage}
          </p>
        )}

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onCancel}
            disabled={mutation.isPending}
            className="rounded-lg border border-neutral-800 px-4 py-2 text-xs font-semibold text-neutral-300 transition hover:bg-neutral-900 hover:text-white disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={mutation.isPending}
            className="rounded-lg bg-white px-4 py-2 text-xs font-semibold text-black transition hover:bg-neutral-200 disabled:opacity-50"
          >
            {mutation.isPending ? "Posting..." : "Post Reel"}
          </button>
        </div>
      </form>
    </div>
  );
}
