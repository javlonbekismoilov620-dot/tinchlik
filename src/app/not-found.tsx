import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Sahifa topilmadi",
  robots: { index: false },
};

export default function NotFound() {
  return (
    <div className="page-enter mx-auto flex min-h-[80dvh] max-w-3xl flex-col justify-center px-5 pt-32 pb-24 sm:px-8">
      <p className="eyebrow anim-rise">404</p>
      <h1 className="font-display mt-6 text-[clamp(2.4rem,6vw,4.4rem)] leading-[1.05] text-ink anim-rise" style={{ ["--delay" as string]: "120ms" }}>
        Bu yo‘l hech qayerga olib bormadi.
      </h1>
      <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-2 anim-rise" style={{ ["--delay" as string]: "240ms" }}>
        Sahifa ko‘chgan yoki umuman bo‘lmagan bo‘lishi mumkin. Hech gap yo‘q — bir nafas ol va istagan joyingdan davom et.
      </p>
      <div className="mt-10 flex flex-wrap gap-3 anim-rise" style={{ ["--delay" as string]: "360ms" }}>
        <Link href="/" className="btn btn-primary">
          Bosh sahifa
        </Link>
        <Link href="/tinchlanish" className="btn btn-ghost">
          Bir oz tinchlanish
        </Link>
      </div>
    </div>
  );
}
