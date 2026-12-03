"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { SLEEP_OPTIONS, SOUNDS } from "@/content/sounds";
import { Icon } from "@/components/ui/Icon";
import { Range } from "@/components/ui/Range";
import { useSound } from "@/lib/sound/SoundProvider";
import { Visualizer } from "./Visualizer";

function useCountdown(endsAt: number | null) {
  const [now, setNow] = useState(0);
  useEffect(() => {
    if (!endsAt) return;
    const tick = () => setNow(Date.now());
    const first = setTimeout(tick, 0);
    const t = setInterval(tick, 1000);
    return () => {
      clearTimeout(first);
      clearInterval(t);
    };
  }, [endsAt]);
  if (!endsAt || !now) return null;
  const left = Math.max(0, Math.round((endsAt - now) / 1000));
  return `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`;
}

export function SoundLibrary() {
  const s = useSound();
  const remaining = useCountdown(s.sleepEndsAt);
  const [sleepChoice, setSleepChoice] = useState<number | null>(null);
  const anyActive = s.active.length > 0;

  // forget the chosen timer once it has run out
  const [lastEnds, setLastEnds] = useState(s.sleepEndsAt);
  if (lastEnds !== s.sleepEndsAt) {
    setLastEnds(s.sleepEndsAt);
    if (!s.sleepEndsAt) setSleepChoice(null);
  }

  return (
    <div className="mx-auto grid max-w-7xl gap-14 px-5 pb-32 sm:px-8 lg:grid-cols-[1fr_1.05fr] lg:gap-20">
      {/* the listening room */}
      <div className="lg:sticky lg:top-24 lg:self-start">
        <div className="relative mx-auto aspect-square w-full max-w-[30rem]">
          <Visualizer className="absolute inset-0 h-full w-full" label="Ijro etilayotgan tovushlarga javob beradigan yumaloq to‘lqin" />
          <div className="absolute inset-0 grid place-items-center text-center">
            <div aria-live="polite">
              {anyActive ? (
                <p className="font-display text-2xl text-ink">{s.paused ? "Pauzada" : "Tinglayapsan"}</p>
              ) : (
                <p className="max-w-[14rem] text-sm text-ink-2">Tovushni tanlang — u sekin, ohista boshlanadi.</p>
              )}
            </div>
          </div>
        </div>

        <div className="mx-auto mt-6 max-w-[30rem] space-y-7">
          <div className="flex items-center gap-3">
            <button
              type="button"
              disabled={!anyActive}
              onClick={s.paused ? s.resume : s.pause}
              className="btn btn-primary h-12 w-12 shrink-0 p-0 disabled:opacity-40"
              aria-label={s.paused ? "Davom ettirish" : "Pauza"}
            >
              <Icon name={s.paused ? "play" : "pause"} />
            </button>
            <div className="flex-1">
              <div className="flex items-center justify-between text-xs text-ink-3">
                <span id="master-label">Umumiy ovoz</span>
                <span className="tabular-nums">{Math.round(s.master * 100)}%</span>
              </div>
              <Range value={s.master} onChange={s.setMaster} label="Umumiy ovoz balandligi" />
            </div>
            <button
              type="button"
              disabled={!anyActive}
              onClick={s.stopAll}
              className="btn btn-quiet shrink-0 disabled:opacity-40"
            >
              To‘xtatish
            </button>
          </div>

          <fieldset>
            <legend className="flex w-full items-center justify-between text-xs text-ink-3">
              <span className="flex items-center gap-2">
                <Icon name="moon-clock" size={16} /> Uyqu taymeri
              </span>
              {remaining && <span className="tabular-nums text-ink-2">{remaining} qoldi</span>}
            </legend>
            <div className="mt-3 flex flex-wrap gap-2" role="radiogroup" aria-label="Uyqu taymeri">
              <button
                type="button"
                role="radio"
                aria-checked={sleepChoice === null}
                className="chip"
                onClick={() => {
                  setSleepChoice(null);
                  s.setSleep(null);
                }}
              >
                O‘chiq
              </button>
              {SLEEP_OPTIONS.map((m) => (
                <button
                  key={m}
                  type="button"
                  role="radio"
                  aria-checked={sleepChoice === m}
                  className="chip"
                  onClick={() => {
                    setSleepChoice(m);
                    s.setSleep(m);
                  }}
                >
                  {m} daq
                </button>
              ))}
            </div>
            <p className="mt-3 text-xs leading-relaxed text-ink-3">
              Vaqt tugashidan oldin tovushlar 30 soniya davomida asta-sekin pasayib, so‘ng o‘chadi.
            </p>
          </fieldset>
        </div>
      </div>

      {/* the library */}
      <div>
        {!s.supported && (
          <p className="mb-8 rounded-2xl border border-line p-5 text-ink-2">
            Afsuski, brauzeringiz Web Audio texnologiyasini qo‘llab-quvvatlamaydi. Tovushlarni eshitish uchun Safari, Chrome yoki
            Firefox brauzerining yangi versiyasidan foydalaning.
          </p>
        )}
        <ul className="border-t border-line">
          {SOUNDS.map((sound) => {
            const on = s.active.includes(sound.id);
            return (
              <li key={sound.id} className="border-b border-line">
                <div className="flex items-center gap-5 py-6">
                  <button
                    type="button"
                    onClick={() => s.toggle(sound.id)}
                    aria-pressed={on}
                    disabled={!s.supported}
                    className="group flex flex-1 items-center gap-5 text-left disabled:opacity-50"
                  >
                    <span className="relative grid h-14 w-14 shrink-0 place-items-center">
                      <span
                        className={`absolute inset-0 rounded-full transition-all duration-1000 ${on && !s.paused ? "anim-breath opacity-100" : "opacity-60"}`}
                        style={{
                          background: `radial-gradient(circle at 35% 30%, color-mix(in oklab, ${sound.tint} 40%, white), ${sound.tint} 70%)`,
                          boxShadow: on ? `0 0 40px -6px ${sound.tint}` : "none",
                        }}
                      />
                      <span className="relative text-[#10151d]">
                        <Icon name={on ? "pause" : "play"} size={18} />
                      </span>
                    </span>
                    <span className="min-w-0">
                      <span className="font-display block text-[1.6rem] leading-tight text-ink">{sound.name}</span>
                      <span className="mt-1 block text-sm text-ink-2">{sound.line}</span>
                    </span>
                    <span className="sr-only">{on ? "— ijro etilmoqda, to‘xtatish uchun bosing" : "— yoqish uchun bosing"}</span>
                  </button>
                </div>
                <AnimatePresence initial={false}>
                  {on && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="flex items-center gap-4 pb-6 pl-[4.75rem]">
                        <Icon name="volume" size={18} className="shrink-0 text-ink-3" />
                        <Range
                          value={s.layerVolumes[sound.id]}
                          onChange={(v) => s.setLayerVolume(sound.id, v)}
                          label={`${sound.name} balandligi`}
                        />
                        <span className="w-10 shrink-0 text-right text-xs text-ink-3 tabular-nums">
                          {Math.round(s.layerVolumes[sound.id] * 100)}%
                        </span>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </li>
            );
          })}
        </ul>

        <p className="mt-6 text-sm text-ink-3">
          Bir nechta tovushni birga yoqib, o‘zingga mos aralashma yarat. Ovoz balandligi shu qurilmada eslab qolinadi.
        </p>

        <details className="group mt-12 rounded-2xl border border-line p-6 open:bg-surface">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-ink">
            <span className="font-display text-xl">Bu tovushlar qanday yaratilgan?</span>
            <Icon name="plus" className="shrink-0 transition-transform duration-500 group-open:rotate-45" />
          </summary>
          <div className="prose-calm mt-5 space-y-4 text-sm leading-relaxed text-ink-2">
            <p>
              SUKUN tovushlari yozib olingan fayllar emas. Ular brauzeringizda shu daqiqaning o‘zida tabiat qonuniyatlariga
              o‘xshatib yaratiladi: yomg‘ir tomchilari, to‘lqin ritmi, qushlar sayrashi har safar biroz boshqacha yangraydi. Shu sabab
              ular hech kimning mualliflik huquqini buzmaydi va hech narsa yuklab olinmaydi.
            </p>
            <p>
              Brauzer yorlig‘i fonda bo‘lsa ham tovush davom etadi. Telefon ekrani qulflanganda ba’zi brauzerlar (ayniqsa iOS) ovozni
              to‘xtatishi mumkin — bu qurilma cheklovi.
            </p>
            <p>
              Sayt egasi litsenziyalangan yoki o‘zi yozib olgan tovushlarni ham qo‘shishi mumkin: fayllarni{" "}
              <code className="rounded bg-bg-3 px-1.5 py-0.5 text-xs">public/audio/</code> papkasiga joylab,{" "}
              <code className="rounded bg-bg-3 px-1.5 py-0.5 text-xs">src/content/sounds.ts</code> faylida tegishli tovushga{" "}
              <code className="rounded bg-bg-3 px-1.5 py-0.5 text-xs">file</code> manzilini yozish kifoya. Fayl yuklanmasa, avtomatik
              ravishda yaratilgan tovush ishlaydi.
            </p>
          </div>
        </details>
      </div>
    </div>
  );
}
