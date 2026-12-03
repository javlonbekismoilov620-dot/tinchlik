export type SoundId = "yomgir" | "ormon" | "dengiz" | "qushlar" | "shamol" | "daryo" | "tun";

export type SoundMeta = {
  id: SoundId;
  name: string;
  line: string;
  /** a hue used by the visualizer and the sound "swatch" */
  tint: string;
  /**
   * Optional path to a licensed or self-recorded audio file in /public/audio.
   * When set (and the file loads), it is played instead of the built-in
   * generative soundscape. Leave undefined to use the original synthesis.
   * Example: file: "/audio/yomgir.mp3"
   */
  file?: string;
};

export const SOUNDS: SoundMeta[] = [
  {
    id: "yomgir",
    name: "Yomg‘ir ovozi",
    line: "Derazaga tegib turgan mayin tomchilar.",
    tint: "#8fa6bf",
  },
  {
    id: "ormon",
    name: "O‘rmon shovqini",
    line: "Barglar orasidan o‘tayotgan shamol, uzoqdagi qush.",
    tint: "#8fa58a",
  },
  {
    id: "dengiz",
    name: "Dengiz to‘lqinlari",
    line: "Qirg‘oqqa kelib, ortga qaytayotgan suv.",
    tint: "#7f9fb3",
  },
  {
    id: "qushlar",
    name: "Qushlar sayrashi",
    line: "Tong otayotgan bog‘dagi sokin sayrash.",
    tint: "#c2b48c",
  },
  {
    id: "shamol",
    name: "Shamol ovozi",
    line: "Ochiq dalada sekin esayotgan shamol.",
    tint: "#a9b2bd",
  },
  {
    id: "daryo",
    name: "Daryo shildirashi",
    line: "Toshlar ustidan oqayotgan tiniq suv.",
    tint: "#86aab0",
  },
  {
    id: "tun",
    name: "Tungi tabiat",
    line: "Chigirtkalar qo‘shig‘i va tunning iliq sukunati.",
    tint: "#8d8fb0",
  },
];

export const SOUND_BY_ID = Object.fromEntries(SOUNDS.map((s) => [s.id, s])) as Record<SoundId, SoundMeta>;

export const SLEEP_OPTIONS = [15, 30, 45, 60] as const;
