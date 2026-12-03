import type { ReactNode } from "react";

/** The quiet editorial opening used at the top of inner pages. */
export function PageIntro({
  eyebrow,
  title,
  children,
  align = "left",
}: {
  eyebrow: string;
  title: ReactNode;
  children?: ReactNode;
  align?: "left" | "center";
}) {
  const center = align === "center";
  return (
    <header className={`mx-auto max-w-6xl px-5 pt-36 pb-12 sm:px-8 md:pt-44 md:pb-16 ${center ? "text-center" : ""}`}>
      <p className="eyebrow anim-rise">{eyebrow}</p>
      <h1
        className={`font-display mt-6 text-[clamp(2.4rem,6vw,5rem)] text-ink anim-rise ${center ? "mx-auto" : ""} max-w-4xl`}
        style={{ ["--delay" as string]: "120ms" }}
      >
        {title}
      </h1>
      {children && (
        <div
          className={`mt-7 max-w-2xl text-lg leading-relaxed text-ink-2 anim-rise ${center ? "mx-auto" : ""}`}
          style={{ ["--delay" as string]: "260ms" }}
        >
          {children}
        </div>
      )}
    </header>
  );
}
