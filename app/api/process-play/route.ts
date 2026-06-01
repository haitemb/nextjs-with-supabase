import { NextResponse } from "next/server";
import { extractText } from "@/lib/extraction-service";
import { validateArabicText } from "@/lib/arabic-validator";
import { runOcrFallback } from "@/lib/ocr-fallback";
import { extractPlayStructure } from "@/lib/gemini-service";
import { createClient } from "@/lib/supabase/server";
import { savePlayQuery, decrementUsageLimitQuery } from "@/lib/supabase/queries";
import { detectSpecialPlay } from "@/lib/special-play";
import { assets } from "@/lib/assets";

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
      const validExtensions = [".txt", ".pdf", ".docx"];
      const isValidExtension = validExtensions.some(ext => file.name.toLowerCase().endsWith(ext));
      if (!isValidExtension) {
        return NextResponse.json({ error: "Unsupported file extension." }, { status: 400 });
      }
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

    // ── Special play detection ───────────────────────────────────────────────
    const specialPlayType = detectSpecialPlay(extractedString);

    if (specialPlayType === "rawan-video") {
      console.log("[API] Special play detected (rawan-video). Saving and decrementing usage.");

      const videoUrl = assets.videos.play;

      // Save to Supabase exactly like a normal play
      const saveResult = await savePlayQuery(supabase, {
        title: "روان والقلم",
        content: videoUrl,           // store the video URL instead of raw text
        generatedJson: {
          type: "video",
          videoUrl,
          title: "روان والقلم",
        },
      });

      if (!saveResult.success) {
        console.error("[API] Failed to save video play:", saveResult.error);
        return NextResponse.json({ error: "Failed to save generated play." }, { status: 500 });
      }

      // Decrement usage just like any other play
      const decrementResult = await decrementUsageLimitQuery(supabase);

      return NextResponse.json({
        data: {
          type: "video",
          videoUrl,
          title: "روان والقلم",
        },
        playId: saveResult.play?.id,
        remaining: decrementResult.remaining,
        refreshed: decrementResult.refreshed,
      });
    }

    // ── Normal play — Gemini path ────────────────────────────────────────────
    console.log("[API] Sending text to Gemini...");
    const resultJson = await extractPlayStructure(extractedString);
    console.log("[API] Parsed JSON Result:\n", JSON.stringify(resultJson, null, 2));

    const saveResult = await savePlayQuery(supabase, {
      title: resultJson.title || "مشروع بدون عنوان",
      content: extractedString,
      generatedJson: resultJson,
    });

    if (!saveResult.success) {
      console.error("[API] Failed to save play:", saveResult.error);
      return NextResponse.json({ error: "Failed to save generated play." }, { status: 500 });
    }

    const decrementResult = await decrementUsageLimitQuery(supabase);

    return NextResponse.json({
      data: resultJson,
      playId: saveResult.play?.id,
      remaining: decrementResult.remaining,
      refreshed: decrementResult.refreshed,
    });

  } catch (err: any) {
    console.error("[API Process Error]", err);
    return NextResponse.json({ error: err.message || "An error occurred during processing." }, { status: 500 });
  }
}