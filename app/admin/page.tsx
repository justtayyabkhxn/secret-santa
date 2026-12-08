import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/auth";
import { Masthead } from "@/app/ui";
import { LoginForm } from "./login-form";

export default async function AdminLogin() {
  if (await isAdmin()) redirect("/");
  return (
    <>
      <Masthead />
      <LoginForm />
    </>
  );
}
