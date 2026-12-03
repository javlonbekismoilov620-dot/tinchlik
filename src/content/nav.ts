export const NAV = [
  { href: "/tinchlanish", label: "Tinchlanish", hint: "Bir lahza o‘zing uchun" },
  { href: "/tovushlar", label: "Tovushlar", hint: "Tabiat tovushlari" },
  { href: "/taskin", label: "Taskin", hint: "Ko‘ngilga taskin" },
  { href: "/qalbga-yaqin", label: "Qalbga yaqin", hint: "Ma’naviy osoyishtalik" },
  { href: "/kongildosh", label: "Ko‘ngildosh", hint: "Suhbatdosh" },
  { href: "/kundalik", label: "Kundalik", hint: "Ichki kundaligim" },
] as const;

export const SECONDARY_NAV = [
  { href: "/haqida", label: "SUKUN haqida" },
  { href: "/maxfiylik", label: "Maxfiylik siyosati" },
] as const;

export const SITE = {
  name: "SUKUN",
  title: "SUKUN — Ko‘ngilga taskin, qalbga osoyishtalik",
  description:
    "Shoshilinch hayotdan bir lahza tanaffus. Tabiat tovushlari, sokin mashqlar va qalbga yaqin fikrlar orqali o‘zingga vaqt ajrat.",
  url: process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || "https://sukun.vercel.app",
};
