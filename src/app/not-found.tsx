import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Page not found",
};

export default function NotFound() {
  return (
    <section className="mx-auto flex max-w-6xl flex-col items-start px-5 py-24 md:px-8 md:py-36">
      <p className="font-hand text-3xl text-accent">404</p>
      <h1 className="mt-3 font-display text-5xl font-bold leading-[0.95] tracking-tight md:text-7xl">
        This page took a wrong turn.
      </h1>
      <p className="mt-5 max-w-xl text-base text-muted md:text-lg">
        The page you were looking for does not exist. The work is still on the
        home page.
      </p>
      <Link
        href="/#work"
        className="mt-8 rounded-card bg-ink px-5 py-3 text-sm font-semibold text-bg transition-opacity hover:opacity-85"
      >
        See my work
      </Link>
    </section>
  );
}
