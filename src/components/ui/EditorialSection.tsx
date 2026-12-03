import type { ReactNode } from "react";
import { Reveal } from "./Reveal";

/** A quiet two-column block: heading on the left, prose on the right. */
export function EditorialSection({ id, title, kicker, children }: { id?: string; title: ReactNode; kicker?: string; children: ReactNode }) {
  return (
    <Reveal as="section" className="grid gap-6 border-t border-line py-14 md:grid-cols-[17rem_1fr] md:gap-16 md:py-20">
      <div>
        {kicker && <p className="eyebrow mb-4">{kicker}</p>}
        <h2 id={id} className="font-display text-[clamp(1.6rem,2.6vw,2.2rem)] leading-tight text-ink">
          {title}
        </h2>
      </div>
      <div className="prose-calm max-w-2xl text-[1.06rem] leading-relaxed text-ink-2">{children}</div>
    </Reveal>
  );
}
