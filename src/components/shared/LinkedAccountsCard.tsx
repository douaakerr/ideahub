"use client";

import { useState } from "react";
import { Link2 } from "lucide-react";
import { authClient } from "@/lib/auth-client";

export function LinkedAccountsCard() {
  const [loading, setLoading] = useState<"google" | "github" | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleLink(provider: "google" | "github") {
    setError(null);
    setLoading(provider);
    try {
      const { error: linkError } = await authClient.linkSocial({
        provider,
        callbackURL: "/my-ideas",
      });
      if (linkError) {
        setError(linkError.message ?? `Could not link ${provider}.`);
        setLoading(null);
      }
    } catch {
      setError(`Could not connect to ${provider}.`);
      setLoading(null);
    }
  }

  return (
    <section className="card mt-10">
      <div className="flex items-center gap-2">
        <Link2 className="h-4 w-4 text-primary" />
        <h2 className="text-base font-semibold text-primary">
          Connected Sign-In Methods
        </h2>
      </div>
      <p className="mt-1 text-sm text-muted">
        Link your Google or GitHub account securely while signed in so you can
        use multiple login methods.
      </p>

      {error && <div className="form-error mt-4">{error}</div>}

      <div className="mt-4 flex flex-wrap gap-3">
        <button
          type="button"
          disabled={loading !== null}
          onClick={() => handleLink("google")}
          className="btn-secondary"
        >
          {loading === "google" ? "Connecting..." : "Link Google"}
        </button>
        <button
          type="button"
          disabled={loading !== null}
          onClick={() => handleLink("github")}
          className="btn-secondary"
        >
          {loading === "github" ? "Connecting..." : "Link GitHub"}
        </button>
      </div>
    </section>
  );
}
