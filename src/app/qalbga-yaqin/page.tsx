import type { Metadata } from "next";
import { Amiri_Quran } from "next/font/google";
import { SpiritualLibrary } from "@/components/spiritual/SpiritualLibrary";
import { PageIntro } from "@/components/ui/PageIntro";
import { Reveal } from "@/components/ui/Reveal";

const amiri = Amiri_Quran({
  weight: "400",
  subsets: ["arabic"],
  variable: "--font-amiri-quran",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Qalbga yaqin",
  description:
    "Qur’oni karimdan oyatlar va sahih duolar — arabcha matni, o‘qilishi, o‘zbekcha ma’no tarjimasi va aniq manbasi bilan.",
  alternates: { canonical: "/qalbga-yaqin" },
};

export default function QalbgaYaqinPage() {
  return (
    <div className={`page-enter ${amiri.variable}`}>
      <PageIntro eyebrow="Qalbga yaqin" title="Qalb sokinlik izlaganda.">
        <p>
          Bu bo‘lim ixtiyoriy. Bu yerda Qur’oni karimdan oyatlar va Payg‘ambarimiz ﷺ dan rivoyat qilingan duolar aniq manbasi bilan
          berilgan. Har bir matn yonida uning qayerdan olingani yozilgan.
        </p>
      </PageIntro>

      <SpiritualLibrary />

      <section aria-labelledby="sources-title" className="mx-auto max-w-6xl px-5 pb-32 sm:px-8">
        <Reveal className="grid gap-10 border-t border-line pt-14 md:grid-cols-[14rem_1fr] md:gap-16">
          <h2 id="sources-title" className="font-display text-2xl text-ink">
            Manbalar haqida
          </h2>
          <div className="prose-calm max-w-2xl text-ink-2">
            <p>
              Arabcha oyatlar Qirol Fahd majmuasi nashridagi Usmoniy yozuvdan so‘zma-so‘z olingan va ko‘rsatilgan sura hamda oyat raqami
              bilan harfma-harf solishtirilgan. Hadis va duolar ko‘rsatilgan to‘plamlardagi arabcha matn bilan solishtirilgan.
            </p>
            <p>
              O‘zbekcha matnlar — ma’no tarjimasi. Ular Qur’onning o‘zi emas va arabcha asl matn o‘rnini bosmaydi. «Mulohazalar»
              bo‘limidagi fikrlar esa SUKUN mualliflariniki: biz ularni hech qachon oyat yoki hadis deb ko‘rsatmaymiz.
            </p>
            <p>
              Diniy savollaringiz bo‘lsa, ishonchli imom yoki olimga murojaat qiling.
            </p>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
