import { Play } from "lucide-react";
import { useState } from "react";

import { PARTICIPANT_VIDEOS, type ParticipantVideoItem } from "@/data/masterclass";

function LazyShortCard({ video }: { video: ParticipantVideoItem }) {
  const [loaded, setLoaded] = useState(false);

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card shadow-xs">
      <div className="relative aspect-[9/16] w-full bg-[#1f231c]">
        {loaded ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${video.id}?rel=0&autoplay=1`}
            title={video.title}
            loading="lazy"
            className="h-full w-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <button
            type="button"
            onClick={() => setLoaded(true)}
            aria-label={`Play ${video.title}`}
            className="group relative flex h-full w-full items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-inset"
          >
            <img
              src={`https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`}
              alt={video.title}
              loading="lazy"
              decoding="async"
              width={480}
              height={360}
              className="h-full w-full object-cover opacity-90 transition-transform duration-300 group-hover:scale-[1.03]"
            />
            <span className="absolute inset-0 bg-black/25 transition-colors group-hover:bg-black/35" />
            <span className="relative z-10 flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-md transition-transform group-hover:scale-105">
              <Play size={18} className="ml-0.5 fill-current" />
            </span>
          </button>
        )}
      </div>
    </div>
  );
}

/**
 * Participant learning experience videos.
 *
 * Compliance rule:
 * - Retains all existing YouTube Short IDs from the codebase.
 * - Uses lazy-loaded thumbnails with zero autoplay on page load.
 * - Never invents names, quotes or star ratings.
 * - Excludes unverified videos from the Google Ads landing page (/masterclass).
 */
export function Testimonials({
  variant = "homepage",
}: {
  variant?: "homepage" | "ads" | "sitelink";
}) {
  const testimonialsEnabled =
    (import.meta.env["VITE_TESTIMONIALS_ENABLED"] as string | undefined) === "true";

  const items = PARTICIPANT_VIDEOS.items.filter((item) =>
    variant === "ads" ? item.complianceVerified : true,
  );

  if (!testimonialsEnabled || items.length === 0) return null;

  return (
    <section id="participant-videos" className="mx-auto max-w-4xl scroll-mt-24 px-4 py-14 sm:py-16">
      <div className="max-w-2xl">
        <p className="label-caps text-xs text-[var(--brass)]">Participant Perspectives</p>
        <h2 className="mt-2 font-display text-2xl font-bold text-foreground sm:text-3xl">
          {PARTICIPANT_VIDEOS.heading}
        </h2>
        <p className="mt-3 text-base leading-relaxed text-muted-foreground">
          {PARTICIPANT_VIDEOS.supportingCopy}
        </p>
      </div>
      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
        {items.map((video) => (
          <LazyShortCard key={video.id} video={video} />
        ))}
      </div>
    </section>
  );
}
