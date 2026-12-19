import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Code2,
  Mail,
  Workflow,
  type LucideIcon,
} from "lucide-react";
import { SITE } from "@/data/site";
import { AUTOMATIONS } from "@/data/workflows";
import type { TechLogoName } from "@/data/tech-icons";
import { CopyEmail } from "@/components/CopyEmail";
import { HeroSketch, WalkerDivider } from "@/components/Doodles";
import { TechLogo } from "@/components/TechLogo";

/* ------------------------------------------------------------------ */
/* small data for the home page                                        */
/* ------------------------------------------------------------------ */

type StackGroup = {
  title: string;
  icon: LucideIcon;
  blurb: string;
  items: { name: string; logo: TechLogoName }[];
};

const STACK_GROUPS: StackGroup[] = [
  {
    title: "Build",
    icon: Code2,
    blurb: "Web apps, sites and the data behind them.",
    items: [
      { name: "Next.js", logo: "nextjs" },
      { name: "React", logo: "react" },
      { name: "TypeScript", logo: "typescript" },
      { name: "JavaScript", logo: "javascript" },
      { name: "Node.js", logo: "nodejs" },
      { name: "Tailwind CSS", logo: "tailwindcss" },
      { name: "Supabase", logo: "supabase" },
      { name: "Vite", logo: "vite" },
      { name: "Vercel", logo: "vercel" },
    ],
  },
  {
    title: "Automate",
    icon: Workflow,
    blurb: "n8n workflows, Python services and the tools they connect.",
    items: [
      { name: "n8n", logo: "n8n" },
      { name: "Python", logo: "python" },
      { name: "FastAPI", logo: "fastapi" },
      { name: "OpenAI", logo: "openai" },
      { name: "PostgreSQL", logo: "postgresql" },
      { name: "REST APIs", logo: "openapi" },
      { name: "Google Workspace", logo: "google" },
      { name: "Slack", logo: "slack" },
      { name: "Telegram", logo: "telegram" },
    ],
  },
];

type Service = {
  title: string;
  body: string;
  bullets: string[];
  cta: string;
  subject: string;
};

const SERVICES: Service[] = [
  {
    title: "Web apps",
    body: "Client portals, internal dashboards and tools your team uses every day. I build the interface, the database and sign-in, then deploy it ready for real users.",
    bullets: [
      "Client portals with private logins and per-client data",
      "Multi-tenant workspaces with roles and permissions",
      "Built in Next.js, React, TypeScript and Supabase",
    ],
    cta: "Start a web app project",
    subject: "Project inquiry: web app",
  },
  {
    title: "Workflow automation",
    body: "Repetitive work that runs itself: leads scored and routed to the right person, an inbox sorted and answered, outreach drafted for your review, questions answered in Slack or Telegram. I build it in n8n around the tools you already use, with a person approving anything that matters.",
    bullets: [
      "Leads scored, routed and flagged in Slack or email",
      "Inbox triage that separates replies, declines and noise",
      "Drafts and alerts that wait for your approval before sending",
    ],
    cta: "Automate a workflow",
    subject: "Project inquiry: workflow automation",
  },
  {
    title: "Python backends & AI pipelines",
    body: "Lead scoring, company lookups, deduplication and clean records, handled by a backend your automations call. I build it in Python and FastAPI with Postgres or Supabase storing the data, so the logic lives in one place and your records stay clean.",
    bullets: [
      "Lead scoring and qualification for inbound forms",
      "Company lookups, enrichment and duplicate checks",
      "Postgres or Supabase storage with reporting and CSV exports",
    ],
    cta: "Build a Python service",
    subject: "Project inquiry: Python backend",
  },
  {
    title: "Marketing sites",
    body: "Landing pages and brand sites with real art direction: editorial layouts, custom typography and motion that stays out of the way. I design and build them in React, Vite and Tailwind CSS, and deploy on Vercel.",
    bullets: [
      "Single-page and editorial sites with custom art direction",
      "Responsive layouts with WCAG AA contrast and keyboard access",
      "Self-hosted fonts and deployment on Vercel",
    ],
    cta: "Brief me on a site",
    subject: "Project inquiry: website",
  },
];

