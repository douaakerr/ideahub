"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Mail } from "lucide-react";
import { authClient } from "@/lib/auth-client";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const { error: reqError } = await authClient.requestPasswordReset({
        email: email.trim(),
        redirectTo: "/reset-password",
      });
      if (reqError) {
        setError(reqError.message ?? "Could not send reset link.");
        return;
      }
      setSent(true);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-shell">
      <div className="auth-card">
        <p className="hero-kicker">Account Recovery</p>
        <h1 className="mt-2 text-2xl font-bold text-primary">
          Forgot your password?
        </h1>
        <p className="mt-1 text-sm text-muted">
          Enter your email address and we&apos;ll send you a password reset link.
        </p>

        {sent ? (
          <div className="mt-6 flex flex-col gap-4">
            <div className="rounded-md border border-success/30 bg-success/10 px-3.5 py-2.5 text-sm text-success">
              If an account exists for <strong>{email}</strong>, a password
              reset link has been generated. (In local development, check your
              server terminal for the link.)
            </div>
            <Link href="/login" className="btn-secondary w-full">
              <ArrowLeft className="h-4 w-4" />
              Back to Sign in
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
            {error && <div className="form-error">{error}</div>}

            <div className="form-group">
              <label htmlFor="email" className="form-label">
                Email
              </label>
              <input
                id="email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="form-input"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary mt-1 w-full"
            >
              <Mail className="h-4 w-4" />
              {loading ? "Sending..." : "Send reset link"}
            </button>

            <Link
              href="/login"
              className="mt-2 inline-flex items-center justify-center gap-1.5 text-sm text-muted hover:text-primary"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Sign in
            </Link>
          </form>
        )}
      </div>
    </main>
  );
}
