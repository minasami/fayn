"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { backend } from "@/lib/backend";

export default function AddMedicinePage() {
  const router = useRouter();
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  const [nameEn, setNameEn] = useState("");
  const [nameAr, setNameAr] = useState("");
  const [strength, setStrength] = useState("");
  const [form, setForm] = useState("أقراص");
  const [message, setMessage] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    backend()
      .auth.getSession()
      .then(({ data }: any) => setSignedIn(Boolean(data?.session?.user)));
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!nameEn.trim()) {
      setMessage("الاسم بالإنجليزي مطلوب.");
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
          ? "الدوا ده متسجل بالفعل، جرّب تدوّر عليه الأول."
          : "الدوا مروحش، جرّب تاني.",
      );
      return;
    }
    const created = (data ?? [])[0];
    if (created?.id) router.push(`/m/${created.id}`);
  }

  if (signedIn === false) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold">ضيف دوا جديد</h1>
        <p className="mt-2 text-sm text-ink/70">
          إضافة الأدوية متاحة للحسابات المسجّلة عشان نمنع التكرار والأسماء الغلط.
        </p>
        <Link
          href="/account"
          className="mt-4 inline-block rounded-xl bg-teal px-5 py-3 text-sm font-semibold text-white"
        >
          سجّل الدخول
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-10">
      <h1 className="text-2xl font-bold">ضيف دوا جديد</h1>
      <p className="mt-2 text-sm text-ink/70">
        اكتب الاسم المتداول زي ما هو مكتوب على العلبة. الاسم العلمي لو موجود
        بيساعد الناس تلاقيه.
      </p>

      <form onSubmit={submit} className="mt-6 rounded-3xl border border-line bg-white p-5">
        <label className="block text-xs font-semibold">الاسم بالإنجليزي *</label>
        <input
          value={nameEn}
          onChange={(e) => setNameEn(e.target.value)}
          placeholder="Paracetamol"
          className="mt-1 w-full rounded-xl border border-line bg-sand px-3 py-2 text-sm"
        />

        <label className="mt-3 block text-xs font-semibold">الاسم بالعربي</label>
        <input
          value={nameAr}
          onChange={(e) => setNameAr(e.target.value)}
          placeholder="باراسيتامول"
          className="mt-1 w-full rounded-xl border border-line bg-sand px-3 py-2 text-sm"
        />

        <div className="mt-3 grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold">التركيز</label>
            <input
              value={strength}
              onChange={(e) => setStrength(e.target.value)}
              placeholder="500 mg"
              className="mt-1 w-full rounded-xl border border-line bg-sand px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold">الشكل</label>
            <select
              value={form}
              onChange={(e) => setForm(e.target.value)}
              className="mt-1 w-full rounded-xl border border-line bg-sand px-3 py-2 text-sm"
            >
              {["أقراص", "كبسولات", "شراب", "بخاخ", "أقماع", "حقن", "كريم", "قطرة"].map((f) => (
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
          {saving ? "بنضيف…" : "ضيف الدوا"}
        </button>
        {message && <p className="mt-3 text-xs text-amber">{message}</p>}
      </form>
    </div>
  );
}
