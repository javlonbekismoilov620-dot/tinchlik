import type { Metadata } from "next";
import Link from "next/link";
import { EditorialSection } from "@/components/ui/EditorialSection";
import { PageIntro } from "@/components/ui/PageIntro";

export const metadata: Metadata = {
  title: "SUKUN haqida",
  description: "SUKUN nima, nima uchun yaratilgan va nima emas. Tamoyillarimiz, chegaralarimiz va qiyin paytda kimga murojaat qilish mumkinligi.",
  alternates: { canonical: "/haqida" },
};

const PRINCIPLES = [
  ["Shoshiltirmaslik", "Hech qanday hisoblagich, ketma-ket kunlar yoki “yana kirish” eslatmalari yo‘q. Xohlaganingda kelasan, xohlaganingda ketasan."],
  ["Reklama va kuzatuv yo‘q", "Saytda reklama, analitika skriptlari va kuzatuv cookie’lari yo‘q. Kayfiyating hech qachon reklama uchun ishlatilmaydi."],
  ["Haqqoniylik", "Soxta sharhlar, o‘ylab topilgan raqamlar va bo‘sh va’dalar yo‘q. Nima qila olishimizni ham, nima qila olmasligimizni ham ochiq aytamiz."],
  ["Ehtiyotkorlik", "Diniy matnlar faqat aniq manbasi bilan beriladi. O‘z fikrlarimizni hech qachon oyat yoki hadis deb ko‘rsatmaymiz."],
] as const;

export default function AboutPage() {
  return (
    <div className="page-enter">
      <PageIntro eyebrow="SUKUN haqida" title="Shovqinli dunyoda kichkina sokin xona.">
        <p>
          «Sukun» — tinchlik, osoyishtalik degani. Bu sayt kun davomida bir lahza to‘xtab, nafas rostlab olish uchun yaratilgan: na
          shoshilish, na baho, na majburiyat.
        </p>
      </PageIntro>

      <div className="mx-auto max-w-6xl px-5 pb-28 sm:px-8">
        <EditorialSection title="Nega bu joy kerak?">
          <p>
            Ba’zan charchoq so‘z bilan aytib bo‘lmaydigan darajada og‘ir bo‘ladi. Ba’zan esa hech narsa bo‘lmagan, lekin ich baribir
            notinch. Shunday paytlarda katta maslahatlar emas, bir oz sukunat kerak bo‘ladi.
          </p>
          <p>
            SUKUN — o‘sha sukunat uchun. Bu yerda tabiat ovozlarini tinglash, sekin nafas olish, bir-ikki iliq fikr o‘qish yoki shunchaki
            hech narsa qilmay o‘tirish mumkin.
          </p>
        </EditorialSection>

        <EditorialSection title="Bu yerda nimalar bor">
          <ul className="space-y-3">
            <li>
              <Link href="/tinchlanish" className="text-ink underline-offset-4 hover:underline">Bir lahza o‘zing uchun</Link> — sekin nafas
              mashqi va beshta sokin manzara.
            </li>
            <li>
              <Link href="/tovushlar" className="text-ink underline-offset-4 hover:underline">Tabiat tovushlari</Link> — yomg‘ir, o‘rmon,
              dengiz va boshqa ovozlarni aralashtirib tinglash.
            </li>
            <li>
              <Link href="/taskin" className="text-ink underline-offset-4 hover:underline">Ko‘ngilga taskin</Link> — shoshilmasdan o‘qish
              uchun sokin fikrlar.
            </li>
            <li>
              <Link href="/qalbga-yaqin" className="text-ink underline-offset-4 hover:underline">Qalbga yaqin</Link> — manbasi aniq
              oyatlar va duolar.
            </li>
            <li>
              <Link href="/kongildosh" className="text-ink underline-offset-4 hover:underline">Ko‘ngildosh</Link> — tinglaydigan sun’iy
              intellekt suhbatdosh.
            </li>
            <li>
              <Link href="/kundalik" className="text-ink underline-offset-4 hover:underline">Ichki kundaligim</Link> — faqat o‘zing
              o‘qiydigan yozuvlar.
            </li>
          </ul>
        </EditorialSection>

        <EditorialSection title="SUKUN nima emas" kicker="Muhim">
          <p>
            SUKUN shifokor ham, psixolog ham emas. U tashxis qo‘ymaydi, davolamaydi va professional ruhiy yordam o‘rnini bosmaydi.
            Ko‘ngildosh — sun’iy intellekt: u tinglay oladi, lekin inson emas va yaqinlaring o‘rnini egallamaydi.
          </p>
          <p>
            Agar uzoq vaqtdan beri o‘zingni yomon his qilayotgan bo‘lsang, uyqu, ishtaha yoki kundalik hayoting izdan chiqqan bo‘lsa —
            shifokor yoki psixologga murojaat qilish kuchsizlik emas, o‘zingga g‘amxo‘rlikdir.
          </p>
        </EditorialSection>

        <EditorialSection title="Qiyin paytda" kicker="Yordam">
          <p>
            Agar hayotingga yoki boshqa birovning hayotiga xavf bo‘lsa, hoziroq <strong className="text-ink">112</strong> (yagona
            favqulodda xizmat) yoki <strong className="text-ink">103</strong> (tez tibbiy yordam) raqamiga qo‘ng‘iroq qil.
          </p>
          <div className="flex flex-wrap gap-3 !mt-6">
            <a href="tel:112" className="btn btn-primary">
              112 ga qo‘ng‘iroq
            </a>
            <a href="tel:103" className="btn btn-ghost">
              103 ga qo‘ng‘iroq
            </a>
          </div>
          <p>
            Ishonchli odamingga — oila a’zosi, do‘st, ustoz yoki imomga — hozir qanday ahvolda ekaningni aytib qo‘y. Yolg‘iz qolmaslik
            ba’zan eng katta yordam.
          </p>
        </EditorialSection>

        <EditorialSection title="Tamoyillarimiz">
          <dl className="grid gap-8 sm:grid-cols-2">
            {PRINCIPLES.map(([t, d]) => (
              <div key={t}>
                <dt className="font-display text-xl text-ink">{t}</dt>
                <dd className="mt-2">{d}</dd>
              </div>
            ))}
          </dl>
        </EditorialSection>

        <EditorialSection title="Tovush va manzaralar">
          <p>
            Saytdagi manzaralar kod yordamida chizilgan, tabiat tovushlari esa brauzeringning o‘zida real vaqtda hosil qilinadi. Shuning
            uchun begona yozuvlar va litsenziyasi noaniq fayllar ishlatilmagan. Tovushlar hech qachon o‘z-o‘zidan yoqilmaydi.
          </p>
        </EditorialSection>

        <EditorialSection title="Maxfiylik">
          <p>
            Kundaliging, saqlaganlaring va sozlamalaring sukut bo‘yicha faqat shu qurilmada turadi. Batafsil —{" "}
            <Link href="/maxfiylik" className="text-ink underline underline-offset-4">
              maxfiylik siyosatida
            </Link>
            .
          </p>
        </EditorialSection>
      </div>
    </div>
  );
}