/* ------------------------------------------------------------------ */
/* small components                                                    */
/* ------------------------------------------------------------------ */

function GithubMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
    </svg>
  );
}

function Chip({ children }: { children: ReactNode }) {
  return (
    <span className="rounded-full border border-line px-3 py-1 text-xs font-medium text-muted">
      {children}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* page                                                                */
/* ------------------------------------------------------------------ */

export default function Home() {
  return (
    <>
      {/* ============================== HERO ============================== */}
      <section className="mx-auto max-w-6xl px-5 pb-16 pt-10 md:px-8 md:pb-24 md:pt-16">
        <div className="grid items-center gap-10 md:grid-cols-[1.15fr_0.85fr]">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-line bg-card px-3.5 py-1.5 text-[13px] font-medium text-muted">
              <span className="relative flex h-2 w-2">
                <span className="doodle-pulse absolute inline-flex h-full w-full rounded-full bg-live opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-live" />
              </span>
              Available for freelance projects and full-time roles
            </p>

            <h1 className="mt-6 font-display text-[2.7rem] font-bold leading-[0.95] tracking-tight sm:text-6xl md:text-[3.6rem] lg:text-[clamp(3.1rem,4.9vw,4.1rem)]">
              I build web apps{" "}
              <span className="lg:block">
                and the{" "}
                <em className="font-serif font-normal italic text-accent">
                  automations
                </em>
              </span>{" "}
              <span className="lg:block">behind them.</span>
            </h1>

            <div className="mt-6 flex items-center gap-4">
              <span className="avatar-bob relative block h-12 w-12 shrink-0 overflow-hidden rounded-full border border-line bg-paper shadow-[0_6px_16px_-8px_rgba(17,17,17,0.35)] md:h-14 md:w-14">
                <Image
                  src="/images/alex-memoji.webp"
                  alt="3D memoji avatar of Alex"
                  fill
                  sizes="(max-width: 768px) 96px, 112px"
                  className="object-cover"
                />
              </span>
              <p className="max-w-xl text-base text-muted md:text-lg">
                I&apos;m Alex—I ship custom software, AI agents, and workflows that cut out repetitive manual work
              </p>
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="#work"
                className="rounded-card bg-ink px-5 py-3 text-sm font-semibold text-bg transition-opacity hover:opacity-85"
              >
                See my work
              </Link>
              <a
                href={`mailto:${SITE.email}?subject=Project%20inquiry`}
                className="rounded-card border border-line px-5 py-3 text-sm font-semibold transition-colors hover:border-ink"
              >
                Email me
              </a>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[520px]">
            <HeroSketch className="h-auto w-full" />
          </div>
        </div>
      </section>

      {/* ============================== WORK ============================== */}
      <section
        id="work"
        aria-labelledby="work-heading"
        className="mx-auto max-w-6xl scroll-mt-24 px-5 py-20 md:px-8 md:py-28"
      >
        <h2
          id="work-heading"
          className="font-display text-4xl font-bold tracking-tight md:text-5xl"
        >
          Work
        </h2>
        <p className="mt-3 max-w-xl text-base text-muted md:text-lg">
          Two live web projects and four n8n automation case studies—each broken down step by step
        </p>

        {/* featured projects */}
        <div className="mt-10 grid gap-6 md:mt-14 md:grid-cols-2">
          <a
            href={SITE.clientosUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="proj-card group flex flex-col rounded-card border border-line bg-card p-5 md:p-6"
          >
            <div className="overflow-hidden rounded-[calc(var(--radius)*0.75)] border border-line bg-paper">
              <Image
                src="/images/clientos.jpg"
                alt="ClientOS landing page with the headline 'Every client project in one clear place' beside a dark product screenshot."
                width={1280}
                height={808}
                sizes="(max-width: 768px) 100vw, 50vw"
                className="proj-img h-auto w-full"
              />
            </div>
            <div className="mt-5 flex items-center gap-2 text-xs font-medium text-muted">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-live" />
                Live
              </span>
              <span aria-hidden="true">·</span>
              <span>Web app · personal project</span>
            </div>
            <h3 className="mt-2 font-display text-2xl font-bold tracking-tight md:text-3xl">
              ClientOS
            </h3>
            <p className="mt-2 text-sm text-muted md:text-base">
              A client-operations workspace for freelancers and small studios:
              clients, projects, milestones, tasks, a private client portal and
              messaging in one app.
            </p>
            <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-accent">
              Visit clientos.space
              <ArrowUpRight
                className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
              <span className="sr-only"> (opens in a new tab)</span>
            </span>
          </a>

          <a
            href={SITE.roamUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="proj-card group flex flex-col rounded-card border border-line bg-card p-5 md:p-6"
          >
            <div className="overflow-hidden rounded-[calc(var(--radius)*0.75)] border border-line bg-paper">
              <Image
                src="/images/roam-hero.png"
                alt="ROAM homepage: a coastal photo at dusk with the headline 'The world, a little closer', navigation links and an Explore escapes button."
                width={1440}
                height={900}
                sizes="(max-width: 768px) 100vw, 50vw"
                className="proj-img h-auto w-full"
              />
            </div>
            <div className="mt-5 flex items-center gap-2 text-xs font-medium text-muted">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-live" />
                Live demo
              </span>
              <span aria-hidden="true">·</span>
              <span>Front-end study</span>
            </div>
            <h3 className="mt-2 font-display text-2xl font-bold tracking-tight md:text-3xl">
              ROAM
            </h3>
            <p className="mt-2 text-sm text-muted md:text-base">
              A single-page site for a fictional premium travel brand, made as
              a study in art direction, editorial layout and restrained motion.
            </p>
            <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-accent">
              Visit live demo
              <ArrowUpRight
                className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
              <span className="sr-only"> (opens in a new tab)</span>
            </span>
          </a>

          {AUTOMATIONS.map((a) => (
            <Link
              key={a.slug}
              href={`/work/${a.slug}`}
              className="proj-card group flex flex-col rounded-card border border-line bg-card p-5 md:p-6"
            >
              <div className="flex items-center gap-2 text-xs font-medium text-muted">
                <Workflow className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                n8n workflow · sample build
              </div>
              <h3 className="mt-2 font-display text-2xl font-bold tracking-tight">
                {a.title}
              </h3>
              <p className="mt-1.5 text-sm text-muted md:text-base">{a.short}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {a.tags.map((tag) => (
                  <Chip key={tag}>{tag}</Chip>
                ))}
              </div>
              <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-accent">
                Open case study
                <ArrowRight
                  className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </span>
            </Link>
          ))}
        </div>

        <p className="mt-6 max-w-3xl text-sm text-muted">
          The automation case studies are sample workflows exported from n8n and
          sanitised for sharing. Each includes an interactive map of the
          workflow, a node-by-node breakdown and the JSON to import into your own
          n8n.
        </p>
      </section>

      <WalkerDivider />

      {/* ============================== STACK ============================== */}
      <section
        id="stack"
        aria-labelledby="stack-heading"
        className="mx-auto max-w-6xl scroll-mt-24 px-5 py-20 md:px-8 md:py-28"
      >
        <h2
          id="stack-heading"
          className="font-display text-4xl font-bold tracking-tight md:text-5xl"
        >
          Stack
        </h2>
        <p className="mt-3 max-w-xl text-base text-muted md:text-lg">
          What I build with, grouped by the job it does.
        </p>

        <div className="mt-10 grid gap-6 md:mt-14 md:grid-cols-2">
          {STACK_GROUPS.map((group) => {
            const Icon = group.icon;
            return (
              <div
                key={group.title}
                className="rounded-card border border-line bg-card p-5 md:p-6"
              >
                <div className="flex items-center gap-2 text-lg font-semibold">
                  <Icon className="h-4 w-4 text-accent" aria-hidden="true" />
                  {group.title}
                </div>
                <p className="mt-2 text-sm text-muted">{group.blurb}</p>
                <ul role="list" className="mt-5 flex flex-wrap gap-3">
                  {group.items.map((item) => (
                    <li
                      key={item.name}
                      className="flex items-center gap-2 rounded-full border border-line bg-bg py-2 pl-3 pr-4 text-sm font-medium"
                    >
                      <TechLogo name={item.logo} className="h-4 w-4" />
                      {item.name}
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </section>

      {/* ============================== SERVICES ============================== */}
      <section
        id="services"
        aria-labelledby="services-heading"
        className="mx-auto max-w-6xl scroll-mt-24 px-5 py-20 md:px-8 md:py-28"
      >
        <h2
          id="services-heading"
          className="font-display text-4xl font-bold tracking-tight md:text-5xl"
        >
          Services
        </h2>
        <p className="mt-3 max-w-2xl text-base text-muted md:text-lg">
          I can build the app, automate the work behind it, or handle both end to end.
        </p>

        <div className="mt-10 grid gap-6 md:mt-14 md:grid-cols-2">
          {SERVICES.map((service, i) => (
            <article
              key={service.title}
              className="flex flex-col rounded-card border border-line bg-card p-6 md:p-8"
            >
              <span className="font-hand text-3xl leading-none text-accent">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="mt-3 font-display text-2xl font-bold tracking-tight md:text-3xl">
                {service.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-muted md:text-base">
                {service.body}
              </p>
              <ul role="list" className="mt-5 space-y-2.5">
                {service.bullets.map((b) => (
                  <li key={b} className="flex gap-2.5 text-sm text-ink/85">
                    <Check
                      className="mt-0.5 h-4 w-4 shrink-0 text-accent"
                      aria-hidden="true"
                    />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
              <a
                href={`mailto:${SITE.email}?subject=${encodeURIComponent(service.subject)}`}
                className="mt-6 inline-flex items-center gap-1.5 self-start text-sm font-semibold text-accent transition-opacity hover:opacity-80"
              >
                {service.cta}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </article>
          ))}
        </div>

        <div className="mt-6 flex flex-col items-start justify-between gap-6 rounded-card bg-ink p-6 text-bg md:flex-row md:items-center md:p-8">
          <div>
            <h3 className="font-display text-2xl font-bold tracking-tight md:text-3xl">
              Tell me what you need built.
            </h3>
            <p className="mt-2 max-w-xl text-sm text-bg/75 md:text-base">
              Send over what you&apos;re building, what&apos;s getting in the way
              and the tools you already use. I&apos;ll reply with questions and
              a clear next step.
            </p>
          </div>
          <a
            href={`mailto:${SITE.email}?subject=Project%20inquiry`}
            className="shrink-0 rounded-card bg-bg px-5 py-3 text-sm font-semibold text-ink transition-opacity hover:opacity-90"
          >
            Email me about a project
          </a>
        </div>
      </section>

      {/* ============================== CONTACT ============================== */}
      <section
        id="contact"
        aria-labelledby="contact-heading"
        className="mx-auto max-w-6xl scroll-mt-24 px-5 pb-10 pt-20 md:px-8 md:pt-28"
      >
        <h2
          id="contact-heading"
          className="font-display text-4xl font-bold tracking-tight md:text-5xl"
        >
          Contact
        </h2>
        <p className="mt-4 max-w-xl text-base text-muted md:text-lg">
          Have a project in mind, or a role you&apos;re hiring for? My inbox is
          open.
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-4">
          <a
            href={`mailto:${SITE.email}`}
            className="inline-block break-words font-display text-2xl font-bold tracking-tight underline decoration-accent decoration-4 underline-offset-8 transition-colors hover:text-accent sm:text-3xl md:text-5xl"
          >
            {SITE.email}
          </a>
          <CopyEmail />
        </div>
        <ul role="list" className="mt-10 flex gap-3">
          <li>
            <a
              href={SITE.github}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub (opens in a new tab)"
              className="grid h-12 w-12 place-items-center rounded-full border border-line bg-card transition-colors hover:border-ink"
            >
              <GithubMark className="h-5 w-5" />
            </a>
          </li>
          <li>
            <a
              href={`mailto:${SITE.email}`}
              aria-label="Email Alex"
              className="grid h-12 w-12 place-items-center rounded-full border border-line bg-card transition-colors hover:border-ink"
            >
              <Mail className="h-5 w-5" aria-hidden="true" />
            </a>
          </li>
        </ul>
      </section>
    </>
  );
}
