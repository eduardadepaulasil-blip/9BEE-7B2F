"use client";

import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function LogoutButton() {
  const router = useRouter();
  const supabase = createClient();

  async function sair() {
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <button
      onClick={sair}
      style={{
        background: "transparent",
        border: "1.5px solid var(--vinho)",
        color: "var(--vinho)",
        borderRadius: 999,
        padding: "6px 16px",
        fontFamily: "Montserrat, sans-serif",
        fontWeight: 700,
        fontSize: "0.8rem",
        cursor: "pointer",
      }}
    >
      Sair
    </button>
  );
}
