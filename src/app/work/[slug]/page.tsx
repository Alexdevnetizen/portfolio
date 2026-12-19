import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Check, Download } from "lucide-react";
import { AUTOMATIONS, getAutomation } from "@/data/workflows";
import { WorkflowCanvas } from "@/components/WorkflowCanvas";
import { CaseCTA } from "@/components/CaseCTA";
import { NextProject } from "@/components/NextProject";

// Static case-study pages: params are read before rendering, so allow the route to block.
export const instant = false;

export function generateStaticParams() {
  return AUTOMATIONS.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const automation = getAutomation(slug);
  if (!automation) return {};
  return {
    title: `${automation.title} — n8n automation`,
    description: automation.lede,
  };
}

export default async function AutomationPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const automation = getAutomation(slug);
  if (!automation) notFound();

  return (
    <article className="mx-auto max-w-6xl px-5 pb-20 pt-8 md:px-8 md:pb-28 md:pt-12">
      <Link
        href="/#work"
        className="inline-flex items-center gap-1.5 text-sm text-muted transition-colors hover:text-ink"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        All work
      </Link>

      <p className="mt-8 text-sm font-semibold text-accent">{automation.eyebrow}</p>
      <h1 className="mt-3 font-display text-5xl font-bold leading-[0.95] tracking-tight md:text-7xl">
        {automation.title}
      </h1>
      <p className="mt-5 max-w-2xl text-lg text-muted md:text-xl">{automation.lede}</p>

      <dl className="mt-10 grid grid-cols-2 gap-px overflow-hidden rounded-card border border-line bg-line md:grid-cols-3">
        {automation.facts.map(([label, value]) => (
          <div key={label} className="bg-card px-4 py-3.5">
            <dt className="text-[11px] font-medium uppercase tracking-wider text-muted">
              {label}
            </dt>
            <dd className="mt-1 text-sm font-semibold">{value}</dd>
          </div>
        ))}
      </dl>

      <section aria-label="Interactive workflow canvas" className="mt-10 md:mt-14">
        <WorkflowCanvas files={automation.files} />
      </section>

      {/* What it does */}
      <section aria-labelledby="what-it-does" className="mt-16 md:mt-24">
        <h2
          id="what-it-does"
          className="font-display text-3xl font-bold tracking-tight md:text-4xl"
        >
          What it does
        </h2>
        <div className="mt-4 max-w-3xl space-y-4 text-base leading-relaxed text-[#3d3d3d] md:text-lg">
          {automation.summary.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
        {automation.scopeNote && (
          <p className="mt-6 max-w-3xl rounded-card border border-line bg-paper p-5 text-sm leading-relaxed text-muted">
            <b className="font-semibold text-ink">Scope note:</b> {automation.scopeNote}
          </p>
        )}
      </section>

      {/* Design choices */}
      <section aria-labelledby="choices" className="mt-16 md:mt-24">
        <h2 id="choices" className="font-display text-3xl font-bold tracking-tight md:text-4xl">
          Design choices
        </h2>
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {automation.highlights.map((h) => (
            <div key={h.title} className="rounded-card border border-line bg-card p-5 md:p-6">
              <h3 className="font-display text-lg font-bold tracking-tight">{h.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{h.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Run it yourself */}
      <section aria-labelledby="run" className="mt-16 md:mt-24">
        <h2 id="run" className="font-display text-3xl font-bold tracking-tight md:text-4xl">
          Run it yourself
        </h2>
        <p className="mt-3 max-w-2xl text-base text-muted md:text-lg">
          Download the sanitised workflow JSON and import it into your own n8n
          instance.
        </p>

        <div className="mt-8 grid gap-6 md:grid-cols-2">
          <div className="space-y-3">
            {automation.files.map((f) => (
              <a
                key={f.id}
                href={f.download}
                download
                className="group flex items-center justify-between gap-4 rounded-card border border-line bg-card p-4 transition-colors hover:border-ink md:p-5"
              >
                <div className="min-w-0">
                  <div className="truncate font-display text-base font-bold tracking-tight md:text-lg">
                    {f.exportedName}
                  </div>
                  <div className="mt-0.5 text-xs text-muted">
                    {f.tab} · {f.raw.nodes.length} nodes · JSON
                  </div>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-xs font-semibold text-accent transition-colors group-hover:border-accent">
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  Download
                </span>
              </a>
            ))}
            <p className="text-xs leading-relaxed text-muted">
              Files are the exact exports shown in the canvas above, with
              credentials, tokens and personal data removed.
            </p>
          </div>

          <div className="rounded-card border border-line bg-card p-5 md:p-6">
            <h3 className="font-display text-lg font-bold tracking-tight">Import order</h3>
            <ol className="mt-4 space-y-3">
              {automation.importSteps.map((step, i) => (
                <li key={i} className="flex gap-3 text-sm leading-relaxed text-ink/85">
                  <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-ink font-mono text-[11px] font-semibold text-bg">
                    {i + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* Integrations & setup */}
      <section aria-labelledby="setup" className="mt-16 md:mt-24">
        <h2 id="setup" className="font-display text-3xl font-bold tracking-tight md:text-4xl">
          Integrations &amp; setup
        </h2>
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          <div className="rounded-card border border-line bg-card p-5 md:p-6">
            <h3 className="font-display text-lg font-bold tracking-tight">
              Credentials &amp; services
            </h3>
            <ul role="list" className="mt-4 space-y-3">
              {automation.credentials.map((c) => (
                <li key={c} className="flex gap-2.5 text-sm leading-relaxed text-ink/85">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                  <span>{c}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-card border border-line bg-card p-5 md:p-6">
            <h3 className="font-display text-lg font-bold tracking-tight">
              Placeholders to replace
            </h3>
            <dl className="mt-4 space-y-4">
              {automation.placeholders.map(([key, desc]) => (
                <div key={key}>
                  <dt className="font-mono text-[12.5px] font-semibold text-ink">{key}</dt>
                  <dd className="mt-1 text-sm leading-relaxed text-muted">{desc}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
        <p className="mt-6 rounded-card border border-line bg-paper p-5 text-sm leading-relaxed text-muted">
          <b className="font-semibold text-ink">Sanitised export:</b> {automation.sanitization}
        </p>
      </section>

      <CaseCTA
        heading="Want an automation like this?"
        body="Tell me what you want automated and which tools you already use. I'll map the workflow and build it in n8n or Python."
        cta="Email me about an automation"
        subject="Project inquiry: automation"
      />

      <NextProject current={automation.slug} />
    </article>
  );
}
