export function matchBackground(settingText: string, backgroundHint?: string): string {
  if (backgroundHint) {
    const hint = backgroundHint.toLowerCase();
    if (hint.includes("library")) return "/assets/backgrounds/library.jpg";
    if (hint.includes("home")) return "/assets/backgrounds/home.jpg";
    if (hint.includes("street")) return "/assets/backgrounds/streat.jpg"; // Note the typo streat.jpg in the user's filesystem
    if (hint.includes("class")) return "/assets/backgrounds/class.jpg";
    if (hint.includes("desk")) return "/assets/backgrounds/desk.jpg";
  }

  const text = (settingText || "").toLowerCase();
  
  // Arabic keywords
  if (text.includes("مكتبة")) return "/assets/backgrounds/library.jpg";
  if (text.includes("منزل") || text.includes("بيت") || text.includes("غرفة")) return "/assets/backgrounds/home.jpg";
  if (text.includes("شارع") || text.includes("طريق") || text.includes("حديقة")) return "/assets/backgrounds/streat.jpg";
  if (text.includes("مدرسة") || text.includes("قسم") || text.includes("فصل")) return "/assets/backgrounds/class.jpg";
  if (text.includes("مكتب") || text.includes("شركة") || text.includes("طاولة") || text.includes("عمل")) return "/assets/backgrounds/desk.jpg";

  // Fallback
  return "/assets/backgrounds/home.jpg";
}
