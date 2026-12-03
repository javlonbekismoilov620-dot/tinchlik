import Link from "next/link";
import { HomeHero } from "@/components/home/HomeHero";
import { ReflectionOfTheMoment } from "@/components/reflections/ReflectionOfTheMoment";
import { Icon } from "@/components/ui/Icon";
import { Reveal } from "@/components/ui/Reveal";

const SPACES = [
  {
    href: "/tinchlanish",
    title: "Bir lahza o‘zing uchun",
    line: "Sekin nafas mashqi va beshta sokin manzara: tog‘, o‘rmon, dengiz, yomg‘irli deraza, yulduzli tun.",
  },
  {
    href: "/tovushlar",
    title: "Tabiat tovushlari",
    line: "Yomg‘ir, o‘rmon, to‘lqinlar, shamol. Istasang, ularni bir-biriga qo‘shib, o‘z sukunatingni yarat.",
  },
  {
    href: "/taskin",
    title: "Ko‘ngilga taskin",
    line: "Qisqa, samimiy o‘zbekcha fikrlar. Hech qanday va’da yo‘q — faqat yonma-yon o‘tirgan so‘zlar.",
  },
  {
    href: "/qalbga-yaqin",
    title: "Qalbga yaqin",
    line: "Manbasi ko‘rsatilgan oyatlar, duolar va sabr, umid, shukr haqida mulohazalar. Faqat xohlasang.",
  },
  {
    href: "/kongildosh",
    title: "Ko‘ngildosh",
    line: "Avval tinglaydigan, hukm qilmaydigan suhbatdosh. U shifokor emas — shunchaki sokin hamroh.",
  },
  {
    href: "/kundalik",
    title: "Ichki kundaligim",
    line: "Faqat o‘zing uchun yoziladigan daftar. Yozuvlaring sening qurilmangda qoladi.",
  },
];

