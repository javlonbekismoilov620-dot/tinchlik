/**
 * "Qalbga yaqin" — optional spiritual reflections.
 *
 * Rules this file follows:
 *  - Every Qur’an verse is cited by surah and verse number.
 *  - Every hadith/dua is cited by collection and hadith number.
 *  - Uzbek renderings are meaning translations (ma’no tarjimasi), not the Qur’an itself.
 *  - SUKUN's own reflections live in a separate list and are always labelled
 *    as such; they are never attributed to the Qur’an or hadith.
 *
 * Provenance: the Qur’an excerpts are copied word for word from the Uthmani text
 * of the King Fahd Complex (as published by quranenc.com, via the quran-json
 * dataset) and were matched letter by letter against the cited surah and verse.
 * The hadith texts were matched against the Arabic of the cited collections
 * (hadith-json dataset). Before publishing changes, still have a qualified
 * person check the Arabic against a printed mushaf and the collections (see README).
 */

export type SpiritualKind = "oyat" | "duo" | "hadis";

export type SpiritualText = {
  id: string;
  kind: SpiritualKind;
  theme: "sabr" | "umid" | "shukr" | "tavakkul" | "xotirjamlik";
  arabic: string;
  /** Uzbek Latin pronunciation, given where it helps with recitation */
  transliteration?: string;
  meaning: string;
  /** human readable source line */
  source: string;
  /** optional note about context or grading */
  note?: string;
};

export const THEME_NAME: Record<SpiritualText["theme"], string> = {
  sabr: "Sabr",
  umid: "Umid",
  shukr: "Shukr",
  tavakkul: "Tavakkul",
  xotirjamlik: "Xotirjamlik",
};

