import { SupabaseClient } from "@supabase/supabase-js";
import { Play, Profile, UsageLimits } from "./db";

export async function fetchProfileQuery(supabase: SupabaseClient): Promise<Profile | null> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  if (error) {
    console.error("[Queries] fetchProfile error:", error.message);
    return null;
  }

  return data as Profile;
}

export async function fetchRecentPlaysQuery(supabase: SupabaseClient, limit: number = 6): Promise<Play[]> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return [];

  const { data, error } = await supabase
    .from("plays")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) {
    console.error("[Queries] fetchRecentPlays error:", error.message);
    return [];
  }

  return (data as Play[]) || [];
}

export async function fetchPlayCountQuery(supabase: SupabaseClient): Promise<number> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return 0;

  const { count, error } = await supabase
    .from("plays")
    .select("*", { count: "exact", head: true })
    .eq("user_id", user.id);

  if (error) {
    console.error("[Queries] fetchPlayCount error:", error.message);
    return 0;
  }

  return count || 0;
}

export async function fetchUsageLimitsQuery(supabase: SupabaseClient): Promise<UsageLimits | null> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data, error } = await supabase
    .from("usage_limits")
    .select("*")
    .eq("user_id", user.id)
    .single();

  if (error) {
    console.error("[Queries] fetchUsageLimits error:", error.message);
    return null;
  }

  return data as UsageLimits;
}

export async function savePlayQuery(
  supabase: SupabaseClient, 
  params: { title: string; content: string; generatedJson: any }
): Promise<{ success: boolean; play?: Play; error?: string }> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { success: false, error: "غير مصرح لك" };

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
    console.error("[Queries] savePlay error:", error.message);
    return { success: false, error: error.message };
  }

  return { success: true, play: data as Play };
}

export async function decrementUsageLimitQuery(supabase: SupabaseClient): Promise<{ 
  success: boolean; 
  error?: string; 
  remaining?: number; 
  refreshed?: boolean 
}> {
  const { data, error } = await supabase.rpc("decrement_usage");

  if (error) {
    console.error("[Queries] decrementUsageLimit error:", error.message);
    return { success: false, error: "حدث خطأ أثناء تحديث الرصيد" };
  }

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
