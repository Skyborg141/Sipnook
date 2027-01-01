"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { authClient } from "@/lib/auth-client";

export function AuthForm({ next, googleEnabled }: { next: string; googleEnabled: boolean }) {
  const router = useRouter();
  const [mode, setMode] = useState<"in" | "up">("in");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const creating = mode === "up";

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email"));
    const password = String(form.get("password"));
    setBusy(true);
    setError(null);
    const { error } = creating
      ? await authClient.signUp.email({ email, password, name: String(form.get("name")).trim() })
      : await authClient.signIn.email({ email, password });
    if (error) {
      setError(error.message ?? "That didn't work. Check your connection, then try again.");
      setBusy(false);
      return;
    }
    router.replace(next);
    router.refresh();
  }

  return (
    <div className="auth">
      <h1>{creating ? "Create an account" : "Sign in"}</h1>
      <p className="muted">You need an account to save cafés and post reviews.</p>
      {googleEnabled && (
        <button
          type="button"
          className="button"
          onClick={() => authClient.signIn.social({ provider: "google", callbackURL: next })}
        >
          Continue with Google
        </button>
      )}
      <form onSubmit={submit}>
        {creating && (
          <label className="field">
            Name
            <input name="name" required maxLength={60} autoComplete="name" pattern=".*\S.*" />
            <span className="muted">Shown on your reviews.</span>
          </label>
        )}
        <label className="field">
          Email
          <input name="email" type="email" required autoComplete="email" />
        </label>
        <label className="field">
          Password
          <input
            name="password"
            type="password"
            required
            minLength={8}
            autoComplete={creating ? "new-password" : "current-password"}
          />
          {creating && <span className="muted">At least 8 characters.</span>}
        </label>
        {error && <p className="error" role="alert">{error}</p>}
        <button className="button primary" disabled={busy}>
          {creating ? (busy ? "Creating account" : "Create account") : busy ? "Signing in" : "Sign in"}
        </button>
      </form>
      <button
        type="button"
        className="text-button"
        onClick={() => {
          setMode(creating ? "in" : "up");
          setError(null);
        }}
      >
        {creating ? "I already have an account" : "Create an account instead"}
      </button>
    </div>
  );
}