export default function Home() {
  return (
    <>
      <HomeHero />

      <section className="relative mx-auto max-w-6xl px-5 py-28 sm:px-8 md:py-40">
        <Reveal>
          <p className="eyebrow">Bu qanday joy</p>
        </Reveal>
        <Reveal delay={0.1}>
          <p className="font-display mt-8 max-w-4xl text-[clamp(2rem,4.6vw,3.9rem)] leading-[1.08] text-ink">
            Shovqinli kunlar orasida sokin bir xona. Bu yerda hech kim sendan kuchli ko‘rinishni kutmaydi.
          </p>
        </Reveal>
        <Reveal delay={0.2}>
          <div className="mt-10 grid max-w-4xl gap-8 text-ink-2 md:grid-cols-2">
            <p>
              Charchagan bo‘lsang, ko‘ngling g‘ash bo‘lsa yoki shunchaki bir daqiqa jimlik istasang — kirib, o‘tir. Nafas ol, tingla,
              o‘qi. Yoki hech narsa qilma.
            </p>
            <p>
              SUKUN seni o‘zgartirishga urinmaydi va hech narsani va’da qilmaydi. U faqat sekinlashish uchun joy beradi: qancha kerak
              bo‘lsa, shuncha.
            </p>
          </div>
        </Reveal>
      </section>

      <section aria-labelledby="spaces-title" className="mx-auto max-w-6xl px-5 pb-28 sm:px-8 md:pb-40">
        <Reveal>
          <h2 id="spaces-title" className="eyebrow">
            Bu yerda nimalar bor
          </h2>
        </Reveal>
        <ol className="mt-10 border-t border-line">
          {SPACES.map((s, i) => (
            <Reveal as="li" key={s.href} delay={i * 0.06} className="border-b border-line">
              <Link
                href={s.href}
                className="group grid grid-cols-[2.5rem_1fr_auto] items-baseline gap-x-4 gap-y-2 py-8 transition-colors duration-700 sm:grid-cols-[4rem_1fr_1.1fr_auto] md:py-10"
              >
                <span className="text-sm text-ink-3 tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                <span className="font-display text-[clamp(1.6rem,3vw,2.5rem)] leading-tight text-ink transition-transform duration-700 ease-[var(--ease-calm)] group-hover:translate-x-2">
                  {s.title}
                </span>
                <span className="col-start-2 text-ink-2 sm:col-start-3 sm:row-start-1">{s.line}</span>
                <span className="col-start-3 row-start-1 self-center text-ink-3 transition-all duration-700 ease-[var(--ease-calm)] group-hover:translate-x-1 group-hover:text-ink sm:col-start-4">
                  <Icon name="arrow-right" />
                </span>
              </Link>
            </Reveal>
          ))}
        </ol>
      </section>

      <section aria-labelledby="today-title" className="relative overflow-hidden border-y border-line bg-bg-2 px-5 py-28 sm:px-8 md:py-36">
        <Reveal>
          <h2 id="today-title" className="eyebrow mb-12 text-center">
            Bugun uchun bir fikr
          </h2>
        </Reveal>
        <Reveal delay={0.1}>
          <ReflectionOfTheMoment />
        </Reveal>
        <Reveal delay={0.2} className="mt-12 text-center">
          <Link href="/taskin" className="link-underline text-sm text-ink-2 hover:text-ink">
            Barcha fikrlar
          </Link>
        </Reveal>
      </section>

      <section aria-labelledby="breath-title" className="mx-auto grid max-w-6xl items-center gap-16 px-5 py-28 sm:px-8 md:grid-cols-[1.1fr_1fr] md:py-40">
        <div>
          <Reveal>
            <h2 id="breath-title" className="font-display text-[clamp(2.1rem,4.6vw,3.8rem)] leading-[1.05] text-ink">
              Hozir, shu yerda — bitta nafas.
            </h2>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="mt-7 max-w-md text-ink-2">
              To‘rt soniya burun orqali sekin nafas ol. Ikki soniya ushlab tur. Olti soniya davomida sekin chiqar. Yelkalaring qanday
              bo‘shashayotganini sez.
            </p>
          </Reveal>
          <Reveal delay={0.2}>
            <Link href="/tinchlanish" className="btn btn-ghost mt-10">
              To‘liq mashqni boshlash
              <Icon name="arrow-right" size={18} />
            </Link>
          </Reveal>
        </div>
        <Reveal delay={0.15} className="relative mx-auto grid aspect-square w-full max-w-[22rem] place-items-center">
          <div className="absolute inset-0 rounded-full border border-line" />
          <div className="absolute inset-[12%] rounded-full border border-line" />
          <div
            aria-hidden="true"
            className="anim-breath h-[62%] w-[62%] rounded-full bg-[radial-gradient(circle_at_35%_30%,color-mix(in_oklab,var(--glow)_90%,white),color-mix(in_oklab,var(--sage)_70%,var(--mist))_60%,color-mix(in_oklab,var(--mist)_40%,transparent)_100%)] shadow-[0_0_120px_-20px_var(--glow)]"
          />
        </Reveal>
      </section>

      <section className="mx-auto max-w-6xl px-5 pb-28 sm:px-8 md:pb-36">
        <Reveal className="grid gap-10 rounded-[2rem] border border-line p-8 sm:p-12 md:grid-cols-[auto_1fr] md:gap-16">
          <p className="eyebrow pt-1">Ochiq gap</p>
          <div className="max-w-2xl space-y-5 text-ink-2">
            <p className="font-display text-2xl leading-snug text-ink sm:text-3xl">
              SUKUN shifokor ham, psixolog ham emas.
            </p>
            <p>
              U og‘ir kunda bir oz yengillik berishi mumkin, ammo professional yordam o‘rnini bosmaydi. Agar uzoq vaqtdan beri o‘zingni
              yaxshi his qilmayotgan bo‘lsang, ishonchli inson yoki mutaxassis bilan gaplashishni o‘ylab ko‘r.
            </p>
            <p>
              Hayotingga xavf tug‘ilgan bo‘lsa, hoziroq{" "}
              <a href="tel:112" className="text-ink underline underline-offset-4">
                112
              </a>{" "}
              yoki{" "}
              <a href="tel:103" className="text-ink underline underline-offset-4">
                103
              </a>{" "}
              raqamiga qo‘ng‘iroq qil.
            </p>
            <Link href="/haqida" className="link-underline inline-block pt-2 text-sm text-ink">
              SUKUN haqida batafsil
            </Link>
          </div>
        </Reveal>
      </section>
    </>
  );
}
