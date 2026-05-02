export function matchAvatar(name: string, genderHint?: "male" | "female" | "unknown"): string {
  if (genderHint === "male") return "/assets/characters/guy.jpg";
  if (genderHint === "female") return "/assets/characters/girl.jpg";

  const femaleNames = ["سلمى", "فاطمة", "مريم", "ليلى", "عائشة", "سارة", "زينب", "نور"];
  const maleNames = ["أحمد", "محمد", "علي", "يوسف", "عمر", "محمود", "حسن", "خالد", "طارق", "سعيد"];

  const cleanName = name.trim();

  // Try exact match in Arabic heuristics
  if (femaleNames.some(fn => cleanName.includes(fn))) return "/assets/characters/girl.jpg";
  if (maleNames.some(mn => cleanName.includes(mn))) return "/assets/characters/guy.jpg";

  // Default to guy.jpg if unknown
  return "/assets/characters/guy.jpg";
}
