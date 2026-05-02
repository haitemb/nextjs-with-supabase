import { GoogleGenAI } from "@google/genai";

export async function extractPlayStructure(text: string) {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY is not set.");
  }

  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  const systemInstruction = `You are a helpful assistant that processes Arabic theatrical plays. 
Expect raw extracted text from a play. Your task is to output a JSON object representing the structure of the play. 
Preserve the original Arabic meaning exactly. Do not summarize or translate.
Respond ONLY with valid JSON.
The JSON should follow this format:
{
  "title": "...",
  "characters": [
    { "name": "...", "estimated_gender": "male|female|unknown", "role": "..." }
  ],
  "scenes": [
    {
      "scene_number": 1,
      "scene_title": "...",
      "setting": "...",
      "background_hint": "library|home|street|class|desk",
      "participants": ["...", "..."],
      "dialogue_lines": [
        { "character": "...", "text": "...", "mood": "...", "action": "..." }
      ]
    }
  ]
}`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: text,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
      }
    });

    const outputText = response.text || "";
    console.log("[Gemini Service] Raw Gemini Response:\n", outputText);
    
    let cleanJson = outputText.trim();
    if (cleanJson.startsWith("\`\`\`json")) {
        cleanJson = cleanJson.replace(/^\`\`\`json/, "").replace(/\`\`\`$/, "").trim();
    }
    
    return JSON.parse(cleanJson);
  } catch (error) {
    console.error("[Gemini Service Error]", error);
    throw new Error("Failed to process text with Gemini.");
  }
}
