"use client";

import React from "react";
import { Film, Music, Image as ImageIcon } from "lucide-react";
import { MediaType } from "@/types/game";

interface MediaPromptPlayerProps {
  mediaType: MediaType;
  mediaUrl?: string;
  altText: string;
}

function getYouTubeEmbedUrl(url: string): string | null {
  try {
    const parsed = new URL(url);
    if (parsed.hostname.includes("youtube.com")) {
      const v = parsed.searchParams.get("v");
      if (v) return `https://www.youtube.com/embed/${v}`;
    }
    if (parsed.hostname === "youtu.be") {
      const id = parsed.pathname.slice(1);
      if (id) return `https://www.youtube.com/embed/${id}`;
    }
  } catch {
    return null;
  }
  return null;
}

export function MediaPromptPlayer({ mediaType, mediaUrl, altText }: MediaPromptPlayerProps) {
  if (mediaType === "none" || !mediaUrl) return null;

  const ytEmbed = mediaType === "video" ? getYouTubeEmbedUrl(mediaUrl) : null;

  return (
    <div className="mb-4 overflow-hidden rounded-2xl border border-cyan-500/30 bg-[#050914] p-3">
      <div className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#00E5FF]">
        {mediaType === "image" && <ImageIcon className="h-3.5 w-3.5" />}
        {mediaType === "audio" && <Music className="h-3.5 w-3.5" />}
        {mediaType === "video" && <Film className="h-3.5 w-3.5" />}
        <span>{mediaType} clue</span>
      </div>

      {mediaType === "image" && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={mediaUrl}
          alt={altText}
          className="mx-auto max-h-64 w-full rounded-xl object-contain bg-black/40"
        />
      )}

      {mediaType === "audio" && (
        <audio controls src={mediaUrl} className="w-full" />
      )}

      {mediaType === "video" &&
        (ytEmbed ? (
          <div className="aspect-video w-full overflow-hidden rounded-xl">
            <iframe
              src={ytEmbed}
              title={altText}
              className="h-full w-full"
              allow="autoplay; encrypted-media"
              allowFullScreen
            />
          </div>
        ) : (
          <video controls src={mediaUrl} className="mx-auto max-h-64 w-full rounded-xl" />
        ))}
    </div>
  );
}
