"use client";

import { FormEvent, Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import type { StaffUserRole } from "@/lib/types";
import { resolvePostLoginPath } from "@/lib/staff-routes";

type Props = {
  title?: string;
  description?: string;
  /** POST endpoint that accepts `{ username, password }` and sets the session cookie. */
  loginPath?: string;
};

export function StaffLoginForm(props: Props) {
  return (
    <Suspense fallback={<StaffLoginFormFallback title={props.title} />}>
      <StaffLoginFormInner {...props} />
    </Suspense>
  );
}

function StaffLoginFormFallback({ title }: { title?: string }) {
  return (
    <div className="mx-auto mt-10 max-w-md space-y-4 rounded-2xl border border-abai-navy/10 bg-white p-6 shadow-sm">
      <h1 className="font-display text-3xl font-semibold text-abai-navy">
        {title ?? "Staff login"}
      </h1>
      <p className="text-sm text-abai-muted">Loading…</p>
    </div>
  );
}

function StaffLoginFormInner({
  title = "Staff login",
  description = "Sign in with your username and password. Until users are created, the env bootstrap password alone still works.",
  loginPath = "/api/login",
}: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch(loginPath, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          username: username.trim() || undefined,
          password,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        role?: StaffUserRole;
      };
      if (!res.ok) {
        throw new Error(data.error || "Login failed");
      }
      const next = searchParams.get("next");
      const destination = data.role
        ? resolvePostLoginPath(data.role, next)
        : "/login";
      router.replace(destination);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={onSubmit}
      autoComplete="on"
      className="mx-auto mt-10 max-w-md space-y-4 rounded-2xl border border-abai-navy/10 bg-white p-6 shadow-sm"
    >
      <h1 className="font-display text-3xl font-semibold text-abai-navy">
        {title}
      </h1>
      <p className="text-sm text-abai-muted">{description}</p>
      <label className="block space-y-2">
        <span className="text-sm font-semibold uppercase tracking-wide text-abai-navy">
          Username
        </span>
        <input
          type="text"
          name="username"
          autoComplete="username"
          autoCorrect="off"
          autoCapitalize="none"
          spellCheck={false}
          placeholder=""
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          className="min-h-12 w-full rounded-lg border-2 border-abai-navy/15 px-3 outline-none focus:border-abai-gold"
        />
      </label>
      <label className="block space-y-2">
        <span className="text-sm font-semibold uppercase tracking-wide text-abai-navy">
          Password
        </span>
        <div className="relative">
          <input
            type={showPassword ? "text" : "password"}
            name="password"
            required
            autoComplete="current-password"
            placeholder=""
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="min-h-12 w-full rounded-lg border-2 border-abai-navy/15 px-3 pr-20 outline-none focus:border-abai-gold"
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            aria-pressed={showPassword}
            className="absolute inset-y-0 right-0 flex items-center gap-1.5 px-3 text-sm font-medium text-abai-navy/80 hover:text-abai-navy"
          >
            <PasswordEyeIcon visible={showPassword} />
            <span className="sr-only sm:not-sr-only">{showPassword ? "Hide" : "Show"}</span>
          </button>
        </div>
      </label>
      {error ? (
        <p className="text-sm text-red-700" role="alert">
          {error}
        </p>
      ) : null}
      <button
        type="submit"
        disabled={loading}
        className="min-h-12 w-full rounded-xl bg-abai-gold font-semibold text-abai-navy hover:bg-abai-gold-hover disabled:opacity-70"
      >
        {loading ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}

function PasswordEyeIcon({ visible }: { visible: boolean }) {
  if (visible) {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="h-5 w-5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M3.98 8.22A10.48 10.48 0 0 0 1.94 12C3.73 16.94 7.96 20.25 12.5 20.25c1.7 0 3.32-.35 4.78-.98" />
        <path d="M9.9 4.24A10.45 10.45 0 0 1 12.5 3.75c4.54 0 8.77 3.31 10.56 8.25a10.48 10.48 0 0 1-2.04 3.78" />
        <path d="M9.88 9.88a2.25 2.25 0 0 0 3.18 3.18" />
        <path d="M3 3l18 18" />
      </svg>
    );
  }

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M2.45 12C4.24 7.06 8.47 3.75 13 3.75s8.76 3.31 10.55 8.25C21.76 16.94 17.53 20.25 13 20.25S4.24 16.94 2.45 12Z" />
      <circle cx="13" cy="12" r="3.25" />
    </svg>
  );
}