export const SPIRITUAL_TEXTS: SpiritualText[] = [
  // ── Qur’on oyatlari ──────────────────────────────────────────
  {
    id: "sharh-5-6",
    kind: "oyat",
    theme: "umid",
    arabic: "فَإِنَّ مَعَ ٱلۡعُسۡرِ يُسۡرًا ﴿٥﴾ إِنَّ مَعَ ٱلۡعُسۡرِ يُسۡرٗا ﴿٦﴾",
    transliteration: "Fa inna ma’al ‘usri yusro. Inna ma’al ‘usri yusro.",
    meaning: "Bas, albatta, qiyinchilik bilan birga yengillik bor. Albatta, qiyinchilik bilan birga yengillik bor.",
    source: "Sharh (Inshiroh) surasi, 5–6-oyatlar",
  },
  {
    id: "rad-28",
    kind: "oyat",
    theme: "xotirjamlik",
    arabic: "ٱلَّذِينَ ءَامَنُواْ وَتَطۡمَئِنُّ قُلُوبُهُم بِذِكۡرِ ٱللَّهِۗ أَلَا بِذِكۡرِ ٱللَّهِ تَطۡمَئِنُّ ٱلۡقُلُوبُ",
    meaning:
      "Ular iymon keltirgan va qalblari Allohning zikri bilan xotirjam bo‘ladigan kishilardir. Ogoh bo‘lingizki, qalblar Allohning zikri bilan xotirjam bo‘ladi.",
    source: "Ra’d surasi, 28-oyat",
  },
  {
    id: "baqara-286",
    kind: "oyat",
    theme: "sabr",
    arabic: "لَا يُكَلِّفُ ٱللَّهُ نَفۡسًا إِلَّا وُسۡعَهَاۚ",
    transliteration: "La yukallifullohu nafsan illa vus’aha.",
    meaning: "Alloh hech bir jonga toqatidan tashqari narsani yuklamaydi.",
    source: "Baqara surasi, 286-oyat (boshlanishi)",
  },
  {
    id: "baqara-153",
    kind: "oyat",
    theme: "sabr",
    arabic: "يَـٰٓأَيُّهَا ٱلَّذِينَ ءَامَنُواْ ٱسۡتَعِينُواْ بِٱلصَّبۡرِ وَٱلصَّلَوٰةِۚ إِنَّ ٱللَّهَ مَعَ ٱلصَّـٰبِرِينَ",
    meaning: "Ey iymon keltirganlar, sabr va namoz bilan yordam so‘rangiz. Albatta, Alloh sabr qiluvchilar bilandir.",
    source: "Baqara surasi, 153-oyat",
  },
  {
    id: "zumar-53",
    kind: "oyat",
    theme: "umid",
    arabic:
      "قُلۡ يَٰعِبَادِيَ ٱلَّذِينَ أَسۡرَفُواْ عَلَىٰٓ أَنفُسِهِمۡ لَا تَقۡنَطُواْ مِن رَّحۡمَةِ ٱللَّهِۚ إِنَّ ٱللَّهَ يَغۡفِرُ ٱلذُّنُوبَ جَمِيعًاۚ إِنَّهُۥ هُوَ ٱلۡغَفُورُ ٱلرَّحِيمُ",
    meaning:
      "Ayting: «Ey o‘zlariga nisbatan haddan oshgan bandalarim, Allohning rahmatidan noumid bo‘lmangiz! Albatta, Alloh barcha gunohlarni mag‘firat qiladi. Albatta, U mag‘firatli va rahmlidir».",
    source: "Zumar surasi, 53-oyat",
  },
  {
    id: "taloq-3",
    kind: "oyat",
    theme: "tavakkul",
    arabic: "وَمَن يَتَوَكَّلۡ عَلَى ٱللَّهِ فَهُوَ حَسۡبُهُۥٓۚ",
    transliteration: "Va man yatavakkal ‘alallohi fahuva hasbuh.",
    meaning: "Kim Allohga tavakkal qilsa, U unga kifoya qiladi.",
    source: "Taloq surasi, 3-oyatdan",
  },
  {
    id: "baqara-186",
    kind: "oyat",
    theme: "xotirjamlik",
    arabic: "وَإِذَا سَأَلَكَ عِبَادِي عَنِّي فَإِنِّي قَرِيبٌۖ أُجِيبُ دَعۡوَةَ ٱلدَّاعِ إِذَا دَعَانِۖ",
    meaning:
      "Agar bandalarim sizdan Men haqimda so‘rasalar, (ayting): albatta, Men yaqinman. Duo qiluvchi Menga duo qilsa, uning duosini ijobat qilaman.",
    source: "Baqara surasi, 186-oyatdan",
  },
  {
    id: "zuho-3-5",
    kind: "oyat",
    theme: "umid",
    arabic: "مَا وَدَّعَكَ رَبُّكَ وَمَا قَلَىٰ ﴿٣﴾ وَلَلۡأٓخِرَةُ خَيۡرٞ لَّكَ مِنَ ٱلۡأُولَىٰ ﴿٤﴾ وَلَسَوۡفَ يُعۡطِيكَ رَبُّكَ فَتَرۡضَىٰٓ ﴿٥﴾",
    meaning:
      "Robbingiz sizni tark etmadi va sizdan norozi ham bo‘lmadi. Albatta, oxirat siz uchun dunyodan yaxshiroqdir. Va albatta, Robbingiz sizga ato etadi, bas, siz rozi bo‘lasiz.",
    source: "Zuho surasi, 3–5-oyatlar",
    note: "Tafsirlarda bu oyatlar vahiy bir muddat kelmay turgan paytda nozil bo‘lgani zikr qilinadi.",
  },
  {
    id: "ibrohim-7",
    kind: "oyat",
    theme: "shukr",
    arabic: "لَئِن شَكَرۡتُمۡ لَأَزِيدَنَّكُمۡۖ",
    transliteration: "La’in shakartum la’aziydannakum.",
    meaning: "Agar shukr qilsangiz, albatta, sizlarga (ne’matimni) ziyoda qilaman.",
    source: "Ibrohim surasi, 7-oyatdan",
  },
  {
    id: "baqara-152",
    kind: "oyat",
    theme: "shukr",
    arabic: "فَٱذۡكُرُونِيٓ أَذۡكُرۡكُمۡ وَٱشۡكُرُواْ لِي وَلَا تَكۡفُرُونِ",
    transliteration: "Fazkuruniy azkurkum vashkuru liy va la takfurun.",
    meaning: "Bas, Meni eslangiz, Men ham sizlarni eslayman. Menga shukr qilingiz va noshukrlik qilmangiz.",
    source: "Baqara surasi, 152-oyat",
  },
  {
    id: "oli-imron-139",
    kind: "oyat",
    theme: "umid",
    arabic: "وَلَا تَهِنُواْ وَلَا تَحۡزَنُواْ وَأَنتُمُ ٱلۡأَعۡلَوۡنَ إِن كُنتُم مُّؤۡمِنِينَ",
    meaning: "Sustlashmangiz va g‘amgin bo‘lmangiz. Agar mo‘min bo‘lsangiz, sizlar ustunsizlar.",
    source: "Oli Imron surasi, 139-oyat",
  },
  {
    id: "yusuf-87",
    kind: "oyat",
    theme: "umid",
    arabic: "وَلَا تَاْيۡـَٔسُواْ مِن رَّوۡحِ ٱللَّهِۖ",
    transliteration: "Va la tay’asu min rouhillah.",
    meaning: "Allohning rahmatidan noumid bo‘lmangiz.",
    source: "Yusuf surasi, 87-oyatdan",
    note: "Yaqub alayhissalomning farzandlariga aytgan so‘zlaridan.",
  },

  // ── Qur’ondagi duolar ───────────────────────────────────────
  {
    id: "toho-25-26",
    kind: "duo",
    theme: "xotirjamlik",
    arabic: "رَبِّ ٱشۡرَحۡ لِي صَدۡرِي ﴿٢٥﴾ وَيَسِّرۡ لِيٓ أَمۡرِي ﴿٢٦﴾",
    transliteration: "Robbishroh liy sadriy, va yassir liy amriy.",
    meaning: "Robbim, ko‘ksimni keng qilgin va ishimni oson qilgin.",
    source: "Toho surasi, 25–26-oyatlardan",
    note: "Muso alayhissalomning duosi.",
  },
  {
    id: "anbiyo-87",
    kind: "duo",
    theme: "umid",
    arabic: "لَّآ إِلَٰهَ إِلَّآ أَنتَ سُبۡحَٰنَكَ إِنِّي كُنتُ مِنَ ٱلظَّـٰلِمِينَ",
    transliteration: "La ilaha illa anta subhanaka inniy kuntu minaz-zolimiyn.",
    meaning: "Sendan o‘zga iloh yo‘q. Sen poksan. Albatta, men zolimlardan bo‘ldim.",
    source: "Anbiyo surasi, 87-oyatdan",
    note: "Yunus alayhissalomning baliq qornidagi duosi. Termiziyning «Sunan»ida (3505) bu duo bilan qilingan iltijo haqida hadis rivoyat qilingan.",
  },
  {
    id: "oli-imron-173",
    kind: "duo",
    theme: "tavakkul",
    arabic: "حَسۡبُنَا ٱللَّهُ وَنِعۡمَ ٱلۡوَكِيلُ",
    transliteration: "Hasbunallohu va ni’mal vakiyl.",
    meaning: "Bizga Allohning O‘zi kifoya va U naqadar yaxshi vakildir!",
    source: "Oli Imron surasi, 173-oyatdan",
  },
  {
    id: "baqara-201",
    kind: "duo",
    theme: "umid",
    arabic: "رَبَّنَآ ءَاتِنَا فِي ٱلدُّنۡيَا حَسَنَةٗ وَفِي ٱلۡأٓخِرَةِ حَسَنَةٗ وَقِنَا عَذَابَ ٱلنَّارِ",
    transliteration: "Robbana atina fid-dunya hasanatan va fil-axiroti hasanatan va qina ‘azaban-nar.",
    meaning: "Robbimiz, bizga bu dunyoda ham yaxshilik ber, oxiratda ham yaxshilik ber va bizni do‘zax azobidan saqla.",
    source: "Baqara surasi, 201-oyatdan",
  },

  // ── Hadislardagi duolar ─────────────────────────────────────
  {
    id: "duo-karb",
    kind: "duo",
    theme: "xotirjamlik",
    arabic:
      "لَا إِلَٰهَ إِلَّا اللَّهُ الْعَظِيمُ الْحَلِيمُ، لَا إِلَٰهَ إِلَّا اللَّهُ رَبُّ الْعَرْشِ الْعَظِيمِ، لَا إِلَٰهَ إِلَّا اللَّهُ رَبُّ السَّمَاوَاتِ وَرَبُّ الْأَرْضِ وَرَبُّ الْعَرْشِ الْكَرِيمِ",
    transliteration:
      "La ilaha illallohul ‘Aziymul Haliym. La ilaha illallohu Robbul ‘arshil ‘aziym. La ilaha illallohu Robbus-samavati va Robbul arzi va Robbul ‘arshil kariym.",
    meaning:
      "Ulug‘ va halim Allohdan o‘zga iloh yo‘q. Ulug‘ Arshning Robbi — Allohdan o‘zga iloh yo‘q. Osmonlarning Robbi, yerning Robbi va karamli Arshning Robbi — Allohdan o‘zga iloh yo‘q.",
    source: "Imom Buxoriy, «Sahih», 6346; Imom Muslim, «Sahih», 2730",
    note: "Payg‘ambarimiz ﷺ qattiq qayg‘u paytida shunday duo qilar edilar (Ibn Abbos roziyallohu anhudan).",
  },
  {
    id: "duo-hamm",
    kind: "duo",
    theme: "xotirjamlik",
    arabic:
      "اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْهَمِّ وَالْحَزَنِ، وَالْعَجْزِ وَالْكَسَلِ، وَالْجُبْنِ وَالْبُخْلِ، وَضَلَعِ الدَّيْنِ، وَغَلَبَةِ الرِّجَالِ",
    transliteration:
      "Allohumma inniy a’uzu bika minal hammi val hazan, val ‘ajzi val kasal, val jubni val buxl, va zola’id-dayni va g‘olabatir-rijal.",
    meaning:
      "Allohim, men Sendan g‘am-tashvish va qayg‘udan, ojizlik va dangasalikdan, qo‘rqoqlik va baxillikdan, qarz og‘irligidan va odamlarning zug‘umidan panoh so‘rayman.",
    source: "Imom Buxoriy, «Sahih», 6369",
    note: "Anas ibn Molik roziyallohu anhu rivoyati.",
  },
  {
    id: "duo-makrub",
    kind: "duo",
    theme: "tavakkul",
    arabic: "اللَّهُمَّ رَحْمَتَكَ أَرْجُو، فَلَا تَكِلْنِي إِلَى نَفْسِي طَرْفَةَ عَيْنٍ، وَأَصْلِحْ لِي شَأْنِي كُلَّهُ، لَا إِلَٰهَ إِلَّا أَنْتَ",
    transliteration: "Allohumma rohmataka arju, fala takilniy ila nafsiy torfata ‘ayn, va aslih liy sha’niy kullah, la ilaha illa ant.",
    meaning:
      "Allohim, Sening rahmatingdan umid qilaman. Meni ko‘z ochib-yumguncha ham o‘z nafsimga topshirib qo‘yma. Barcha ishlarimni isloh qil. Sendan o‘zga iloh yo‘q.",
    source: "Abu Dovud, «Sunan», 5090",
    note: "Abu Bakra roziyallohu anhu rivoyati; «qayg‘uga tushgan kishining duolari» deb keltirilgan. Albaniy hasan deb baholagan.",
  },
  {
    id: "duo-hayy",
    kind: "duo",
    theme: "tavakkul",
    arabic: "يَا حَيُّ يَا قَيُّومُ، بِرَحْمَتِكَ أَسْتَغِيثُ",
    transliteration: "Ya Hayyu ya Qoyyum, birohmatika astag‘iys.",
    meaning: "Ey Tirik, ey hamma narsani tutib turuvchi Zot! Rahmating ila yordam so‘rayman.",
    source: "Termiziy, «Sunan», 3524",
    note: "Anas ibn Molik roziyallohu anhu rivoyati: Payg‘ambarimiz ﷺ biror ish qiynaganda shunday der edilar. Imom Termiziy bu hadisni «g‘arib» deb baholagan, keyingi muhaddislardan ba’zilari «hasan» sanagan.",
  },

  // ── Hadislar ────────────────────────────────────────────────
  {
    id: "hadis-ajaban",
    kind: "hadis",
    theme: "shukr",
    arabic:
      "عَجَبًا لِأَمْرِ الْمُؤْمِنِ، إِنَّ أَمْرَهُ كُلَّهُ خَيْرٌ، وَلَيْسَ ذَاكَ لِأَحَدٍ إِلَّا لِلْمُؤْمِنِ، إِنْ أَصَابَتْهُ سَرَّاءُ شَكَرَ فَكَانَ خَيْرًا لَهُ، وَإِنْ أَصَابَتْهُ ضَرَّاءُ صَبَرَ فَكَانَ خَيْرًا لَهُ",
    meaning:
      "Mo‘minning ishi ajoyib! Uning har bir ishi yaxshilikdir. Bu faqat mo‘minga xos: agar unga xursandchilik yetsa, shukr qiladi va bu u uchun yaxshilik bo‘ladi; agar unga qiyinchilik yetsa, sabr qiladi va bu ham u uchun yaxshilik bo‘ladi.",
    source: "Imom Muslim, «Sahih», 2999",
    note: "Suhayb roziyallohu anhu rivoyati.",
  },
  {
    id: "hadis-nasab",
    kind: "hadis",
    theme: "sabr",
    arabic:
      "مَا يُصِيبُ الْمُسْلِمَ مِنْ نَصَبٍ، وَلَا وَصَبٍ، وَلَا هَمٍّ، وَلَا حُزْنٍ، وَلَا أَذًى، وَلَا غَمٍّ، حَتَّى الشَّوْكَةِ يُشَاكُهَا، إِلَّا كَفَّرَ اللَّهُ بِهَا مِنْ خَطَايَاهُ",
    meaning:
      "Musulmonga yetadigan har qanday charchoq, xastalik, tashvish, qayg‘u, ozor va g‘am — hatto unga kirgan tikan ham — sababli Alloh uning xatolaridan kechiradi.",
    source: "Imom Buxoriy, «Sahih», 5641–5642",
    note: "Abu Sa’id Xudriy va Abu Hurayra roziyallohu anhumo rivoyati.",
  },
];

