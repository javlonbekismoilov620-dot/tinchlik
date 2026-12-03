/**
 * "Ko‘ngilga taskin" — original SUKUN reflections.
 * Written to be gentle and honest: no promises that everything will be fine,
 * no shaming of sadness, no toxic positivity.
 */

export type ReflectionCategoryId =
  | "umid"
  | "sabr"
  | "shukr"
  | "ozini-anglash"
  | "hayot"
  | "yolgizlik"
  | "yangi-boshlanish";

export type Reflection = {
  id: string;
  category: ReflectionCategoryId;
  text: string;
};

export const REFLECTION_CATEGORIES: Array<{ id: ReflectionCategoryId; name: string; line: string }> = [
  { id: "umid", name: "Umid", line: "Yorug‘lik hali ko‘rinmayotgan kunlar uchun." },
  { id: "sabr", name: "Sabr", line: "Shoshilmaslik va o‘zingga vaqt berish haqida." },
  { id: "shukr", name: "Shukr", line: "Kichik ne’matlarni ko‘ra olish san’ati." },
  { id: "ozini-anglash", name: "O‘zini anglash", line: "O‘z ichingga mehr bilan qarash." },
  { id: "hayot", name: "Hayot haqida", line: "Kunlar, yo‘llar va sekinlashish haqida." },
  { id: "yolgizlik", name: "Yolg‘izlik", line: "Yolg‘iz qolgandek his qilganingda." },
  { id: "yangi-boshlanish", name: "Yangi boshlanish", line: "Har qanday kunda qayta boshlash mumkin." },
];

