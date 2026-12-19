"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { SITE } from "@/data/site";

export function CopyEmail() {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(SITE.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      className="inline-flex items-center gap-2 rounded-full border border-line bg-card px-4 py-2 text-sm font-medium text-muted transition-colors hover:border-ink hover:text-ink"
      aria-label={copied ? "Email address copied" : "Copy email address"}
    >
      {copied ? (
        <>
          <Check className="h-4 w-4 text-live" aria-hidden="true" />
          <span className="text-live">Copied</span>
        </>
      ) : (
        <>
          <Copy className="h-4 w-4" aria-hidden="true" />
          <span>Copy email</span>
        </>
      )}
    </button>
  );
}
