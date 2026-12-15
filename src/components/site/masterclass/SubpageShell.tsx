import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";
import { StickyBar } from "@/components/site/StickyBar";
import { RegistrationProvider } from "@/components/site/registration-context";
import { buildBreadcrumbSchema } from "@/lib/seo";
import { SITE_URL } from "@/data/masterclass";

export type Crumb = { label: string; to?: string };

export function SubpageShell({
  crumbs,
  headerVariant = "default",
  footerVariant = "default",
  showHeaderCta = true,
  showStickyBar = true,
  children,
}: {
  crumbs: Crumb[];
  headerVariant?: "default" | "minimal";
  footerVariant?: "default" | "minimal";
  showHeaderCta?: boolean;
  showStickyBar?: boolean;
  children: ReactNode;
}) {
  const breadcrumbSchema = buildBreadcrumbSchema(
    crumbs.map((c) => ({
      name: c.label,
      url: c.to ? `${SITE_URL}${c.to}` : SITE_URL,
    })),
  );

  return (
    <RegistrationProvider variant="sitelink">
      <div className="flex min-h-screen flex-col overflow-x-clip bg-background text-foreground">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
        />
        <Header variant={headerVariant} showCta={showHeaderCta} />

        <main className="flex-1 pt-20 pb-12 sm:pt-24">
          <div className="mx-auto max-w-4xl px-4 pb-4">
            <Breadcrumb>
              <BreadcrumbList>
                {crumbs.map((crumb, idx) => {
                  const isLast = idx === crumbs.length - 1;
                  return (
                    <span key={crumb.label} className="inline-flex items-center gap-1.5">
                      <BreadcrumbItem>
                        {isLast || !crumb.to ? (
                          <BreadcrumbPage>{crumb.label}</BreadcrumbPage>
                        ) : (
                          <BreadcrumbLink asChild>
                            <Link to={crumb.to as "/"}>{crumb.label}</Link>
                          </BreadcrumbLink>
                        )}
                      </BreadcrumbItem>
                      {!isLast ? <BreadcrumbSeparator /> : null}
                    </span>
                  );
                })}
              </BreadcrumbList>
            </Breadcrumb>
          </div>
          {children}
        </main>

        <Footer variant={footerVariant} />
        {showStickyBar ? <StickyBar /> : null}
      </div>
    </RegistrationProvider>
  );
}
