"use client";

import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";

export function LogoutButton() {
  const router = useRouter();

  const logout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    // Hard redirect: clears Next.js router cache so no stale profile data remains
    window.location.href = "/auth/login";
  };

  return <Button onClick={logout}>تسجيل الخروج</Button>;
}
