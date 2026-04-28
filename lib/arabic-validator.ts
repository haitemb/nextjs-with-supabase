export function validateArabicText(text: string): { isValid: boolean; reason?: string } {
  if (!text || text.trim().length === 0) {
    return { isValid: false, reason: "Text is empty." };
  }
  // Remove non-alphabetic characters (keep Arabic and English letters)
  const lettersOnly = text.replace(/[^A-Za-z\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/g, "");
  if (lettersOnly.length === 0) {
    return { isValid: false, reason: "No alphabetic characters found." };
  }
  
  const arabicLetters = text.match(/[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/g) || [];
  
  // If ratio of Arabic letters to all letters is incredibly low (e.g., less than 5%), it might be garbled or non-Arabic.
  // We assume this is an Arabic play project.
  const ratio = arabicLetters.length / lettersOnly.length;
  if (ratio < 0.1) {
    return { isValid: false, reason: `Low Arabic character ratio (${(ratio * 100).toFixed(1)}%). Likely garbled or incorrect language.` };
  }
  
  return { isValid: true };
}
