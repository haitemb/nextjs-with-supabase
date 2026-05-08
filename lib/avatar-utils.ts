import { createClient } from "@/lib/supabase/client";

/**
 * Resolves the display URL for an avatar.
 * Supports both full URLs (legacy) and relative file paths (new system).
 */
export function getAvatarDisplayUrl(path: string | null): string | null {
  if (!path) return null;
  
  // If it's already a full URL, return as-is (backward compatibility)
  if (path.startsWith("http")) {
    return path;
  }

  // Otherwise, it's a relative path (e.g., "userid.jpg"), resolve it
  const supabase = createClient();
  const { data } = supabase.storage
    .from("avatars")
    .getPublicUrl(path);

  // Add a timestamp cache-buster to ensure the browser always fetches the latest version
  // since the filename is deterministic and doesn't change between uploads.
  return `${data.publicUrl}?t=${Date.now()}`;
}
