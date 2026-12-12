"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, UserPlus } from "lucide-react";
import { SocialAuthButtons } from "@/components/shared/SocialAuthButtons";
import { signUp, useSession } from "@/lib/auth-client";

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
  access_denied: "Sign-up was cancelled.",
  state_mismatch: "Your sign-up session expired. Please try again.",
};

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextUrl = getSafeNextUrl(searchParams.get("next"));
  const urlError = searchParams.get("error");
  const { data: session } = useSession();
  const [name, setName] = useState("");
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

    if (password.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }

    setLoading(true);

    const { error: signUpError } = await signUp.email({
      name: name.trim(),
      email: email.trim(),
      password,
    });

    setLoading(false);

    if (signUpError) {
      setError(signUpError.message ?? "Could not create account");
      return;
    }

    router.push(nextUrl);
    router.refresh();
  }

  return (
    <div className="auth-card">
      <p className="hero-kicker">University of Blida 1</p>
      <h1 className="mt-2 text-2xl font-bold text-primary">
        Join CSCC IdeaHub
      </h1>
      <p className="mt-1 text-sm text-muted">
        Create your member account to propose and vote on community ideas.
      </p>

      {error && <div className="form-error mt-5">{error}</div>}

      <SocialAuthButtons callbackURL={nextUrl} onError={setError} />

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="form-group">
          <label htmlFor="name" className="form-label">
            Full Name
          </label>
          <input
            id="name"
            type="text"
            required
            minLength={2}
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
            className="form-input"
          />
        </div>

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
          <label htmlFor="password" className="form-label">
            Password
          </label>
          <div className="password-wrap">
            <input
              id="password"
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
          <UserPlus className="h-4 w-4" />
          {loading ? "Creating account..." : "Create account"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-muted">
        Already have an account?{" "}
        <Link
          href={
            nextUrl !== "/"
              ? `/login?next=${encodeURIComponent(nextUrl)}`
              : "/login"
          }
          className="font-medium text-brand-blue hover:underline"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <main className="auth-shell">
      <Suspense fallback={<div className="auth-card text-sm text-muted">Loading...</div>}>
        <RegisterForm />
      </Suspense>
    </main>
  );
}
