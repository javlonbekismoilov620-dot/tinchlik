import type { Metadata } from "next";
import { SoundLibrary } from "@/components/sound/SoundLibrary";
import { PageIntro } from "@/components/ui/PageIntro";

export const metadata: Metadata = {
  title: "Tabiat tovushlari",
  description: "Yomg‘ir, o‘rmon, dengiz to‘lqinlari, qushlar, shamol, daryo va tungi tabiat. Tovushlarni aralashtiring, uyqu taymerini qo‘ying.",
  alternates: { canonical: "/tovushlar" },
};

export default function SoundsPage() {
  return (
    <div className="page-enter">
      <PageIntro eyebrow="Tabiat tovushlari" title="Ko‘zingni yum. Faqat tingla.">
        <p>
          Yomg‘ir, o‘rmon, to‘lqinlar va tun. Birini tanla yoki bir nechtasini qo‘shib, o‘zingga mos sukunat yarat. Tovush hech qachon
          o‘zi yoqilmaydi — faqat sen xohlaganingda.
        </p>
      </PageIntro>
      <SoundLibrary />
    </div>
  );
}
