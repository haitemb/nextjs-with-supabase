import { NextResponse } from "next/server";
import { extractText } from "@/lib/extraction-service";
import { validateArabicText } from "@/lib/arabic-validator";
import { runOcrFallback } from "@/lib/ocr-fallback";
import { extractPlayStructure } from "@/lib/gemini-service";
import { createClient } from "@/lib/supabase/server";
import { savePlayQuery, decrementUsageLimitQuery } from "@/lib/supabase/queries";
import { detectSpecialPlay } from "@/lib/special-play";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    const textData = formData.get("text") as string | null;

    if (file && textData) {
      return NextResponse.json({ error: "Please provide either text or a file, not both." }, { status: 400 });
    }

    if (!file && (!textData || textData.trim() === "")) {
      return NextResponse.json({ error: "No text or file provided." }, { status: 400 });
    }

    let extractedString = "";

    if (file) {
      // Validate file extension
      const validExtensions = [".txt", ".pdf", ".docx"];
      const isValidExtension = validExtensions.some(ext => file.name.toLowerCase().endsWith(ext));
      if (!isValidExtension) {
        return NextResponse.json({ error: "Unsupported file extension." }, { status: 400 });
      }

      // Validate size (e.g., 10MB)
      if (file.size > 10 * 1024 * 1024) {
        return NextResponse.json({ error: "File too large. Maximum size is 10MB." }, { status: 400 });
      }
      
      if (file.size === 0) {
        return NextResponse.json({ error: "File is empty." }, { status: 400 });
      }

      console.log(`[API] Received File Name: ${file.name}`);
      console.log(`[API] Received File Type: ${file.type}`);
      console.log(`[API] Received File Size: ${file.size} bytes`);
      
      try {
         extractedString = await extractText(file);
         console.log(`[API] Extraction Successful`);
         console.log(`[API] Extracted Text Length: ${extractedString.length}`);
         console.log(`[API] Extraction Preview:\n${extractedString.substring(0, 150)}...`);
      } catch (err: any) {
         console.error(`[API] Extraction failed:`, err);
         return NextResponse.json({ error: "Failed to extract text from file: " + err.message }, { status: 500 });
      }
    } else if (textData) {
      extractedString = textData;
      console.log(`[API] Received direct text input. Length: ${extractedString.length}`);
      console.log(`[API] Text Preview:\n${extractedString.substring(0, 150)}...`);
    }

    // Validation
    const validationResult = validateArabicText(extractedString);
    console.log(`[API] Arabic Validation Passed: ${validationResult.isValid}`);

    if (!validationResult.isValid) {
      console.log(`[API] Arabic Validation Reason: ${validationResult.reason}`);
      if (file) {
         extractedString = await runOcrFallback(file);
         console.log(`[API] OCR Fallback Used. New text length: ${extractedString.length}`);
      } else {
         return NextResponse.json({ error: "Provided text does not appear to be valid Arabic." }, { status: 400 });
      }
    } else {
      console.log("[API] OCR Fallback Usage: NOT USED (text is valid).");
    }

    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
       return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Check for special play before Gemini API call
    const specialPlayType = detectSpecialPlay(extractedString);
    if (specialPlayType === "rawan-video") {
      console.log("[API] Special play detected (rawan-video). Bypassing Gemini API and saving.");
      return NextResponse.json({ 
        data: {
          type: "video",
          playId: "rawan-video",
          title: "روان والقلم"
        },
        playId: "rawan-video"
      });
    }

    // Gemini
    console.log("[API] Sending text to Gemini...");
    const resultJson = await extractPlayStructure(extractedString);
    console.log("[API] Parsed JSON Result:\n", JSON.stringify(resultJson, null, 2));

    // Save Play to Supabase
    const saveResult = await savePlayQuery(supabase, {
      title: resultJson.title || "مشروع بدون عنوان",
      content: extractedString,
      generatedJson: resultJson
    });

    if (!saveResult.success) {
      console.error("[API] Failed to save play:", saveResult.error);
      return NextResponse.json({ error: "Failed to save generated play." }, { status: 500 });
    }

    // Decrement Usage (Atomic)
    const decrementResult = await decrementUsageLimitQuery(supabase);
    
    return NextResponse.json({ 
      data: resultJson,
      playId: saveResult.play?.id,
      remaining: decrementResult.remaining,
      refreshed: decrementResult.refreshed
    });
    
  } catch (err: any) {
     console.error("[API Process Error]", err);
     return NextResponse.json({ error: err.message || "An error occurred during processing." }, { status: 500 });
  }
}
