import mammoth from "mammoth";

export async function extractText(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  try {
    if (file.name.endsWith(".txt")) {
      return buffer.toString("utf-8");
    } else if (file.name.endsWith(".docx")) {
      const result = await mammoth.extractRawText({ buffer });
      return result.value;
    } else if (file.name.endsWith(".pdf")) {
      return await extractPDF(buffer);
    }

    throw new Error("Unsupported file type for extraction");
  } catch (err: any) {
    console.error("[Extraction Error]", err);
    throw new Error(`Extraction failed: ${err.message}`);
  }
}

async function extractPDF(buffer: Buffer): Promise<string> {
  // Use legacy build for Node.js compatibility avoiding DOM issues
  const pdfjsLib = await import("pdfjs-dist/legacy/build/pdf.mjs");
  const uint8Array = new Uint8Array(buffer);
  const loadingTask = pdfjsLib.getDocument({
    data: uint8Array,
    useSystemFonts: true,
    disableFontFace: true,
    verbosity: 0 // Suppress warnings
  });

  const pdfDocument = await loadingTask.promise;
  let fullText = "";

  for (let pageNum = 1; pageNum <= pdfDocument.numPages; pageNum++) {
    const page = await pdfDocument.getPage(pageNum);
    const textContent = await page.getTextContent();
    const pageText = textContent.items.map((item: any) => item.str).join(" ");
    fullText += pageText + "\n";
  }

  console.log(`[Extraction Preview] Extracted ${fullText.length} characters from PDF.`);
  return fullText;
}
