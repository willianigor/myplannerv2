"use client";

import { useEffect, useState } from "react";

import { cn } from "@/lib/utils";

type ThemePreference = "light" | "dark" | "system";

const storageKey = "atto-theme";

const options: Array<{
  value: ThemePreference;
  label: string;
}> = [
  { value: "light", label: "Claro" },
  { value: "system", label: "Sistema" },
  { value: "dark", label: "Escuro" },
];

function resolveTheme(theme: ThemePreference) {
  if (theme === "system") {
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }

  return theme;
}

function applyTheme(theme: ThemePreference) {
  const resolvedTheme = resolveTheme(theme);
  document.documentElement.dataset.themePreference = theme;
  document.documentElement.dataset.theme = resolvedTheme;
}

export function ThemeToggle() {
  const [theme, setTheme] = useState<ThemePreference>("system");

  useEffect(() => {
    const stored = localStorage.getItem(storageKey);
    const nextTheme: ThemePreference =
      stored === "light" || stored === "dark" || stored === "system" ? stored : "system";

    setTheme(nextTheme);
    applyTheme(nextTheme);

    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => {
      if ((document.documentElement.dataset.themePreference ?? "system") === "system") {
        applyTheme("system");
      }
    };

    media.addEventListener("change", onChange);

    return () => media.removeEventListener("change", onChange);
  }, []);

  function handleThemeChange(nextTheme: ThemePreference) {
    setTheme(nextTheme);
    localStorage.setItem(storageKey, nextTheme);
    applyTheme(nextTheme);
  }

  return (
    <div className="surface-soft inline-flex items-center gap-1 rounded-[18px] p-1">
      {options.map((option) => {
        const active = option.value === theme;

        return (
          <button
            key={option.value}
            className={cn(
              "rounded-[14px] px-3 py-2 text-[11px] font-medium uppercase tracking-[0.18em] transition",
              active
                ? "bg-[var(--accent)] text-white shadow-[0_10px_22px_rgba(25,76,57,0.22)]"
                : "text-[var(--text-muted)] hover:bg-[var(--surface-elevated)] hover:text-[var(--text-primary)]",
            )}
            onClick={() => handleThemeChange(option.value)}
            type="button"
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
