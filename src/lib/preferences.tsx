"use client";

import { MotionConfig } from "motion/react";
import { useCallback, useSyncExternalStore, type ReactNode } from "react";
import { KEYS, writeString } from "./storage";

export type Theme = "light" | "dark";
export type MotionPref = "system" | "reduced";

/**
 * Theme and motion preferences live on <html> as data attributes. A tiny
 * inline script (see layout.tsx) sets them before first paint, so there is
 * never a flash of the wrong theme. React reads them through an external store.
 */

function subscribeHtml(callback: () => void) {
  const observer = new MutationObserver(callback);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme", "data-motion"],
  });
  const media = window.matchMedia("(prefers-reduced-motion: reduce)");
  media.addEventListener("change", callback);
  return () => {
    observer.disconnect();
    media.removeEventListener("change", callback);
  };
}

export function useTheme(): [Theme, (next: Theme) => void] {
  const theme = useSyncExternalStore(
    subscribeHtml,
    () => (document.documentElement.dataset.theme === "light" ? "light" : "dark"),
    () => "dark" as Theme,
  );
  const setTheme = useCallback((next: Theme) => {
    const root = document.documentElement;
    root.dataset.theme = next;
    root.style.colorScheme = next;
    writeString(KEYS.theme, next);
    const meta = document.querySelector('meta[name="theme-color"]:not([media])');
    if (meta) meta.setAttribute("content", next === "dark" ? "#0a0f1a" : "#f3efe7");
  }, []);
  return [theme, setTheme];
}

export function useMotionPref(): [MotionPref, (next: MotionPref) => void] {
  const pref = useSyncExternalStore(
    subscribeHtml,
    () => (document.documentElement.dataset.motion === "reduced" ? "reduced" : "system"),
    () => "system" as MotionPref,
  );
  const setPref = useCallback((next: MotionPref) => {
    const root = document.documentElement;
    if (next === "reduced") root.dataset.motion = "reduced";
    else delete root.dataset.motion;
    writeString(KEYS.motion, next);
  }, []);
  return [pref, setPref];
}

/** True when the visitor (OS setting or in-site toggle) asked for less motion. */
export function useCalmMotion(): boolean {
  return useSyncExternalStore(
    subscribeHtml,
    () =>
      document.documentElement.dataset.motion === "reduced" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
}

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [pref] = useMotionPref();
  return (
    <MotionConfig reducedMotion={pref === "reduced" ? "always" : "user"}>
      {children}
    </MotionConfig>
  );
}

export const themeBootScript = `(function(){try{var d=document.documentElement;var t=localStorage.getItem('${KEYS.theme}');if(t!=='light'&&t!=='dark'){t=window.matchMedia('(prefers-color-scheme: light)').matches?'light':'dark'}d.dataset.theme=t;d.style.colorScheme=t;if(localStorage.getItem('${KEYS.motion}')==='reduced'){d.dataset.motion='reduced'}}catch(e){document.documentElement.dataset.theme='dark'}})();`;
