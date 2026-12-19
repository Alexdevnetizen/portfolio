import { SITE } from "@/data/site";

export function CaseCTA({
  heading,
  body,
  cta = "Email me about a project",
  subject = "Project inquiry",
}: {
  heading: string;
  body: string;
  cta?: string;
  subject?: string;
}) {
  return (
    <div className="mt-16 flex flex-col items-start justify-between gap-6 rounded-card bg-ink p-6 text-bg md:flex-row md:items-center md:p-8">
      <div>
        <h2 className="font-display text-2xl font-bold tracking-tight md:text-3xl">
          {heading}
        </h2>
        <p className="mt-2 max-w-xl text-sm text-bg/75 md:text-base">{body}</p>
      </div>
      <a
        href={`mailto:${SITE.email}?subject=${encodeURIComponent(subject)}`}
        className="shrink-0 rounded-card bg-bg px-5 py-3 text-sm font-semibold text-ink transition-opacity hover:opacity-90"
      >
        {cta}
      </a>
    </div>
  );
}
