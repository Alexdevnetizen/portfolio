import { SITE } from "@/data/site";

export function SiteFooter() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto max-w-6xl px-5 py-8 text-sm text-muted md:px-8">
        <p>© 2026 {SITE.name}</p>
      </div>
    </footer>
  );
}
