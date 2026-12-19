import Link from "next/link";
import { NAV, SITE } from "@/data/site";
import { LogoMark } from "@/components/LogoMark";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-bg/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 md:h-20 md:px-8">
        <Link
          href="/"
          aria-label="Alex — home"
          className="inline-flex items-center gap-2.5 text-ink"
        >
          <LogoMark className="h-[26px] w-[26px] md:h-7 md:w-7" />
          <span className="font-display text-xl font-bold tracking-tight md:text-2xl">
            Alex
          </span>
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-8 text-sm font-medium md:flex">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-muted transition-colors hover:text-ink"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <a
          href={`mailto:${SITE.email}`}
          className="rounded-full bg-ink px-4 py-2 text-sm font-semibold text-bg transition-opacity hover:opacity-85"
        >
          Email me
        </a>
      </div>
    </header>
  );
}
