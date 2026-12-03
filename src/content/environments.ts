import type { SoundId } from "./sounds";

export type EnvironmentId = "toglar" | "ormon" | "dengiz" | "yomgir" | "yulduzli";

export type EnvironmentMeta = {
  id: EnvironmentId;
  name: string;
  line: string;
  /** ambient mix: [night, morning] */
  ambience: { night: SoundId[]; morning: SoundId[] };
  swatch: string;
};

export const ENVIRONMENTS: EnvironmentMeta[] = [
  {
    id: "toglar",
    name: "Tog‘lar bag‘rida",
    line: "Sokin ko‘l, tuman va tog‘ cho‘qqilari.",
    ambience: { night: ["shamol", "tun"], morning: ["shamol", "qushlar"] },
    swatch: "linear-gradient(160deg,#b9cad8,#556a72)",
  },
  {
    id: "ormon",
    name: "O‘rmon ichida",
    line: "Daraxtlar orasidan tushayotgan yorug‘lik.",
    ambience: { night: ["ormon", "tun"], morning: ["ormon", "qushlar"] },
    swatch: "linear-gradient(160deg,#c9d3c6,#3f5246)",
  },
  {
    id: "dengiz",
    name: "Dengiz bo‘yida",
    line: "Qirg‘oqqa sekin kelib-ketayotgan to‘lqinlar.",
    ambience: { night: ["dengiz"], morning: ["dengiz"] },
    swatch: "linear-gradient(160deg,#f6dcc0,#5d7a8f)",
  },
  {
    id: "yomgir",
    name: "Yomg‘irli deraza",
    line: "Oynaga urilayotgan tomchilar, iliq xona.",
    ambience: { night: ["yomgir"], morning: ["yomgir"] },
    swatch: "linear-gradient(160deg,#9fb0bf,#1c2433)",
  },
  {
    id: "yulduzli",
    name: "Yulduzli tun",
    line: "Somon yo‘li ostida, tunning chuqur sukunati.",
    ambience: { night: ["tun", "shamol"], morning: ["tun", "shamol"] },
    swatch: "linear-gradient(160deg,#2a3354,#04070e)",
  },
];

export const ENV_BY_ID = Object.fromEntries(ENVIRONMENTS.map((e) => [e.id, e])) as Record<EnvironmentId, EnvironmentMeta>;

/** 4 · 2 · 6 — a slow rhythm of about five breaths a minute */
export const BREATH_PHASES = [
  { key: "in", label: "Nafas ol", seconds: 4 },
  { key: "hold", label: "Bir oz ushlab tur", seconds: 2 },
  { key: "out", label: "Sekin nafas chiqar", seconds: 6 },
] as const;

export const BREATH_CYCLE = BREATH_PHASES.reduce((s, p) => s + p.seconds, 0);

export const DURATIONS = [1, 3, 5] as const;
