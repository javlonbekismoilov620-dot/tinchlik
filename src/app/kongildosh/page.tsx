import type { Metadata } from "next";
import { Companion } from "@/components/companion/Companion";

export const metadata: Metadata = {
  title: "Ko‘ngildosh",
  description: "Seni shoshilmasdan tinglaydigan sokin suhbatdosh. Sun’iy intellekt — shifokor yoki psixolog o‘rnini bosmaydi.",
  alternates: { canonical: "/kongildosh" },
};

export default function KongildoshPage() {
  return (
    <div className="page-enter">
      <header className="mx-auto max-w-3xl px-5 pt-36 pb-10 sm:px-8 md:pt-40">
        <p className="eyebrow anim-rise">Ko‘ngildosh</p>
        <h1 className="font-display mt-5 text-[clamp(2.2rem,5vw,3.8rem)] leading-[1.08] text-ink anim-rise" style={{ ["--delay" as string]: "120ms" }}>
          Gapir. Men tinglayman.
        </h1>
        <p className="mt-5 max-w-xl text-lg leading-relaxed text-ink-2 anim-rise" style={{ ["--delay" as string]: "240ms" }}>
          Ko‘ngildosh seni baholamaydi va shoshiltirmaydi. U sun’iy intellekt: tinglay oladi, lekin inson ham, shifokor ham emas.
        </p>
      </header>
      <Companion />
    </div>
  );
}
