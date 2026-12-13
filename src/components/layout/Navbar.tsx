"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Lightbulb,
  LogOut,
  Menu,
  Moon,
  Plus,
  Shield,
  Sun,
  UserRound,
  X,
} from "lucide-react";
import { signOut, useSession } from "@/lib/auth-client";
import { useIdeaModalStore } from "@/store/idea-modal.store";
import { useThemeStore } from "@/store/theme.store";

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const toggleTheme = useThemeStore((state) => state.toggleTheme);
  const openIdeaModal = useIdeaModalStore((state) => state.open);
  const [mobileOpen, setMobileOpen] = useState(false);

  function handleThemeClick(e: React.MouseEvent<HTMLButtonElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    toggleTheme({
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    });
  }

  async function handleSignOut() {
    await signOut();
    setMobileOpen(false);
    router.push("/");
    router.refresh();
  }

  const user = session?.user;
  const isAdmin = user?.role === "ADMIN";

  return (
    <header className="nav-header">
      <div className="nav-inner">
        <Link href="/" className="nav-brand">
          <Image
            src="/images/cscc_logo.jpg"
            alt="CSCC Logo"
            width={32}
            height={32}
            className="rounded-md object-cover"
          />
          <span>IdeaHub</span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
          <Link
            href="/"
            className={`nav-link ${pathname === "/" ? "nav-link-active" : ""}`}
          >
            <Lightbulb className="h-4 w-4" />
            Feed
          </Link>

          {user && (
            <>
              <Link
                href="/my-ideas"
                className={`nav-link ${pathname === "/my-ideas" ? "nav-link-active" : ""}`}
              >
                My Ideas
              </Link>
              <button type="button" onClick={openIdeaModal} className="nav-link">
                <Plus className="h-4 w-4" />
                Propose
              </button>
            </>
          )}

          {isAdmin && (
            <Link
              href="/admin"
              className={`nav-link ${pathname.startsWith("/admin") ? "nav-link-active" : ""}`}
            >
              <Shield className="h-4 w-4" />
              Admin
            </Link>
          )}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          <button
            type="button"
            onClick={handleThemeClick}
            className="nav-icon-btn"
            aria-label="Toggle color theme"
          >
            <Sun className="hidden h-4 w-4 transition-transform duration-200 dark:block" />
            <Moon className="h-4 w-4 transition-transform duration-200 dark:hidden" />
          </button>

          {isPending ? (
            <span className="px-3 text-xs text-muted">Loading...</span>
          ) : user ? (
            <div className="flex items-center gap-2">
              <Link
                href="/profile"
                className={`nav-link ${pathname === "/profile" ? "nav-link-active" : ""}`}
              >
                {user.image ? (
                  <Image src={user.image} alt="" width={28} height={28} unoptimized className="h-7 w-7 rounded-full object-cover" />
                ) : (
                  <UserRound className="h-4 w-4" />
                )}
                {user.username ? user.username : user.name}
              </Link>
              <button
                type="button"
                onClick={handleSignOut}
                className="btn-secondary"
              >
                <LogOut className="h-4 w-4" />
                Sign out
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link href="/login" className="btn-secondary">
                Sign in
              </Link>
              <Link href="/register" className="btn-primary">
                Join CSCC
              </Link>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <button
            type="button"
            onClick={handleThemeClick}
            className="nav-icon-btn"
            aria-label="Toggle color theme"
          >
            <Sun className="hidden h-4 w-4 transition-transform duration-200 dark:block" />
            <Moon className="h-4 w-4 transition-transform duration-200 dark:hidden" />
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="nav-icon-btn"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="nav-mobile-menu">
          <nav className="flex flex-col gap-1" aria-label="Mobile">
            <Link
              href="/"
              onClick={() => setMobileOpen(false)}
              className={`nav-link ${pathname === "/" ? "nav-link-active" : ""}`}
            >
              <Lightbulb className="h-4 w-4" />
              Feed
            </Link>

            {user && (
              <>
                <Link
                  href="/my-ideas"
                  onClick={() => setMobileOpen(false)}
                  className={`nav-link ${pathname === "/my-ideas" ? "nav-link-active" : ""}`}
                >
                  My Ideas
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    openIdeaModal();
                  }}
                  className="nav-link"
                >
                  <Plus className="h-4 w-4" />
                  Propose
                </button>
                <Link
                  href="/profile"
                  onClick={() => setMobileOpen(false)}
                  className={`nav-link ${pathname === "/profile" ? "nav-link-active" : ""}`}
                >
                  {user.image ? (
                    <Image src={user.image} alt="" width={28} height={28} unoptimized className="h-7 w-7 rounded-full object-cover" />
                  ) : (
                    <UserRound className="h-4 w-4" />
                  )}
                  {user.username ? user.username : "Profile"}
                </Link>
              </>
            )}

            {isAdmin && (
              <Link
                href="/admin"
                onClick={() => setMobileOpen(false)}
                className={`nav-link ${pathname.startsWith("/admin") ? "nav-link-active" : ""}`}
              >
                <Shield className="h-4 w-4" />
                Admin
              </Link>
            )}

            <div className="mt-3 flex flex-col gap-2 border-t border-border pt-3">
              {user ? (
                <>
                  <span className="px-3 text-sm font-medium text-foreground">
                    Signed in as {user.username ? user.username : user.name}
                  </span>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="btn-secondary w-full"
                  >
                    <LogOut className="h-4 w-4" />
                    Sign out
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/login"
                    onClick={() => setMobileOpen(false)}
                    className="btn-secondary w-full"
                  >
                    Sign in
                  </Link>
                  <Link
                    href="/register"
                    onClick={() => setMobileOpen(false)}
                    className="btn-primary w-full"
                  >
                    Join CSCC
                  </Link>
                </>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