/**
 * SUKUN's own words. Not Qur’an, not hadith — always shown with that label.
 */
export const SPIRITUAL_REFLECTIONS: Array<{ id: string; title: string; text: string }> = [
  {
    id: "m-sabr",
    title: "Sabr haqida",
    text: "Sabr — ichingdagi og‘riqni yashirish emas. Qo‘lingdan kelganini qilib, qolganini Allohga topshirgach, qalbga tushadigan sokinlikdir.",
  },
  {
    id: "m-tavakkul",
    title: "Tavakkul haqida",
    text: "Tavakkul harakatdan voz kechish emas. U harakat qilib, natija haqidagi bezovtalikni qalbdan bo‘shatishdir.",
  },
  {
    id: "m-umid",
    title: "Umid haqida",
    text: "Rahmat eshigiga qaytish uchun hech qachon kech emas. Bir qadam qo‘yish ham qaytishning boshlanishi.",
  },
  {
    id: "m-shukr",
    title: "Shukr haqida",
    text: "Shukr qalbni torlikdan kenglikka olib chiqadi. Kichik ne’matni ko‘ra olgan ko‘z, kattasini ham yaqqolroq ko‘radi.",
  },
  {
    id: "m-duo",
    title: "Duo haqida",
    text: "So‘z topa olmagan paytingda ham duo qilish mumkin. Ba’zan jim o‘tirib, qalbni ochib qo‘yish ham duodir.",
  },
];
