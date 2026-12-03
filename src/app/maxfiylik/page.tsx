import type { Metadata } from "next";
import Link from "next/link";
import { EditorialSection } from "@/components/ui/EditorialSection";
import { PageIntro } from "@/components/ui/PageIntro";

export const metadata: Metadata = {
  title: "Maxfiylik siyosati",
  description: "SUKUN qanday ma’lumotlarni, qayerda va qancha muddat saqlaydi — oddiy tilda. Reklama yo‘q, kuzatuv yo‘q.",
  alternates: { canonical: "/maxfiylik" },
};

const ROWS = [
  ["Mavzu, harakat va ovoz sozlamalari", "Shu qurilmada (brauzer xotirasi)", "O‘zing o‘chirguningcha"],
  ["Saqlangan fikrlar va matnlar", "Shu qurilmada", "O‘zing o‘chirguningcha"],
  ["Kundalik yozuvlari", "Shu qurilmada; xohlasang parol bilan shifrlangan holda yoki hisobingda", "O‘zing o‘chirguningcha"],
  ["Ko‘ngildosh suhbati", "Brauzer oynasi yopilguncha (xohlasang shu qurilmada)", "Oyna yopilganda yoki o‘chirganingda"],
] as const;

export default function PrivacyPage() {
  return (
    <div className="page-enter">
      <PageIntro eyebrow="Maxfiylik siyosati" title="Sening hislaring — faqat seniki.">
        <p>
          Bu sahifada SUKUN qanday ma’lumotlar bilan ishlashini oddiy tilda tushuntiramiz. Qisqasi: reklama yo‘q, kuzatuv yo‘q, his-tuyg‘ularing
          hech kimga sotilmaydi.
        </p>
        <p className="mt-4 text-sm text-ink-3">Oxirgi yangilanish: 2026-yil 3-dekabr</p>
      </PageIntro>

      <div className="mx-auto max-w-6xl px-5 pb-28 sm:px-8">
        <EditorialSection title="Qisqacha">
          <dl className="divide-y divide-[var(--line)] border-y border-line md:hidden">
            {ROWS.map(([a, b, c]) => (
              <div key={a} className="py-4">
                <dt className="text-ink">{a}</dt>
                <dd className="mt-1">{b}</dd>
                <dd className="mt-1 text-sm text-ink-3">{c}</dd>
              </div>
            ))}
          </dl>
          <div className="hidden md:block">
            <table className="w-full border-collapse text-left text-[0.95rem]">
              <caption className="sr-only">Qaysi ma’lumot qayerda va qancha saqlanadi</caption>
              <thead>
                <tr className="border-b border-line text-ink-3">
                  <th scope="col" className="py-3 pr-4 font-normal">Ma’lumot</th>
                  <th scope="col" className="py-3 pr-4 font-normal">Qayerda</th>
                  <th scope="col" className="py-3 font-normal">Qancha</th>
                </tr>
              </thead>
              <tbody>
                {ROWS.map(([a, b, c]) => (
                  <tr key={a} className="border-b border-line align-top">
                    <th scope="row" className="py-4 pr-4 font-normal text-ink">{a}</th>
                    <td className="py-4 pr-4">{b}</td>
                    <td className="py-4">{c}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </EditorialSection>

        <EditorialSection title="Nimalarni yig‘maymiz">
          <p>
            SUKUN’da reklama, analitika xizmatlari, kuzatuv pikselleri va reklama cookie’lari yo‘q. Biz sening kimligingni, qayerdan
            kirganingni yoki saytda nima qilganingni kuzatmaymiz. Kayfiyat haqidagi belgilaring hech qachon reklama yoki profil tuzish
            uchun ishlatilmaydi.
          </p>
        </EditorialSection>

        <EditorialSection title="Shu qurilmada saqlanadiganlar">
          <p>
            Tanlagan mavzu (tun yoki tong), ovoz balandligi, nafas mashqi sozlamalari, saqlagan fikrlaring va kundaliging brauzeringning
            xotirasida (localStorage) turadi. Bu ma’lumotlar bizning serverimizga yuborilmaydi va biz ularni ko‘ra olmaymiz.
          </p>
          <p>
            Shuning uchun boshqa qurilmada ular ko‘rinmaydi. Brauzer ma’lumotlarini tozalasang, ular ham o‘chib ketadi. Kundalikdan
            istalgan payt nusxa (JSON fayl) olib qo‘yishing mumkin.
          </p>
        </EditorialSection>

        <EditorialSection title="Kundalik va parol">
          <p>
            Xohlasang, kundaligingni parol bilan qulflashing mumkin. Bunda yozuvlar brauzerning o‘zida AES-GCM usulida shifrlanadi, kalit
            esa parolingdan hosil qilinadi. Parol hech qayerga yuborilmaydi va saqlanmaydi.
          </p>
          <p>
            <strong className="text-ink">Muhim:</strong> parolni unutsang, yozuvlarni tiklab bo‘lmaydi — hatto biz ham tiklay olmaymiz.
          </p>
          <p>
            Agar sayt egasi hisob tizimini yoqqan bo‘lsa, elektron pochta orqali kirib, parol bilan qulflangan kundalikning zaxira
            nusxasini hisobingda saqlashing mumkin. Bu ixtiyoriy. Serverga faqat shifrlangan matn boradi: parolingsiz uni na biz, na
            boshqa birov o‘qiy oladi. Bu uchun elektron pochta manziling hisob tizimida saqlanadi. Zaxirani «Kundalik» sahifasidagi
            «Himoya» bo‘limidan istalgan payt o‘chirishing mumkin.
          </p>
        </EditorialSection>

        <EditorialSection title="Ko‘ngildosh bilan suhbat">
          <p>
            Ko‘ngildoshga yozgan xabaring javob tayyorlash uchun serverimiz orqali Anthropic kompaniyasining Claude sun’iy intellekt
            xizmatiga yuboriladi. Biz suhbatlarni o‘z serverimizda saqlamaymiz. Anthropic ma’lumotlarni o‘z siyosati asosida qayta ishlaydi.
          </p>
          <p>
            Suhbat tarixi sukut bo‘yicha faqat shu brauzer oynasida turadi va oyna yopilganda o‘chadi. Uni shu qurilmada saqlab qolishni
            o‘zing tanlashing yoki istalgan payt bir tugma bilan o‘chirishing mumkin.
          </p>
          <p>Iltimos, suhbatda to‘liq ism-familiya, manzil, telefon raqami kabi shaxsiy ma’lumotlarni yozma.</p>
        </EditorialSection>

        <EditorialSection title="Texnik ma’lumotlar">
          <p>
            Sayt joylashgan xosting xizmati xavfsizlik uchun odatiy texnik jurnallarni (masalan, IP manzil va so‘rov vaqti) qisqa muddat
            saqlashi mumkin. Ko‘ngildoshni suiiste’mol qilishdan himoya qilish uchun so‘rovlar soni IP manzil bo‘yicha server xotirasida
            vaqtincha sanaladi va saqlanmaydi.
          </p>
        </EditorialSection>

        <EditorialSection title="O‘chirish">
          <ul className="list-disc space-y-2 pl-5">
            <li>Kundalik: «Kundalik» sahifasining «Himoya» bo‘limidagi «Hammasini o‘chirish» tugmasi.</li>
            <li>Suhbat: «Ko‘ngildosh» sahifasidagi «Suhbatni o‘chirish» tugmasi.</li>
            <li>Saqlanganlar: har bir fikr yonidagi belgi orqali.</li>
            <li>Hammasi birdan: brauzer sozlamalarida shu sayt ma’lumotlarini tozalash.</li>
          </ul>
        </EditorialSection>

        <EditorialSection title="O‘zgarishlar">
          <p>
            Bu siyosat o‘zgarsa, yangilangan sanasi shu sahifada ko‘rsatiladi. SUKUN haqida umumiy ma’lumot —{" "}
            <Link href="/haqida" className="text-ink underline underline-offset-4">
              «SUKUN haqida»
            </Link>{" "}
            sahifasida.
          </p>
        </EditorialSection>
      </div>
    </div>
  );
}
