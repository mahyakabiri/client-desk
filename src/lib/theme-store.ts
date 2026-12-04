"use client";

export type Theme = "light" | "dark";

const listeners = new Set<() => void>();
let cached: Theme | null = null;

function computeTheme(): Theme {
  const stored = localStorage.getItem("theme");
  if (stored === "light" || stored === "dark") return stored;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function getThemeSnapshot(): Theme {
  if (cached === null) cached = computeTheme();
  return cached;
}

/** Matches the root layout's pre-hydration script, which only ever sets an explicit theme attribute; absent that, light is the server-rendered default. */
export function getServerThemeSnapshot(): Theme {
  return "light";
}

export function subscribeTheme(onStoreChange: () => void): () => void {
  listeners.add(onStoreChange);
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  const onMediaChange = () => {
    cached = computeTheme();
    onStoreChange();
  };
  media.addEventListener("change", onMediaChange);
  return () => {
    listeners.delete(onStoreChange);
    media.removeEventListener("change", onMediaChange);
  };
}

export function setTheme(theme: Theme): void {
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem("theme", theme);
  cached = theme;
  for (const listener of listeners) listener();
}
