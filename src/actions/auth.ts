"use server";

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { FirebaseAuthAdapter } from "@/api/infrastructure/firebase/AuthAdapter";
import { getSession, COOKIE_NAME } from "@/lib/auth/session";

export async function signOut() {
  const session = await getSession();
  if (session) {
    await new FirebaseAuthAdapter().revokeTokens(session.uid);
  }
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
  redirect("/unauthorized");
}
