export async function runOcrFallback(file: File): Promise<string> {
  console.log("[OCR Fallback] Triggered for file:", file.name);
  console.log("[OCR Fallback] Notice: OCR is currently a stub and not implemented.");
  return "OCR text extraction stubbed and not implemented. Please provide a correctly formatted PDF/DOCX or use text input.";
}
