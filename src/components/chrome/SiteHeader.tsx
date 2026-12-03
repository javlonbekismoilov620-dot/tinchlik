"use client";

import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { NAV, SECONDARY_NAV } from "@/content/nav";
import { Icon } from "@/components/ui/Icon";
import { useMotionPref, useTheme } from "@/lib/preferences";

export function SiteHeader() {
  const pathname = usePathname();
  const [theme, setTheme] = useTheme();
  const [motionPref, setMotionPref] = useMotionPref();
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const lastY = useRef(0);
  const menuButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      setHidden(y > 160 && y > lastY.current + 4);
      if (y < lastY.current - 4) setHidden(false);
      lastY.current = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // close the menu on navigation
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        menuButton.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    // everything behind the menu is out of reach while it is open (the header stays usable)
    const behind = Array.from(document.querySelectorAll<HTMLElement>("#asosiy, body footer, [data-mini-player]"));
    behind.forEach((el) => el.setAttribute("inert", ""));
    const frame = requestAnimationFrame(() => document.querySelector<HTMLElement>("#site-menu a")?.focus());
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      behind.forEach((el) => el.removeAttribute("inert"));
      cancelAnimationFrame(frame);
    };
  }, [open]);

  const isActive = (href: string) => pathname === href || pathname.startsWith(href + "/");

  return (
    <>
      <header
        className={`site-chrome fixed inset-x-0 top-0 z-50 transition-[transform,background-color,border-color] duration-700 ease-[var(--ease-calm)] ${
          hidden && !open ? "-translate-y-full" : "translate-y-0"
        } ${scrolled && !open ? "border-b border-line bg-[color-mix(in_oklab,var(--bg)_82%,transparent)] backdrop-blur-md" : "border-b border-transparent"}`}
      >
        <div className="mx-auto flex h-[4.5rem] max-w-7xl items-center justify-between px-5 sm:px-8">
          <Link href="/" className="group flex items-center gap-3" aria-label="SUKUN — bosh sahifa">
            <Mark />
            <span className="text-[0.82rem] font-medium tracking-[0.42em] text-ink">SUKUN</span>
          </Link>

          <nav aria-label="Asosiy bo‘limlar" className="hidden lg:block">
            <ul className="flex items-center gap-1">
              {NAV.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={isActive(item.href) ? "page" : undefined}
                    className={`relative rounded-full px-3.5 py-2 text-[0.9rem] transition-colors duration-500 ${
                      isActive(item.href) ? "text-ink" : "text-ink-2 hover:text-ink"
                    }`}
                  >
                    {item.label}
                    {isActive(item.href) && (
                      <motion.span
                        layoutId="nav-dot"
                        className="absolute bottom-0.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-sage"
                        transition={{ type: "spring", stiffness: 200, damping: 30 }}
                      />
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className="grid h-11 w-11 place-items-center rounded-full text-ink-2 transition-colors duration-500 hover:text-ink"
              aria-label={theme === "dark" ? "Tong rejimiga o‘tish" : "Tun rejimiga o‘tish"}
              title={theme === "dark" ? "Tong" : "Tun"}
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={theme}
                  initial={{ opacity: 0, rotate: -40, scale: 0.8 }}
                  animate={{ opacity: 1, rotate: 0, scale: 1 }}
                  exit={{ opacity: 0, rotate: 40, scale: 0.8 }}
                  transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                  className="grid place-items-center"
                >
                  <Icon name={theme === "dark" ? "moon" : "sun"} />
                </motion.span>
              </AnimatePresence>
            </button>
            <button
              ref={menuButton}
              type="button"
              onClick={() => setOpen((v) => !v)}
              className="grid h-11 w-11 place-items-center rounded-full text-ink transition-colors lg:hidden"
              aria-expanded={open}
              aria-controls="site-menu"
              aria-label={open ? "Menyuni yopish" : "Menyuni ochish"}
            >
              <Icon name={open ? "close" : "menu"} size={22} />
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="site-menu"
            role="dialog"
            aria-label="Menyu"
            className="fixed inset-0 z-40 overflow-y-auto bg-bg lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="mx-auto flex min-h-full max-w-xl flex-col px-6 pt-28 pb-10">
              <nav aria-label="Menyu bo‘limlari">
                <ul className="space-y-1">
                  <motion.li initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}>
                    <Link href="/" className="block py-2 font-display text-[2.3rem] text-ink-2">
                      Bosh sahifa
                    </Link>
                  </motion.li>
                  {NAV.map((item, i) => (
                    <motion.li
                      key={item.href}
                      initial={{ opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.7, delay: 0.05 * (i + 1), ease: [0.22, 1, 0.36, 1] }}
                    >
                      <Link
                        href={item.href}
                        aria-current={isActive(item.href) ? "page" : undefined}
                        className={`flex items-baseline justify-between gap-4 py-2 ${isActive(item.href) ? "text-ink" : "text-ink-2"}`}
                      >
                        <span className="font-display text-[2.3rem]">{item.label}</span>
                        <span className="text-sm text-ink-3">{item.hint}</span>
                      </Link>
                    </motion.li>
                  ))}
                </ul>
              </nav>
              <div className="mt-auto space-y-6 pt-12">
                <MotionToggle pref={motionPref} setPref={setMotionPref} />
                <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-ink-3">
                  {SECONDARY_NAV.map((l) => (
                    <li key={l.href}>
                      <Link href={l.href} className="link-underline">
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

export function MotionToggle({ pref, setPref }: { pref: "system" | "reduced"; setPref: (p: "system" | "reduced") => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={pref === "reduced"}
      onClick={() => setPref(pref === "reduced" ? "system" : "reduced")}
      className="flex items-center gap-3 text-sm text-ink-2"
    >
      <span
        className={`relative inline-block h-6 w-10 rounded-full border transition-colors duration-500 ${
          pref === "reduced" ? "border-ink bg-ink" : "border-line-strong"
        }`}
      >
        <span
          className={`absolute top-1/2 h-4 w-4 -translate-y-1/2 rounded-full transition-all duration-500 ${
            pref === "reduced" ? "left-[1.1rem] bg-bg" : "left-1 bg-ink-3"
          }`}
        />
      </span>
      Harakatlarni kamaytirish
    </button>
  );
}

function Mark() {
  return (
    <svg width="26" height="26" viewBox="0 0 32 32" aria-hidden="true" className="text-ink">
      <circle cx="16" cy="13" r="5.2" fill="none" stroke="currentColor" strokeWidth="1.4" />
      <path d="M4 20.5h24" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M8.5 24.5h15M12.5 28h7" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" opacity="0.55" />
    </svg>
  );
}
