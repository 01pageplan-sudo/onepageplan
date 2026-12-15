import { Play } from "lucide-react";
import { useState } from "react";
import { BrandLogo } from "@/components/site/BrandImage";

type ParsedVideo = {
  embedUrl: string;
  youtubeId?: string;
};

function parseVideoUrl(rawUrl?: string): ParsedVideo | undefined {
  if (!rawUrl) return undefined;
  const trimmed = rawUrl.trim();
  if (!trimmed) return undefined;

  try {
    const parsed = new URL(trimmed.startsWith("http") ? trimmed : `https://${trimmed}`);
    const host = parsed.hostname.toLowerCase();

    if (host.includes("youtube.com")) {
      const v = parsed.searchParams.get("v");
      if (v) {
        return {
          embedUrl: `https://www.youtube-nocookie.com/embed/${v}?rel=0`,
          youtubeId: v,
        };
      }
      if (parsed.pathname.startsWith("/shorts/")) {
        const id = parsed.pathname.split("/")[2];
        if (id) {
          return {
            embedUrl: `https://www.youtube-nocookie.com/embed/${id}?rel=0`,
            youtubeId: id,
          };
        }
      }
      if (parsed.pathname.startsWith("/embed/")) {
        const id = parsed.pathname.split("/")[2];
        return {
          embedUrl: trimmed.includes("?") ? `${trimmed}&rel=0` : `${trimmed}?rel=0`,
          ...(id ? { youtubeId: id } : {}),
        };
      }
    }

    if (host === "youtu.be" || host.endsWith(".youtu.be")) {
      const id = parsed.pathname.replace(/^\//, "").split("/")[0];
      if (id) {
        return {
          embedUrl: `https://www.youtube-nocookie.com/embed/${id}?rel=0`,
          youtubeId: id,
        };
      }
    }

    if (host === "vimeo.com" || host.endsWith(".vimeo.com")) {
      if (!host.includes("player.vimeo.com")) {
        const id = parsed.pathname.replace(/^\//, "").split("/")[0];
        if (id && /^\d+$/.test(id)) {
          return { embedUrl: `https://player.vimeo.com/video/${id}` };
        }
      }
    }
  } catch {
    // Fallback to raw string if URL parsing fails
  }

  return { embedUrl: trimmed };
}

export function VideoEmbed({
  url,
  title,
  compact = false,
  onPlay,
}: {
  url?: string | undefined;
  title: string;
  compact?: boolean;
  onPlay?: () => void;
}) {
  const [loaded, setLoaded] = useState(false);
  const parsed = parseVideoUrl(url);

  if (!parsed) {
    return (
      <div
        className={`relative flex w-full flex-col items-center justify-center overflow-hidden rounded-xl border border-border bg-gradient-to-b from-card to-[var(--muted)] px-5 text-center shadow-xs ${
          compact ? "py-6 sm:aspect-[21/9]" : "py-8 sm:aspect-video"
        }`}
      >
        <div className="mb-2.5 flex h-12 w-12 items-center justify-center rounded-full border border-[var(--brass)]/30 bg-background/90 shadow-xs">
          <BrandLogo className="h-8 w-8 object-contain" />
        </div>
        <p className="font-display text-base sm:text-lg font-bold text-foreground">{title}</p>
        <p className="mt-1 text-xs sm:text-sm text-muted-foreground">
          Free Live Masterclass • Presented by Milan Dodhia
        </p>
        <div className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-[var(--brass)]/40 bg-[var(--brass)]/10 px-3 py-1 text-xs font-medium text-foreground">
          <Play size={12} className="fill-current text-primary" />
          <span>Interactive Live Session • 90 Minutes</span>
        </div>
      </div>
    );
  }

  if (!loaded) {
    const thumbSrc = parsed.youtubeId
      ? `https://i.ytimg.com/vi/${parsed.youtubeId}/hqdefault.jpg`
      : null;

    return (
      <button
        type="button"
        onClick={() => {
          setLoaded(true);
          onPlay?.();
        }}
        aria-label={`Play video: ${title}`}
        className="group relative flex aspect-video w-full items-center justify-center overflow-hidden rounded-xl border border-border bg-[#1f231c] shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2"
      >
        {thumbSrc ? (
          <img
            src={thumbSrc}
            alt={title}
            loading="lazy"
            decoding="async"
            width={480}
            height={360}
            className="h-full w-full object-cover opacity-90 transition-transform duration-300 group-hover:scale-[1.02]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-b from-card to-muted p-4">
            <BrandLogo className="h-10 w-10 object-contain" />
            <span className="mt-2 font-display text-sm font-semibold text-foreground">{title}</span>
          </div>
        )}
        <span className="absolute inset-0 bg-black/25 transition-colors group-hover:bg-black/35" />
        <span className="relative z-10 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition-transform duration-200 group-hover:scale-105">
          <Play size={22} className="ml-0.5 fill-current" />
        </span>
      </button>
    );
  }

  const separator = parsed.embedUrl.includes("?") ? "&" : "?";
  const iframeSrc = `${parsed.embedUrl}${separator}autoplay=1`;

  return (
    <div className="aspect-video w-full overflow-hidden rounded-xl border border-border bg-black shadow-sm">
      <iframe
        src={iframeSrc}
        title={title}
        loading="lazy"
        className="h-full w-full"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        allowFullScreen
      />
    </div>
  );
}
