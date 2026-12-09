"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { backend } from "@/lib/backend";
import { useI18n } from "@/lib/i18n";

export default function AccountPage() {
  const { t } = useI18n();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [user, setUser] = useState<{ email?: string; name?: string } | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function refresh() {
    const { data } = await backend().auth.getSession();
    setUser(data?.session?.user ?? null);
  }

  useEffect(() => {
    refresh();
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMessage(null);
    const result =
      mode === "signup"
        ? await backend().auth.signUp.email({ email, password, name: name || email })
        : await backend().auth.signIn.email({ email, password });
    setBusy(false);
    if (result.error) {
      const code = result.error.code;
      setMessage(
        code === "INVALID_EMAIL_OR_PASSWORD"
          ? t("acc.badCredentials")
          : code === "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL"
            ? t("acc.exists")
            : code === "PASSWORD_TOO_SHORT"
              ? t("acc.shortPassword")
              : t("acc.genericError"),
      );
      return;
    }
    if (mode === "signup" && !result.data?.session) {
      setMessage(t("acc.verifyEmail"));
      return;
    }
    setPassword("");
    await refresh();
  }

  async function signOut() {
    await backend().auth.signOut();
    await refresh();
  }

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <h1 className="text-2xl font-bold">{t("acc.title")}</h1>
      <p className="mt-2 text-sm text-ink/70">{t("acc.lede")}</p>

      {user ? (
        <div className="mt-6 rounded-3xl border border-line bg-white p-5">
          <p className="text-sm">
            {t("acc.signedIn")} <span className="font-semibold">{user.email}</span>
          </p>
          <div className="mt-4 flex gap-2">
            <button
              onClick={signOut}
              className="rounded-xl bg-ink px-4 py-2 text-sm font-semibold text-white"
            >
              {t("acc.signOut")}
            </button>
            <Link
              href="/add"
              className="rounded-xl border border-line px-4 py-2 text-sm font-semibold"
            >
              {t("acc.addMed")}
            </Link>
          </div>
        </div>
      ) : (
        <form onSubmit={submit} className="mt-6 rounded-3xl border border-line bg-white p-5">
          <div className="mb-4 flex gap-2 text-sm">
            <button
              type="button"
              onClick={() => setMode("signin")}
              className={`flex-1 rounded-xl px-3 py-2 ${
                mode === "signin" ? "bg-teal text-white" : "bg-sand"
              }`}
            >
              {t("acc.signIn")}
            </button>
            <button
              type="button"
              onClick={() => setMode("signup")}
              className={`flex-1 rounded-xl px-3 py-2 ${
                mode === "signup" ? "bg-teal text-white" : "bg-sand"
              }`}
            >
              {t("acc.signUp")}
            </button>
          </div>

          {mode === "signup" && (
            <>
              <label className="block text-xs font-semibold">{t("acc.name")}</label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1 w-full rounded-xl border border-line bg-sand px-3 py-2 text-sm"
              />
            </>
          )}

          <label className="mt-3 block text-xs font-semibold">{t("acc.email")}</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="mt-1 w-full rounded-xl border border-line bg-sand px-3 py-2 text-sm"
          />

          <label className="mt-3 block text-xs font-semibold">{t("acc.password")}</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={8}
            className="mt-1 w-full rounded-xl border border-line bg-sand px-3 py-2 text-sm"
          />

          <button
            type="submit"
            disabled={busy}
            className="mt-4 w-full rounded-xl bg-teal px-4 py-3 text-sm font-semibold text-white disabled:opacity-50"
          >
            {busy ? t("acc.busy") : mode === "signin" ? t("acc.signIn") : t("acc.create")}
          </button>
          {message && <p className="mt-3 text-xs text-amber">{message}</p>}
        </form>
      )}
    </div>
  );
}
