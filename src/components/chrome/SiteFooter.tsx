"use client";

import Link from "next/link";
import { NAV, SECONDARY_NAV } from "@/content/nav";
import { useMotionPref } from "@/lib/preferences";
import { MotionToggle } from "./SiteHeader";

export function SiteFooter() {
  const [pref, setPref] = useMotionPref();
  return (
    <footer className="site-chrome relative border-t border-line">
      <div className="mx-auto grid max-w-7xl gap-14 px-5 py-16 sm:px-8 md:grid-cols-[1.4fr_1fr_1fr] md:py-20">
        <div className="max-w-md">
          <p className="font-display text-3xl text-ink">Shoshilma.</p>
          <p className="mt-4 text-ink-2">
            SUKUN — bir lahza to‘xtab, nafas rostlash uchun sokin joy. U professional ruhiy yordam o‘rnini bosmaydi.
          </p>
          <p className="mt-6 text-sm text-ink-3">
            Hayotingizga xavf bo‘lsa, hoziroq <a className="text-ink underline underline-offset-4" href="tel:112">112</a> yoki{" "}
            <a className="text-ink underline underline-offset-4" href="tel:103">103</a> raqamiga qo‘ng‘iroq qiling.
          </p>
        </div>
        <nav aria-label="Bo‘limlar">
          <p className="eyebrow">Bo‘limlar</p>
          <ul className="mt-5 space-y-2.5">
            {NAV.map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="link-underline text-ink-2 hover:text-ink">
                  {n.hint}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <p className="eyebrow">SUKUN</p>
          <ul className="mt-5 space-y-2.5">
            {SECONDARY_NAV.map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="link-underline text-ink-2 hover:text-ink">
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-8">
            <MotionToggle pref={pref} setPref={setPref} />
          </div>
        </div>
      </div>
      <div className="mx-auto flex max-w-7xl flex-col gap-2 border-t border-line px-5 py-6 text-xs text-ink-3 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <p>© SUKUN. Tovushlar va manzaralar shu loyiha uchun yaratilgan.</p>
        <p>Reklama yo‘q. Kuzatuv yo‘q. Shoshilish yo‘q.</p>
      </div>
    </footer>
  );
}
