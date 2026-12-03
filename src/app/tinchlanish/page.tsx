import type { Metadata } from "next";
import Link from "next/link";
import { BreathingExperience } from "@/components/calm/BreathingExperience";
import { Reveal } from "@/components/ui/Reveal";

export const metadata: Metadata = {
  title: "Bir lahza o‘zing uchun",
  description: "Sekin nafas mashqi (4·2·6) va beshta sokin manzara: tog‘lar, o‘rmon, dengiz, yomg‘irli deraza va yulduzli tun.",
  alternates: { canonical: "/tinchlanish" },
};

export default function CalmPage() {
  return (
    <div className="page-enter">
      <BreathingExperience />
      <section className="mx-auto grid max-w-6xl gap-12 px-5 py-24 sm:px-8 md:grid-cols-3 md:py-32">
        <Reveal>
          <p className="eyebrow">Ritm</p>
          <h2 className="font-display mt-4 text-3xl text-ink">Nega 4 · 2 · 6?</h2>
          <p className="mt-4 text-ink-2">
            Bu daqiqasiga taxminan besh marta nafas olish degani. Ko‘pchilik uchun sekin nafas, ayniqsa nafas chiqarishni biroz
            cho‘zish, tanani bo‘shashtirib, fikrlarni sekinlashtiradi.
          </p>
        </Reveal>
        <Reveal delay={0.1}>
          <p className="eyebrow">Erkinlik</p>
          <h2 className="font-display mt-4 text-3xl text-ink">Majburiyat yo‘q</h2>
          <p className="mt-4 text-ink-2">
            Mashqni istalgan payt to‘xtatishing mumkin — tugmani bos yoki Esc tugmasini bos. Ritmga ulgurmasang ham hech narsa qilmaydi:
            o‘zingga qulay tarzda nafas ol.
          </p>
        </Reveal>
        <Reveal delay={0.2}>
          <p className="eyebrow">Ehtiyotkorlik</p>
          <h2 className="font-display mt-4 text-3xl text-ink">O‘zingni tingla</h2>
          <p className="mt-4 text-ink-2">
            Boshing aylansa yoki noqulaylik sezsang, mashqni to‘xtatib, odatdagidek nafas olishga qayt. Mashqdan keyin fikrlaringni{" "}
            <Link href="/kundalik" className="text-ink underline underline-offset-4">
              kundalikka
            </Link>{" "}
            yozib qo‘yishing mumkin.
          </p>
        </Reveal>
      </section>
    </div>
  );
}
