export const ASSET_BASE =
  "https://bprdgjqqyckxcpmqkbhp.supabase.co/storage/v1/object/public/assets";

export const assets = {
  logo: `${ASSET_BASE}/logo.png`,

  videos: {
    play: `${ASSET_BASE}/videos/play.mp4`,
  },

  backgrounds: {
    arabBedroom: `${ASSET_BASE}/backgrounds/arab-Bedroom.png`,
    bedroom:     `${ASSET_BASE}/backgrounds/bedroom.png`,
    cafe:        `${ASSET_BASE}/backgrounds/cafe.png`,
    class:       `${ASSET_BASE}/backgrounds/class.jpg`,
    classroom:   `${ASSET_BASE}/backgrounds/classroom.png`,
    desk:        `${ASSET_BASE}/backgrounds/desk.jpg`,
    dreamy:      `${ASSET_BASE}/backgrounds/Dreamy.png`,
    home:        `${ASSET_BASE}/backgrounds/home.jpg`,
    libraryJpg:  `${ASSET_BASE}/backgrounds/library.jpg`,
    library:     `${ASSET_BASE}/backgrounds/library.png`,
    school:      `${ASSET_BASE}/backgrounds/school.png`,
    streetJpg:   `${ASSET_BASE}/backgrounds/streat.jpg`,
    street:      `${ASSET_BASE}/backgrounds/street.png`,
  },

  characters: {
    arabGirl: {
      happyTalking: `${ASSET_BASE}/characters/arab-girl/arab-Happy-Talking.png`,
      neutral:      `${ASSET_BASE}/characters/arab-girl/arab-Neutral.png`,
      sad:          `${ASSET_BASE}/characters/arab-girl/arab-Sad.png`,
      thinking:     `${ASSET_BASE}/characters/arab-girl/arab-Thinking.png`,
    },

    blondGirl: {
      blink:      `${ASSET_BASE}/characters/blond-girl/blink.png`,
      closedEyes: `${ASSET_BASE}/characters/blond-girl/closedeyes.png`,
      happy:      `${ASSET_BASE}/characters/blond-girl/happy.png`,
      neutral:    `${ASSET_BASE}/characters/blond-girl/neutral.png`,
      sad:        `${ASSET_BASE}/characters/blond-girl/sad.png`,
      sadTalking: `${ASSET_BASE}/characters/blond-girl/sad_talking.png`,
      surprised:  `${ASSET_BASE}/characters/blond-girl/surprised.png`,
      talking:    `${ASSET_BASE}/characters/blond-girl/talking.png`,
    },

    boy: {
      normal: `${ASSET_BASE}/characters/boy/boy-normal.png`,
    },

    clock: {
      default: `${ASSET_BASE}/characters/clock/Clock.png`,
    },
  },
};

// ---------------------------------------------------------------------------
// SHORT-PATH MANIFEST — sent to Gemini (no base URL, saves tokens)
// Gemini picks from these paths and returns them directly in the JSON.
// The engine prepends ASSET_BASE at render time.
// ---------------------------------------------------------------------------

export const GEMINI_ASSET_MANIFEST = {
  /**
   * Character sprite files.
   * Format:  { path, description }
   * Gemini sets characterSprites[name] = { neutral, talking, sad, ... }
   * using exactly these path strings.
   */
  characters: [
    // ── Arab Girl ──────────────────────────────────────────────
    {
      path: "characters/arab-girl/arab-Neutral.png",
      description: "فتاة عربية محجبة — حالة عادية / هادئة",
    },
    {
      path: "characters/arab-girl/arab-Happy-Talking.png",
      description: "فتاة عربية محجبة — تتحدث بسعادة / متحمسة",
    },
    {
      path: "characters/arab-girl/arab-Sad.png",
      description: "فتاة عربية محجبة — حزينة",
    },
    {
      path: "characters/arab-girl/arab-Thinking.png",
      description: "فتاة عربية محجبة — تفكر أو مترددة",
    },

    // ── Blond Girl ─────────────────────────────────────────────
    {
      path: "characters/blond-girl/neutral.png",
      description: "فتاة شقراء — حالة عادية / هادئة",
    },
    {
      path: "characters/blond-girl/talking.png",
      description: "فتاة شقراء — تتحدث",
    },
    {
      path: "characters/blond-girl/happy.png",
      description: "فتاة شقراء — سعيدة",
    },
    {
      path: "characters/blond-girl/sad.png",
      description: "فتاة شقراء — حزينة",
    },
    {
      path: "characters/blond-girl/sad_talking.png",
      description: "فتاة شقراء — تتحدث بحزن",
    },
    {
      path: "characters/blond-girl/surprised.png",
      description: "فتاة شقراء — مندهشة أو متفاجئة",
    },
    {
      path: "characters/blond-girl/blink.png",
      description: "فتاة شقراء — رمشة",
    },
    {
      path: "characters/blond-girl/closedeyes.png",
      description: "فتاة شقراء — عيون مغلقة / نائمة",
    },

    // ── Boy ────────────────────────────────────────────────────
    {
      path: "characters/boy/boy-normal.png",
      description: "ولد / شخصية ذكورية — الحالة الوحيدة المتاحة حالياً",
    },

    // ── Clock ──────────────────────────────────────────────────
    {
      path: "characters/clock/Clock.png",
      description: "ساعة حائط — استخدمها فقط إذا كانت الساعة شخصية في القصة",
    },
  ],

  /**
   * Background scene files.
   */
  backgrounds: [
    { path: "backgrounds/arab-Bedroom.png",  description: "غرفة نوم عربية تقليدية" },
    { path: "backgrounds/bedroom.png",       description: "غرفة نوم عصرية" },
    { path: "backgrounds/cafe.png",          description: "مقهى" },
    { path: "backgrounds/classroom.png",     description: "فصل دراسي / قاعة صف" },
    { path: "backgrounds/desk.jpg",          description: "مكتب دراسي أو عمل" },
    { path: "backgrounds/Dreamy.png",        description: "مشهد حلمي أو خيالي" },
    { path: "backgrounds/home.jpg",          description: "منزل / صالة جلوس / بيت" },
    { path: "backgrounds/library.png",       description: "مكتبة" },
    { path: "backgrounds/school.png",        description: "مدرسة / ساحة خارجية" },
    { path: "backgrounds/street.png",        description: "شارع / طريق عام" },
  ],
};