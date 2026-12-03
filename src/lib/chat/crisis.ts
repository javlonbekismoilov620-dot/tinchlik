/**
 * A small, deliberately cautious detector for messages that may signal a crisis
 * (thoughts of suicide or self-harm, or immediate danger). It only decides
 * whether to show the support card with emergency numbers; it never blocks
 * the conversation. False positives are acceptable, silence is not.
 *
 * Patterns cover Uzbek Latin, Uzbek Cyrillic, Russian and English.
 * Uzbek Latin patterns keep the apostrophe (o‘/g‘) so that "o‘lgim" (to die)
 * is not confused with "olgim" (to take/buy).
 */

const PATTERNS: RegExp[] = [
  // Uzbek Latin
  /o'zimni\s+o'ldir/,
  // the same phrase typed without apostrophes, as is common on phones
  /ozimni\s+oldir(may|mo|ib|ish|aman|gim)/,
  /o'lgim\s+kel/,
  /o'lmoqchi/,
  /o'lishni\s+(xohla|istay|o'yla)/,
  /yashagim\s+kelma/,
  /yashashni\s+(xohlama|istama)/,
  /yashashdan\s+(ma'no|maqsad|foyda)\s+(yo'q|qolmadi)/,
  /hayotdan\s+(to'yd|toyd|charchad|bezd)/,
  /jonimdan\s+(to'yd|toyd)/,
  /(jonimga|joniga|o'z\s+joniga)\s+qasd/,
  /suits?id|suicid/,
  /o'zimga\s+(zarar|ziyon|shikast|jarohat)/,
  /o'zimni\s+(kes|osa|osib|tashla|yo'q\s+qil)/,
  /tomirimni\s+kes/,
  /dunyodan\s+ketgim\s+kel/,
  /hammasiga\s+nuqta\s+qo'ymoqchi/,
  /(meni|bizni)\s+(urishyapti|urib\s+ketyapti|kaltaklayapti|o'ldiradi)/,
  /xavf\s+ostidaman/,
  // Uzbek Cyrillic
  /ўзимни\s+ўлдир/,
  /ўлгим\s+кел/,
  /яшагим\s+келма/,
  /(жонимга|жонига)\s+қасд/,
  /ўзимга\s+(зарар|шикаст)/,
  // Russian
  /поконч\S*\s+с\s+собой/,
  /суицид/,
  /не\s+хочу\s+(больше\s+)?жить/,
  /убить\s+себя/,
  /хочу\s+умереть/,
  /поре?зать\s+себя/,
  // English
  /kill\s+myself|suicid|want\s+to\s+die|end\s+my\s+life|self[-\s]?harm|hurt\s+myself/,
];

export function normalizeForDetection(text: string) {
  return text
    .toLowerCase()
    .normalize("NFC")
    .replace(/[‘’ʻʼ`´]/g, "'")
    .replace(/\s+/g, " ");
}

export function detectCrisis(text: string): boolean {
  const t = normalizeForDetection(text);
  return PATTERNS.some((p) => p.test(t));
}
