import { createClient } from "@/lib/supabase/client";

// ============================================
// Types (matching existing Supabase tables)
// ============================================

export interface Profile {
  id: string;
  name: string | null;
  email: string | null;
  avatar_url: string | null;
  created_at: string;
}

export interface Play {
  id: string;
  user_id: string;
  title: string;
  content: string | null;
  generated_json: any;
  created_at: string;
}

export interface UsageLimits {
  id: string;
  user_id: string;
  remaining_generations: number;
}

// ============================================
// Profile
// ============================================

export async function fetchProfile(): Promise<Profile | null> {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  if (error) {
    console.error("[DB] fetchProfile error:", error.message);
    return null;
  }

  return data as Profile;
}

export async function updateProfileName(newName: string): Promise<{ success: boolean; error?: string }> {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { success: false, error: "غير مسجل الدخول" };

  const { error } = await supabase
    .from("profiles")
    .update({ name: newName })
    .eq("id", user.id);

  if (error) {
    console.error("[DB] updateProfileName error:", error.message);
    return { success: false, error: error.message };
  }

  return { success: true };
}

export async function updateProfileAvatar(url: string): Promise<{ success: boolean; error?: string }> {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { success: false, error: "غير مسجل الدخول" };

  const { error } = await supabase
    .from("profiles")
    .update({ avatar_url: url })
    .eq("id", user.id);

  if (error) {
    console.error("[DB] updateProfileAvatar error:", error.message);
    return { success: false, error: error.message };
  }

  return { success: true };
}


// ============================================
// Plays
// ============================================

export async function savePlay(params: {
  title: string;
  content: string;
  generatedJson: any;
}): Promise<{ success: boolean; play?: Play; error?: string }> {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { success: false, error: "غير مسجل الدخول" };

  const { data, error } = await supabase
    .from("plays")
    .insert({
      user_id: user.id,
      title: params.title,
      content: params.content,
      generated_json: params.generatedJson,
    })
    .select()
    .single();

  if (error) {
    console.error("[DB] savePlay error:", error.message);
    return { success: false, error: error.message };
  }

  return { success: true, play: data as Play };
}

export async function fetchRecentPlays(limit: number = 6): Promise<Play[]> {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return [];

  const { data, error } = await supabase
    .from("plays")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) {
    console.error("[DB] fetchRecentPlays error:", error.message);
    return [];
  }

  return (data as Play[]) || [];
}

export async function fetchPlayCount(): Promise<number> {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return 0;

  const { count, error } = await supabase
    .from("plays")
    .select("*", { count: "exact", head: true })
    .eq("user_id", user.id);

  if (error) {
    console.error("[DB] fetchPlayCount error:", error.message);
    return 0;
  }

  return count || 0;
}

// ============================================
// Usage Limits
// ============================================

export async function fetchUsageLimits(): Promise<UsageLimits | null> {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data, error } = await supabase
    .from("usage_limits")
    .select("*")
    .eq("user_id", user.id)
    .single();

  if (error) {
    console.error("[DB] fetchUsageLimits error:", error.message);
    return null;
  }

  return data as UsageLimits;
}

export async function decrementUsageLimit(): Promise<{ success: boolean; error?: string; remaining?: number }> {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { success: false, error: "غير مسجل الدخول" };

  // 1. Fetch current limits
  const currentLimits = await fetchUsageLimits();
  if (!currentLimits) return { success: false, error: "لم يتم العثور على حدود الاستخدام" };

  if (currentLimits.remaining_generations <= 0) {
    return { success: false, error: "لقد استهلكت جميع المحاولات المجانية" };
  }

  // 2. Decrement limit
  const newRemaining = currentLimits.remaining_generations - 1;

  const { error } = await supabase
    .from("usage_limits")
    .update({ remaining_generations: newRemaining })
    .eq("user_id", user.id);

  if (error) {
    console.error("[DB] decrementUsageLimit error:", error.message);
    return { success: false, error: error.message };
  }

  return { success: true, remaining: newRemaining };
}
