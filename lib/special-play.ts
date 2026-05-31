export function normalizeArabic(text: string): string {
  if (!text) return "";
  return text
    // Remove diacritics (tashkeel)
    .replace(/[\u064B-\u065F\u0670]/g, "")
    // Normalize Alefs
    .replace(/[أإآٱ]/g, "ا")
    // Normalize Teh Marbuta
    .replace(/ة/g, "ه")
    // Normalize Yeh/Alef Maksura
    .replace(/ى/g, "ي")
    // Normalize punctuation/special quotes
    .replace(/[«»""''‘’“”.،,؛;؟!:-]/g, " ")
    // Collapse whitespace
    .replace(/\s+/g, " ")
    .trim();
}

export function detectSpecialPlay(text: string): "rawan-video" | null {
  if (!text) return null;
  const normalized = normalizeArabic(text);
  
  const uniquePhrases = [
    "عماد القوه في الدنيا اثنان",
    "روان فتاه موهوبه جدا",
    "ماذا تكتبين يا روان بدل ان تنامي",
    "اكتب قصه بعنوان فضائل القلم",
    "علي ان اشحذ القلم كما تعلم يا منبهي",
    "استعمل مباشره الممحاه التي تعلو راس القلم",
    "اين تكمن قيمه هذا القلم الفعليه",
    "قيمته لا تكمن في لباسه الخشبي الملون بل في رصاصه"
  ];

  let matches = 0;
  for (const phrase of uniquePhrases) {
    if (normalized.includes(phrase)) {
      matches++;
    }
  }

  return matches >= 3 ? "rawan-video" : null;
}

export interface VideoScene {
  id: number;
  title: string;
  time: number;
}

export const videoScenes: VideoScene[] = [
  {
    id: 1,
    title: "مقدمة",
    time: 0
  },
  {
    id: 2,
    title: "التعريف بروان",
    time: 15
  },
  {
    id: 3,
    title: "روان والمنبه",
    time: 41
  }
];
