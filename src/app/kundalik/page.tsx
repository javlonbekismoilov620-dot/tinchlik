import type { Metadata } from "next";
import { JournalApp } from "@/components/journal/JournalApp";
import { PageIntro } from "@/components/ui/PageIntro";

export const metadata: Metadata = {
  title: "Ichki kundaligim",
  description:
    "Kayfiyating, kun haqidagi fikrlaring va sokin lahzalar uchun shaxsiy kundalik. Yozuvlar faqat sening qurilmangda saqlanadi, xohlasang parol bilan shifrlanadi.",
  alternates: { canonical: "/kundalik" },
};

export default function KundalikPage() {
  return (
    <div className="page-enter">
      <PageIntro eyebrow="Ichki kundaligim" title="Bu sahifalar faqat seniki.">
        <p>
          Bugun nima bo‘lganini, ko‘nglingda nima borligini yoki seni tinchlantirgan kichik bir lahzani yozib qo‘y. Yozganlaring shu
          qurilmada qoladi — biz ularni ko‘ra olmaymiz.
        </p>
      </PageIntro>
      <JournalApp />
    </div>
  );
}
