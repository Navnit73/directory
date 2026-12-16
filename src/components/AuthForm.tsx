"use client";

import Link from "next/link";
import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { safeNext } from "@/lib/validation";

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const next = safeNext(useSearchParams().get("next"));

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const res = await fetch(`/api/auth/${mode}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(Object.fromEntries(new FormData(e.currentTarget))),
    });
    if (res.ok) {
      window.location.href = next;
      return;
    }
    setError((await res.json().catch(() => ({}))).error || "Something went wrong");
    setBusy(false);
  }

  const signup = mode === "signup";
  return (
    <div className="mx-auto max-w-sm py-8">
      <h1 className="text-2xl font-semibold tracking-tight">{signup ? "Create an account" : "Log in"}</h1>
      <p className="mt-1 text-sm text-ink-2">{signup ? "To submit products and upvote launches" : "Welcome back"}</p>
      <form onSubmit={submit} className="mt-8 space-y-4">
        {signup && (
          <>
            <div>
              <label className="label" htmlFor="name">Name</label>
              <input className="input" id="name" name="name" required maxLength={60} autoComplete="name" />
            </div>
            <div>
              <label className="label" htmlFor="username">Username</label>
              <input className="input" id="username" name="username" required pattern="[a-zA-Z0-9_]{3,24}" autoComplete="username" />
              <p className="hint">3 to 24 letters, numbers or underscores</p>
            </div>
          </>
        )}
        <div>
          <label className="label" htmlFor="email">Email</label>
          <input className="input" id="email" name="email" type="email" required autoComplete="email" />
        </div>
        <div>
          <label className="label" htmlFor="password">Password</label>
          <input className="input" id="password" name="password" type="password" required minLength={signup ? 8 : 1} autoComplete={signup ? "new-password" : "current-password"} />
          {signup && <p className="hint">At least 8 characters</p>}
        </div>
        {error && <p role="alert" className="text-sm text-bad">{error}</p>}
        <button className="btn-primary h-10 w-full" disabled={busy}>
          {busy ? "One moment" : signup ? "Create account" : "Log in"}
        </button>
      </form>
      <p className="mt-6 text-sm text-ink-2">
        {signup ? "Already have an account? " : "New here? "}
        <Link href={`/${signup ? "login" : "signup"}?next=${encodeURIComponent(next)}`} className="text-ink underline">
          {signup ? "Log in" : "Create an account"}
        </Link>
      </p>
    </div>
  );
}
