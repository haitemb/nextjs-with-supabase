import { PlayStructure } from "@/types/play";

export const demoPlay: PlayStructure = {
  title: "روان والقلم السحري",
  characters: [
    { name: "روان", estimated_gender: "female", role: "البطلة الحالمة" },
    { name: "المنبه", estimated_gender: "unknown", role: "صديق روان السحري" }
  ],
  scenes: [
    {
      scene_number: 1,
      scene_title: "غرفة روان الهادئة",
      setting: "غرفة النوم العربية الدافئة",
      background_hint: "arab-bedroom",
      characters: [
        { name: "روان", position: "left", sprite: "neutral", animation: "entrance" },
        { name: "المنبه", position: "right", sprite: "neutral", animation: "entrance" }
      ],
      dialogue_lines: [
        { 
          character: "روان", 
          text: "أخيراً انتهيت من كتابة قصتي الجديدة بقلمي الصغير والمميز...", 
          emotion: "thinking", 
          animation: "talking",
          cameraEffect: "zoom-in",
          music: "calm-night-melody",
          ambience: "night-crickets"
        },
        { 
          character: "المنبه", 
          text: "ماذا تكتبين يا روان في هذا الوقت المتأخر؟ ألا يجب أن تنامي الآن؟ الساعة تكاد تدق بعد منتصف الليل!", 
          emotion: "neutral", 
          animation: "talking",
          cameraEffect: "pan-right",
          sfx: "clock-tick-tock"
        },
        { 
          character: "روان", 
          text: "أكتب عن هذا القلم السحري، يا صديقي المنبه. إنه ليس مجرد خشب وحبر جاف كما تظن!", 
          emotion: "happy", 
          animation: "talking",
          cameraEffect: "pan-left"
        },
        { 
          character: "المنبه", 
          text: "حبر وخشب؟ أليست هذه هي حقيقته المادية؟ كيف يمكن لقلم بسيط وصغير أن يكون مميزاً وسحرياً؟", 
          emotion: "neutral", 
          animation: "talking",
          cameraEffect: "float"
        },
        { 
          character: "روان", 
          text: "القلم يبني عقولاً، ويخط دروباً للمستقبل! بدونه لا يخلد علم ولا تنقل حكمة، ولا تبقى قصة للأجيال القادمة.", 
          emotion: "thinking", 
          animation: "talking",
          cameraEffect: "zoom-out"
        }
      ]
    },
    {
      scene_number: 2,
      scene_title: "عالم الأحلام والخيال",
      setting: "أفق خيالي حالم",
      background_hint: "dreamy",
      characters: [
        { name: "روان", position: "center", sprite: "thinking", animation: "idle" }
      ],
      dialogue_lines: [
        { 
          character: "روان", 
          text: "تخيل لو أن الأفكار تلاشت في الهواء دون أن نملك قلماً يمسك بها... كيف سنقرأ تاريخنا ونفهم مشاعر بعضنا البعض؟", 
          emotion: "sad", 
          animation: "talking",
          cameraEffect: "zoom-in",
          dreamEffect: true,
          music: "dreamy-orchestra"
        },
        { 
          character: "روان", 
          text: "القلم يعبر عما في قلوبنا من مشاعر الفرح والحزن، ويواسينا عندما نعجز عن الكلام بصوت مسموع...", 
          emotion: "sad", 
          animation: "talking",
          cameraEffect: "float",
          dreamEffect: true
        },
        { 
          character: "روان", 
          text: "وهو أداة الأمل والتعليم، السلاح الأقوى لإنارة العقول في مواجهة ظلام الجهل!", 
          emotion: "happy", 
          animation: "talking",
          cameraEffect: "zoom-out",
          dreamEffect: true
        }
      ]
    },
    {
      scene_number: 3,
      scene_title: "حكمة القلم",
      setting: "غرفة روان الهادئة",
      background_hint: "arab-bedroom",
      characters: [
        { name: "روان", position: "left", sprite: "happy", animation: "idle" },
        { name: "المنبه", position: "right", sprite: "neutral", animation: "idle" }
      ],
      dialogue_lines: [
        { 
          character: "المنبه", 
          text: "آه! الآن أفهم تماماً... القيمة الحقيقية للقلم تنبع من العقول التي توجهه والقلوب النقية التي تعبر به.", 
          emotion: "neutral", 
          animation: "talking",
          cameraEffect: "zoom-in",
          sfx: "chime-bell"
        },
        { 
          character: "روان", 
          text: "بالتأكيد يا صديقي! سأحتفظ بقلمي دائماً، لأكتب به دروباً مشرقة وأحلاماً لا تنتهي.", 
          emotion: "happy", 
          animation: "talking",
          cameraEffect: "zoom-out"
        },
        { 
          character: "روان", 
          text: "تصبح على خير يا صديقي، غداً يوم جديد يملؤه العلم والقصص الجميلة لنخطها على الورق...", 
          emotion: "neutral", 
          animation: "talking",
          cameraEffect: "zoom-out"
        }
      ]
    }
  ]
};
