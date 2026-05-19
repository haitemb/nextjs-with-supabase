import { PlayStructure } from "@/types/play";

export const demoPlay: PlayStructure = {
  title: "يوم هادئ",
  characters: [
    { name: "روان", estimated_gender: "female", role: "البطلة" }
  ],
  scenes: [
    {
      scene_number: 1,
      scene_title: "البداية",
      setting: "غرفة النوم",
      background_hint: "bedroom",
      characters: [
        { name: "روان", position: "left", sprite: "happy", animation: "entrance" }
      ],
      dialogue_lines: [
        { 
          character: "روان", 
          text: "أخيراً انتهيت من واجباتي.", 
          emotion: "happy", 
          animation: "talking" 
        }
      ]
    },
    {
      scene_number: 2,
      scene_title: "في الخارج",
      setting: "الشارع",
      background_hint: "street",
      characters: [
        { name: "روان", position: "center", sprite: "neutral", animation: "idle" }
      ],
      dialogue_lines: [
        { 
          character: "روان", 
          text: "الجو جميل اليوم.", 
          emotion: "neutral", 
          animation: "talking" 
        }
      ]
    },
    {
      scene_number: 3,
      scene_title: "المكتبة",
      setting: "المكتبة",
      background_hint: "library",
      characters: [
        { name: "روان", position: "center", sprite: "sad", animation: "idle" }
      ],
      dialogue_lines: [
        { 
          character: "روان", 
          text: "يبدو أنني نسيت كتابي...", 
          emotion: "sad", 
          animation: "talking" 
        },
        { 
          character: "روان", 
          text: "لحظة! لقد وجدته.", 
          emotion: "surprised", 
          animation: "talking" 
        }
      ]
    }
  ]
};
