import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { AUTOMATIONS } from "@/data/workflows";

const ORDER = AUTOMATIONS.map((a) => ({
  slug: a.slug,
  title: a.title,
  kind: "Automation",
}));

export function NextProject({ current }: { current: string }) {
  const idx = ORDER.findIndex((p) => p.slug === current);
  const next = ORDER[(idx + 1) % ORDER.length];

  return (
    <Link
      href={`/work/${next.slug}`}
      className="proj-card group mt-16 flex items-center justify-between gap-4 rounded-card border border-line bg-card p-5 md:p-6"
    >
      <div>
        <p className="text-xs font-medium uppercase tracking-wider text-muted">
          Next project · {next.kind}
        </p>
        <p className="mt-1 font-display text-2xl font-bold tracking-tight">
          {next.title}
        </p>
      </div>
      <ArrowRight
        className="h-5 w-5 shrink-0 text-accent transition-transform group-hover:translate-x-1"
        aria-hidden="true"
      />
    </Link>
  );
}
