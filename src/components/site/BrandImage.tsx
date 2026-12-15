import milan320Webp from "@/assets/milan-headshot-320.webp";
import milan640Webp from "@/assets/milan-headshot-640.webp";
import milan640Png from "@/assets/milan-headshot-640.png";
import oppLogo96Webp from "@/assets/opp-logo-96.webp";
import oppLogo96Png from "@/assets/opp-logo-96.png";

export function BrandLogo({
  className = "h-7 w-7 sm:h-8 sm:w-8 shrink-0 object-contain",
}: {
  className?: string;
}) {
  return (
    <picture>
      <source srcSet={oppLogo96Webp} type="image/webp" />
      <img
        src={oppLogo96Png}
        alt="OnePagePlan logo"
        width={32}
        height={32}
        decoding="async"
        className={className}
      />
    </picture>
  );
}

export function MilanPortrait({
  alt = "Milan Dodhia, Founder of OnePagePlan.in and Financial Educator",
  className = "w-full h-auto object-cover",
  sizes = "(max-width: 640px) 220px, 280px",
  priority = false,
}: {
  alt?: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
}) {
  return (
    <picture>
      <source
        srcSet={`${milan320Webp} 226w, ${milan640Webp} 451w`}
        sizes={sizes}
        type="image/webp"
      />
      <img
        src={milan640Png}
        alt={alt}
        width={451}
        height={640}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        fetchPriority={priority ? "high" : "auto"}
        className={className}
      />
    </picture>
  );
}
