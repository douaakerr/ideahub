"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, KeyRound } from "lucide-react";
import { authClient } from "@/lib/auth-client";

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!token) {
    return (
      <div className="auth-card">
        <h1 className="text-xl font-bold text-primary">Invalid reset link</h1>
        <p className="mt-2 text-sm text-muted">
          This password reset link is missing or expired.
        </p>
        <Link href="/forgot-password" className="btn-primary mt-5 w-full">
          Request a new link
        </Link>
      </div>
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    setError(null);
    setLoading(true);

    try {
      const { error: resetError } = await authClient.resetPassword({
        newPassword: password,
        token: token!,
      });
      if (resetError) {
        setError(resetError.message ?? "Could not reset password.");
        return;
      }
      router.push("/login");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-card">
      <p className="hero-kicker">Account Recovery</p>
      <h1 className="mt-2 text-2xl font-bold text-primary">
        Set a new password
      </h1>
      <p className="mt-1 text-sm text-muted">
        Choose a strong password of at least 8 characters.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
        {error && <div className="form-error">{error}</div>}

        <div className="form-group">
          <label htmlFor="new-password" className="form-label">
            New Password
          </label>
          <div className="password-wrap">
            <input
              id="new-password"
              type={showPassword ? "text" : "password"}
              required
              minLength={8}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 8 characters"
              className="form-input pr-10"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="password-toggle"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="btn-primary mt-2 w-full"
        >
          <KeyRound className="h-4 w-4" />
          {loading ? "Resetting..." : "Reset password"}
        </button>
      </form>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <main className="auth-shell">
      <Suspense fallback={<div className="auth-card text-sm text-muted">Loading...</div>}>
        <ResetPasswordForm />
      </Suspense>
    </main>
  );
}
