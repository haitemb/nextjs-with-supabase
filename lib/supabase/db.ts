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
  is_favorite: boolean;
}

export interface UsageLimits {
  id: string;
  user_id: string;
  remaining_generations: number;
  max_generations: number;
  recharge_interval_hours: number;
  last_recharge_at: string;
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

export async function fetchPlays(): Promise<Play[]> {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return [];

  const { data, error } = await supabase
    .from("plays")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("[DB] fetchPlays error:", error.message);
    return [];
  }

  return (data as Play[]) || [];
}

export async function togglePlayFavorite(playId: string, isFavorite: boolean): Promise<boolean> {
  const supabase = createClient();
  const { error } = await supabase
    .from("plays")
    .update({ is_favorite: isFavorite })
    .eq("id", playId);

  if (error) {
    console.error("[DB] togglePlayFavorite error:", error.message);
    return false;
  }

  return true;
}

export async function deletePlay(playId: string): Promise<boolean> {
  const supabase = createClient();
  const { error } = await supabase
    .from("plays")
    .delete()
    .eq("id", playId);

  if (error) {
    console.error("[DB] deletePlay error:", error.message);
    return false;
  }

  return true;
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

export async function decrementUsageLimit(): Promise<{ success: boolean; error?: string; remaining?: number; refreshed?: boolean }> {
  const supabase = createClient();
  
  const { data, error } = await supabase.rpc("decrement_usage");

  if (error) {
    console.error("[DB] decrementUsageLimit error:", error.message);
    return { success: false, error: "حدث خطأ أثناء تحديث الرصيد" };
  }

  // data will be an array like [{ remaining: 4, refreshed: false }]
  if (!data || data.length === 0) {
    return { success: false, error: "لقد استهلكت جميع المحاولات المجانية" };
  }

  const result = data[0];

  return { 
    success: true, 
    remaining: result.remaining,
    refreshed: result.refreshed
  };
}
