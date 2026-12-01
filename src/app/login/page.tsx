import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { LoginClient } from "@/components/LoginClient";

export const instant = false;

export default async function LoginPage() {
  await connection();
  const user = await getCurrentUser();
  if (user) {
    redirect("/");
  }
  return <LoginClient />;
}
