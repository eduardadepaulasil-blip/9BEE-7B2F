"use client";

import { signOut } from "next-auth/react";

export function SignOutButton() {
  return (
    <button
      onClick={() => signOut({ callbackUrl: "/login" })}
      className="rounded-md border border-black/15 px-3 py-2 text-left text-sm font-medium text-black/70 transition hover:bg-beige"
    >
      Sair
    </button>
  );
}
