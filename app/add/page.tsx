"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { backend } from "@/lib/backend";
import { useI18n } from "@/lib/i18n";

const FORMS_AR = ["أقراص", "كبسولات", "شراب", "بخاخ", "أقماع", "حقن", "كريم", "قطرة"];
const FORMS_EN = ["Tablet", "Capsule", "Syrup", "Inhaler", "Suppository", "Injection", "Cream", "Drops"];

export default function AddMedicinePage() {
  const router = useRouter();
  const { t, locale } = useI18n();
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  const [nameEn, setNameEn] = useState("");
  const [nameAr, setNameAr] = useState("");
  const [strength, setStrength] = useState("");
  const [form, setForm] = useState(FORMS_AR[0]);
  const [message, setMessage] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    backend()
      .auth.getSession()
      .then(({ data }: any) => setSignedIn(Boolean(data?.session?.user)));
  }, []);

  useEffect(() => {
    setForm(locale === "ar" ? FORMS_AR[0] : FORMS_EN[0]);
  }, [locale]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!nameEn.trim()) {
      setMessage(t("add.needName"));
      return;
    }
    setSaving(true);
    setMessage(null);
    const { data, error } = await backend()
      .from("medicines")
      .insert({
        name_en: nameEn.trim(),
        name_ar: nameAr.trim() || null,
        strength: strength.trim() || null,
        form: form.trim() || null,
      })
      .select();
    setSaving(false);
    if (error) {
      setMessage(
        error.code === "WRITE_CONFLICT" || String(error.code) === "23505"
          ? t("add.duplicate")
          : t("add.failed"),
      );
      return;
    }
    const created = (data ?? [])[0];
    if (created?.id) router.push(`/m/${created.id}`);
  }

  if (signedIn === false) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold">{t("add.title")}</h1>
        <p className="mt-2 text-sm text-ink/70">{t("add.gated")}</p>
        <Link
          href="/account"
          className="mt-4 inline-block rounded-xl bg-teal px-5 py-3 text-sm font-semibold text-white"
        >
          {t("med.signIn")}
        </Link>
      </div>
    );
  }

  const forms = locale === "ar" ? FORMS_AR : FORMS_EN;

  return (
    <div className="mx-auto max-w-xl px-4 py-10">
      <h1 className="text-2xl font-bold">{t("add.title")}</h1>
      <p className="mt-2 text-sm text-ink/70">{t("add.lede")}</p>

      <form onSubmit={submit} className="mt-6 rounded-3xl border border-line bg-white p-5">
        <label className="block text-xs font-semibold">{t("add.nameEn")}</label>
        <input
          value={nameEn}
          onChange={(e) => setNameEn(e.target.value)}
          placeholder="Paracetamol"
          className="mt-1 w-full rounded-xl border border-line bg-sand px-3 py-2 text-sm"
        />

        <label className="mt-3 block text-xs font-semibold">{t("add.nameAr")}</label>
        <input
          value={nameAr}
          onChange={(e) => setNameAr(e.target.value)}
          placeholder="باراسيتامول"
          className="mt-1 w-full rounded-xl border border-line bg-sand px-3 py-2 text-sm"
        />

        <div className="mt-3 grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold">{t("add.strength")}</label>
            <input
              value={strength}
              onChange={(e) => setStrength(e.target.value)}
              placeholder="500 mg"
              className="mt-1 w-full rounded-xl border border-line bg-sand px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold">{t("add.form")}</label>
            <select
              value={form}
              onChange={(e) => setForm(e.target.value)}
              className="mt-1 w-full rounded-xl border border-line bg-sand px-3 py-2 text-sm"
            >
              {forms.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="mt-5 w-full rounded-xl bg-teal px-4 py-3 text-sm font-semibold text-white disabled:opacity-50"
        >
          {saving ? t("add.busy") : t("add.submit")}
        </button>
        {message && <p className="mt-3 text-xs text-amber">{message}</p>}
      </form>
    </div>
  );
}
