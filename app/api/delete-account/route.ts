import { createClient, createAdminClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function POST() {
  const supabase = await createClient();
  const adminClient = createAdminClient();

  // 1. Authenticate user
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) {
    return NextResponse.json({ error: "غير مصرح لك بالوصول" }, { status: 401 });
  }

  const userId = user.id;

  try {
    console.log(`[Delete Account] Starting deletion for user: ${userId}`);

    // 2. Delete dependent data in order
    // Order: storage -> plays -> usage_limits -> profiles
    
    // Delete Avatar from Storage
    try {
      await adminClient.storage.from("avatars").remove([`${userId}.jpg`]);
    } catch (storageErr) {
      console.warn("[Delete Account] Storage removal failed:", storageErr);
    }
    
    // Delete Plays
    const { error: playsError } = await adminClient
      .from("plays")
      .delete()
      .eq("user_id", userId);
    
    if (playsError) throw new Error(`Failed to delete plays: ${playsError.message}`);

    // Delete Usage Limits
    const { error: usageError } = await adminClient
      .from("usage_limits")
      .delete()
      .eq("user_id", userId);
    
    if (usageError) throw new Error(`Failed to delete usage limits: ${usageError.message}`);

    // Delete Profiles
    const { error: profileError } = await adminClient
      .from("profiles")
      .delete()
      .eq("id", userId);
    
    if (profileError) throw new Error(`Failed to delete profile: ${profileError.message}`);

    // 3. Delete Auth User
    const { error: adminAuthError } = await adminClient.auth.admin.deleteUser(userId);
    if (adminAuthError) throw new Error(`Failed to delete auth user: ${adminAuthError.message}`);

    console.log(`[Delete Account] Successfully deleted user: ${userId}`);

    // 4. Sign out (clears session on server)
    await supabase.auth.signOut();

    return NextResponse.json({ success: true });

  } catch (err: any) {
    console.error("[Delete Account Error]", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
