import { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: "ADMIN" | "MENTEE";
    } & DefaultSession["user"];
  }

  interface User {
    role?: "ADMIN" | "MENTEE";
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id?: string;
    role?: "ADMIN" | "MENTEE";
  }
}
