"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, LogIn } from "lucide-react";
import { SocialAuthButtons } from "@/components/shared/SocialAuthButtons";
import { signIn, useSession } from "@/lib/auth-client";

function getSafeNextUrl(raw: string | null): string {
  if (raw && raw.startsWith("/") && !raw.startsWith("//")) {
    return raw;
  }
  return "/";
}

const OAUTH_ERROR_MESSAGES: Record<string, string> = {
  invalid_code:
    "OAuth sign-in failed while validating the authorization code. Please try again.",
  account_not_linked:
    "An account with this email already exists using another sign-in method. Please sign in with your original method, then link this provider from My Ideas.",
  access_denied: "Sign-in was cancelled.",
  state_mismatch: "Your sign-in session expired. Please try again.",
};

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextUrl = getSafeNextUrl(searchParams.get("next"));
  const urlError = searchParams.get("error");
  const { data: session } = useSession();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(
    urlError
      ? (OAUTH_ERROR_MESSAGES[urlError] ?? "Authentication failed. Please try again.")
      : null
  );
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (session?.user) {
      router.replace(nextUrl);
    }
  }, [session, router, nextUrl]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const { error: signInError } = await signIn.email({
      email: email.trim(),
      password,
    });

    setLoading(false);

    if (signInError) {
      setError(signInError.message ?? "Invalid email or password");
      return;
    }

    router.push(nextUrl);
    router.refresh();
  }

  return (
    <div className="auth-card">
      <p className="hero-kicker">CSCC Member Access</p>
      <h1 className="mt-2 text-2xl font-bold text-primary">
        Sign in to IdeaHub
      </h1>
      <p className="mt-1 text-sm text-muted">
        Propose ideas, vote on club initiatives, and join discussions.
      </p>

      {error && <div className="form-error mt-5">{error}</div>}

      <SocialAuthButtons callbackURL={nextUrl} onError={setError} />

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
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

        <div className="form-group">
          <div className="flex items-center justify-between">
            <label htmlFor="password" className="form-label">
              Password
            </label>
            <Link
              href="/forgot-password"
              className="text-xs font-medium text-brand-blue hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          <div className="password-wrap">
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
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
          <LogIn className="h-4 w-4" />
          {loading ? "Signing in..." : "Sign in"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-muted">
        New to CSCC IdeaHub?{" "}
        <Link
          href={
            nextUrl !== "/"
              ? `/register?next=${encodeURIComponent(nextUrl)}`
              : "/register"
          }
          className="font-medium text-brand-blue hover:underline"
        >
          Create an account
        </Link>
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <main className="auth-shell">
      <Suspense fallback={<div className="auth-card text-sm text-muted">Loading...</div>}>
        <LoginForm />
      </Suspense>
    </main>
  );
}
