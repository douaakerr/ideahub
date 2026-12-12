import { create } from "zustand";
import { persist } from "zustand/middleware";

export type Theme = "light" | "dark";

export interface ThemeOrigin {
  x: number;
  y: number;
}

interface ThemeState {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  toggleTheme: (origin?: ThemeOrigin) => void;
}

function applyTheme(theme: Theme) {
  if (typeof document !== "undefined") {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set, get) => ({
      theme: "light",
      setTheme: (theme) => {
        applyTheme(theme);
        set({ theme });
      },
      toggleTheme: (origin) => {
        const next: Theme = get().theme === "dark" ? "light" : "dark";

        const prefersReducedMotion =
          typeof window !== "undefined" &&
          window.matchMedia("(prefers-reduced-motion: reduce)").matches;

        const doc =
          typeof document !== "undefined"
            ? (document as Document & {
                startViewTransition?: (cb: () => void) => {
                  ready: Promise<void>;
                };
              })
            : null;

        if (!doc?.startViewTransition || prefersReducedMotion) {
          applyTheme(next);
          set({ theme: next });
          return;
        }

        const x = origin?.x ?? window.innerWidth / 2;
        const y = origin?.y ?? 0;
        const endRadius = Math.hypot(
          Math.max(x, window.innerWidth - x),
          Math.max(y, window.innerHeight - y)
        );

        const transition = doc.startViewTransition(() => {
          applyTheme(next);
          set({ theme: next });
        });

        transition.ready
          .then(() => {
            document.documentElement.animate(
              {
                clipPath: [
                  `circle(0px at ${x}px ${y}px)`,
                  `circle(${endRadius}px at ${x}px ${y}px)`,
                ],
              },
              {
                duration: 480,
                easing: "cubic-bezier(0.22, 1, 0.36, 1)",
                pseudoElement: "::view-transition-new(root)",
              }
            );
          })
          .catch(() => {
            // Fallback already applied inside startViewTransition callback
          });
      },
    }),
    {
      name: "ideahub-theme",
      onRehydrateStorage: () => (state) => {
        if (state) {
          applyTheme(state.theme);
        } else if (typeof window !== "undefined") {
          const prefersDark = window.matchMedia(
            "(prefers-color-scheme: dark)"
          ).matches;
          applyTheme(prefersDark ? "dark" : "light");
        }
      },
    }
  )
);