const raw: Record<ReflectionCategoryId, string[]> = {
  umid: [
    "Umid — hamma narsa albatta yaxshi bo‘ladi, degan ishonch emas. U ertangi kunga eshikni ochiq qoldirishdir.",
    "Bugun yorug‘likni ko‘rmayotgan bo‘lsang ham, bu u yo‘q degani emas. Ba’zan quyosh bulut ortida sabr bilan turadi.",
    "Kichik bir umid ham yetarli. Katta mash’ala shart emas — bir qadam oldinni ko‘rishga yetadigan yorug‘lik kifoya.",
    "Ertangi kun qanday bo‘lishini hozir bilmaysan. Lekin u hali yozilmagan sahifa — bu ham bir imkoniyat.",
    "Hozir og‘ir bo‘lsa, bu holat abadiy degani emas. Hislar ham ob-havo kabi o‘zgarib turadi.",
    "Umid ba’zan juda jimgina keladi: bir piyola choy, tanish ovoz, derazadan tushgan yorug‘lik.",
    "Shu paytgacha qancha qiyin kunlarni bosib o‘tding. Bu sen o‘ylagandan bardoshliroq ekaningni ko‘rsatadi.",
  ],
  sabr: [
    "Sabr — tishni tishga qo‘yib chidash emas. U o‘zingga vaqt berish, har narsaning o‘z vaqtida pishishiga imkon berishdir.",
    "Daraxt bir kunda o‘smaydi. O‘zingdan ham bir kunda o‘zgarishni talab qilma.",
    "Har bir savolga hoziroq javob topishing shart emas. Ba’zi javoblar faqat vaqt bilan keladi.",
    "Sekin yurish ham yurishdir. Muhimi — to‘xtagan joyingdan yana bir qadam qo‘ya olishing.",
    "Vaziyatni o‘zgartira olmasang, unga bo‘lgan munosabatingni biroz yumshatib ko‘r. Bu ham sabrning bir ko‘rinishi.",
    "Qor ostidagi urug‘ ham kutadi. Kutish — hech narsa qilmaslik emas, ichkaridan tayyorlanishdir.",
    "Bugun faqat bugungi yukni ko‘tar. Ertangisini ertaga o‘ylarsan.",
  ],
  shukr: [
    "Shukr — og‘riqni inkor qilish emas. U og‘riq bilan birga bor bo‘lgan yaxshiliklarni ham ko‘ra olishdir.",
    "Shu so‘zlarni o‘qiyotganing, hozir nafas olayotganing — bular ham kichik ne’mat emas.",
    "Eng katta boyliklar ko‘pincha shovqinsiz bo‘ladi: tinch uyqu, iliq non, seni tushunadigan bir inson.",
    "Minnatdorlik ko‘zni kichik narsalarni ko‘rishga o‘rgatadi. Hayot esa asosan shu kichik narsalardan iborat.",
    "Kun oxirida bitta yaxshi lahzani eslab ko‘r. Bittasi ham yetarli.",
    "Seni o‘ylaydigan, sen uchun duo qiladigan odamlar bor. Ularning borligi ham shukr qilishga arziydi.",
    "Shukr qilish uchun hamma narsa joyida bo‘lishi shart emas. Bitta narsa joyida bo‘lsa ham, shundan boshlash mumkin.",
  ],
  "ozini-anglash": [
    "Qalbing charchagan bo‘lsa, unga biroz osoyishtalik ber.",
    "Bugun hamma narsaga ulgurishing shart emas. O‘zingga ham vaqt ajrat.",
    "His-tuyg‘ularing xato emas. Ular senga nima muhimligini aytib turgan ichki ovozdir.",
    "O‘zing bilan ham yaqin do‘sting bilan gaplashgandek mehr bilan gaplash.",
    "«Yo‘q» deyish ham o‘zingni asrashning bir yo‘li. Hamma yukni bir o‘zing ko‘tarishing shart emas.",
    "Charchaganingni tan olish zaiflik emas. Bu o‘zingni eshitayotganingning belgisi.",
    "Ba’zan eng to‘g‘ri savol shu: «Hozir menga aslida nima kerak?»",
  ],
  hayot: [
    "Har bir kuning bir xil o‘tishi shart emas. Ba’zan sekinlashish ham oldinga yurishning bir qismidir.",
    "Hayot poyga emas. Boshqalarning tezligi senikiga o‘xshashi shart emas.",
    "Eng yorug‘ kunlar ham, eng og‘ir kunlar ham o‘tadi. Ikkalasi ham bizga nimanidir o‘rgatib ketadi.",
    "Hamma narsani nazorat qila olmaysan. Ammo bugun o‘zingga qanday munosabatda bo‘lishni tanlay olasan.",
    "Mukammal kun bo‘lmasligi mumkin. Lekin «yetarlicha yaxshi» kun ham qadrlashga arziydi.",
    "To‘xtash — yo‘ldan adashish emas. Ba’zan yo‘lni yaxshiroq ko‘rish uchun bir nafas olish kerak.",
    "Kichik odatlar katta o‘zgarishlarni sekin, ammo ishonchli quradi.",
  ],
  yolgizlik: [
    "Yolg‘iz his qilish yolg‘iz ekaningni anglatmaydi. Hozir aynan shu tuyg‘uni boshdan kechirayotgan insonlar ko‘p.",
    "Yolg‘izlik ba’zan o‘z ovozingni eshitishing uchun sukunat beradi. Faqat unda uzoq qolib ketma.",
    "Kimgadir bitta qisqa xabar yozish ham ko‘prik qurishning boshlanishi bo‘lishi mumkin.",
    "Seni tushunadigan insonni hali uchratmagan bo‘lishing mumkin. Bu hech qachon uchratmaysan degani emas.",
    "Bugun o‘zingga hamroh bo‘l. O‘zing bilan sokin o‘tirish ham bir suhbat.",
    "Yordam so‘rash — birovga yuk bo‘lish emas. Seni yaxshi ko‘radiganlar yoningda bo‘lishni xohlaydi.",
    "Oy ham osmonda yolg‘iz ko‘rinadi. Ammo u butun tunni yoritib turadi.",
  ],
  "yangi-boshlanish": [
    "Har bir tong kechagi kunni takrorlash shart emasligini eslatib turadi.",
    "Boshlash uchun to‘liq tayyor bo‘lishni kutma. Tayyorlik ko‘pincha yo‘lda keladi.",
    "Yangi boshlanish katta bo‘lishi shart emas: bir stakan suv, ochilgan deraza, qisqa sayr — bular ham boshlanish.",
    "O‘tmishni o‘zgartira olmaysan, ammo keyingi sahifani o‘zing yozasan.",
    "Xato — oxiri emas. U ko‘pincha yangi yo‘lning birinchi belgisi bo‘ladi.",
    "Nimanidir qo‘yib yuborsang, qo‘llaring yangi narsa uchun bo‘shaydi.",
    "Kun yarmida ham yangidan boshlash mumkin. Tong faqat soatda emas, qarorda ham bo‘ladi.",
  ],
};

export const REFLECTIONS: Reflection[] = (Object.keys(raw) as ReflectionCategoryId[]).flatMap((category) =>
  raw[category].map((text, i) => ({ id: `${category}-${i + 1}`, category, text })),
);

export const REFLECTION_BY_ID = Object.fromEntries(REFLECTIONS.map((r) => [r.id, r])) as Record<string, Reflection>;

export const CATEGORY_NAME = Object.fromEntries(REFLECTION_CATEGORIES.map((c) => [c.id, c.name])) as Record<
  ReflectionCategoryId,
  string
>;

/** Gentle prompts for the daily journal. */
export const JOURNAL_PROMPTS = [
  "Bugun seni nima biroz yengillashtirdi?",
  "Hozir tanangda nimani his qilyapsan?",
  "Bugun o‘zingga qanday mehr ko‘rsatding?",
  "Qaysi kichik narsa uchun minnatdorsan?",
  "Hozir senga nima kerak: dam, so‘z yoki sukunat?",
  "Bugun nimani qo‘yib yuborishing mumkin?",
  "Seni bugun kim yoki nima jilmaytirdi?",
  "Ertaga o‘zingga qanday kichik yaxshilik qilmoqchisan?",
  "Bugungi kunning eng sokin lahzasi qaysi edi?",
  "Ichingda aytilmay qolgan biror gap bormi?",
];
