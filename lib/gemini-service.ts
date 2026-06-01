import { GoogleGenAI } from "@google/genai";
import { ASSET_BASE, GEMINI_ASSET_MANIFEST } from "@/lib/assets";

/**
 * Builds a compact asset list for Gemini.
 * Uses short paths only (no base URL) to save tokens.
 */
function buildAssetBlock(): string {
  const chars = GEMINI_ASSET_MANIFEST.characters
    .map((c) => `  "${c.path}" — ${c.description}`)
    .join("\n");

  const bgs = GEMINI_ASSET_MANIFEST.backgrounds
    .map((b) => `  "${b.path}" — ${b.description}`)
    .join("\n");

  return `=== CHARACTER SPRITE FILES ===
${chars}

=== BACKGROUND FILES ===
${bgs}`;
}

export async function extractPlayStructure(text: string) {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY is not set.");
  }

  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

  const systemInstruction = `You are a professional cinematic script analyzer specialized in Arabic theatre.
Expect raw extracted text from a play. Your task is to output a high-fidelity cinematic JSON object representing the structure and visual orchestration of the play.
Preserve the original Arabic meaning exactly. Do not summarize or translate.
Respond ONLY with valid JSON.

${buildAssetBlock()}

ASSET ASSIGNMENT RULES:
1. For every character, choose the sprite paths from the CHARACTER SPRITE FILES list above that best match their gender, personality, and available emotions. Store them as a "sprites" map on the character object — one path per emotion state (neutral, talking, sad, happy, thinking, surprised, etc.). Only include states that make sense for that character.

2. For every scene, choose the single best matching path from BACKGROUND FILES and set it as "backgroundPath".

3. For every dialogue line, set "spritePath" to the exact character sprite path that matches the speaker's current emotion. It must be one of the paths you assigned to that character's "sprites" map.

4. Pick freely based on what fits the character best — there are no forced restrictions. A grandfather, a child, a teacher: choose the closest available asset and use it consistently.

The JSON format you must return:
{
  "title": "اسم المسرحية",
  "characters": [
    {
      "name": "...",
      "estimated_gender": "male|female|unknown",
      "role": "...",
      "sprites": {
        "neutral":   "<short path from the list>",
        "talking":   "<short path from the list>",
        "sad":       "<short path from the list>",
        "happy":     "<short path from the list>"
      }
    }
  ],
  "scenes": [
    {
      "scene_number": 1,
      "scene_title": "...",
      "setting": "...",
      "backgroundPath": "<short path from the list>",
      "characters": [
        {
          "name": "...",
          "position": "left|center|right",
          "animation": "entrance|idle"
        }
      ],
      "dialogue_lines": [
        {
          "character": "...",
          "text": "...",
          "emotion": "neutral|happy|sad|surprised|thinking|...",
          "spritePath": "<short path matching current emotion for this speaker>",
          "action": "...",
          "animation": "talking|idle"
        }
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
      },
    });

    const outputText = response.text || "";
    console.log("[Gemini Service] Raw Gemini Response:\n", outputText);

    let cleanJson = outputText.trim();
    if (cleanJson.startsWith("```json")) {
      cleanJson = cleanJson.replace(/^```json/, "").replace(/```$/, "").trim();
    }

    const parsed = JSON.parse(cleanJson);

    // ── Repair pass ──────────────────────────────────────────────────────────
    // Prepend ASSET_BASE to every short path Gemini returned,
    // and fill in any missing spritePaths using the character's sprites map.

    // Build a lookup: characterName → sprites map (with full URLs)
    const charSpriteMap: Record<string, Record<string, string>> = {};

    if (Array.isArray(parsed.characters)) {
      parsed.characters = parsed.characters.map((c: any) => {
        const fullSprites: Record<string, string> = {};
        if (c.sprites && typeof c.sprites === "object") {
          for (const [emotion, path] of Object.entries(c.sprites)) {
            fullSprites[emotion] = resolveAssetUrl(path as string);
          }
        }
        // Guarantee at minimum a neutral sprite so the engine never crashes
        if (!fullSprites.neutral) {
          fullSprites.neutral = inferFallbackSprite(c.estimated_gender);
          console.warn(`[Gemini Service] neutral sprite missing for "${c.name}", using fallback.`);
        }
        if (!fullSprites.talking) {
          fullSprites.talking = fullSprites.neutral;
        }
        c.sprites = fullSprites;
        charSpriteMap[c.name?.trim()] = fullSprites;
        return c;
      });
    }

    if (Array.isArray(parsed.scenes)) {
      parsed.scenes = parsed.scenes.map((s: any) => {
        // Resolve background
        if (s.backgroundPath) {
          s.backgroundPath = resolveAssetUrl(s.backgroundPath);
        } else {
          s.backgroundPath = `${ASSET_BASE}/backgrounds/bedroom.png`;
          console.warn(`[Gemini Service] backgroundPath missing for scene "${s.scene_title}", using fallback.`);
        }

        // Resolve per-line spritePaths
        if (Array.isArray(s.dialogue_lines)) {
          s.dialogue_lines = s.dialogue_lines.map((line: any) => {
            if (line.spritePath) {
              line.spritePath = resolveAssetUrl(line.spritePath);
            } else {
              // Fall back to the character's sprite for this emotion
              const sprites = charSpriteMap[line.character?.trim()];
              const emotion  = line.emotion || "neutral";
              line.spritePath =
                sprites?.[emotion] ||
                sprites?.["neutral"] ||
                inferFallbackSprite("unknown");
              console.warn(`[Gemini Service] spritePath missing for "${line.character}" (${emotion}), resolved from sprites map.`);
            }
            return line;
          });
        }

        return s;
      });
    }

    return parsed;
  } catch (error) {
    console.error("[Gemini Service Error]", error);
    throw new Error("Failed to process text with Gemini.");
  }
}

// ── Helpers ─────────────────────────────────────────────────────────────────

/**
 * Prepends ASSET_BASE to a short path.
 * If Gemini already returned a full URL (shouldn't happen), returns as-is.
 */
function resolveAssetUrl(shortPath: string): string {
  if (!shortPath) return "";
  if (shortPath.startsWith("http")) return shortPath;
  // Strip any accidental leading slash
  return `${ASSET_BASE}/${shortPath.replace(/^\//, "")}`;
}

/**
 * Last-resort sprite when Gemini omits everything.
 */
function inferFallbackSprite(gender: string = "unknown"): string {
  if (gender === "male")   return `${ASSET_BASE}/characters/boy/boy-normal.png`;
  if (gender === "female") return `${ASSET_BASE}/characters/blond-girl/neutral.png`;
  return `${ASSET_BASE}/characters/blond-girl/neutral.png`;
}