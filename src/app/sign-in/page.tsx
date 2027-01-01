import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth-form";
import { getUser, googleSignInEnabled } from "@/lib/auth";
import { safePath } from "@/lib/safe-path";

export const metadata: Metadata = { title: "Sign in" };

export default async function SignInPage({ searchParams }: PageProps<"/sign-in">) {
  const next = safePath((await searchParams).next);
  if (await getUser()) redirect(next);
  return (
    <main className="page">
      <Link href="/">Back to the map</Link>
      <AuthForm next={next} googleEnabled={googleSignInEnabled} />
    </main>
  );
}
