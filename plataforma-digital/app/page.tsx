import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function HomePage() {
  const supabase = await createClient();
  // getSession() em vez de getUser() — ver nota em lib/supabase/middleware.ts
  const {
    data: { session },
  } = await supabase.auth.getSession();
  redirect(session?.user ? "/app" : "/login");
}
