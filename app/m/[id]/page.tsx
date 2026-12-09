"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import {
  backend,
  egp,
  timeAgo,
  type District,
  type Medicine,
  type Report,
  type Stat,
  type StockConfirmation,
} from "@/lib/backend";
import { districtName, useI18n } from "@/lib/i18n";

export default function MedicinePage() {
  const params = useParams<{ id: string }>();
  const id = Number(params?.id);
  const { t, locale } = useI18n();

  const [medicine, setMedicine] = useState<Medicine | null>(null);
  const [stats, setStats] = useState<Stat[]>([]);
  const [reports, setReports] = useState<Report[]>([]);
  const [districts, setDistricts] = useState<District[]>([]);
  const [confirmations, setConfirmations] = useState<StockConfirmation[]>([]);
  const [signedIn, setSignedIn] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const [district, setDistrict] = useState("");
  const [found, setFound] = useState<"yes" | "no">("yes");
  const [price, setPrice] = useState("");
  const [pharmacy, setPharmacy] = useState("");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);

  const [confirmPharmacy, setConfirmPharmacy] = useState("");
  const [confirmDistrict, setConfirmDistrict] = useState("");
  const [confirming, setConfirming] = useState(false);

  const load = useCallback(async () => {
    if (!id) return;
    const [med, st, rep, dis, conf] = await Promise.all([
      backend().from("medicines").select("*").eq("id", id).maybeSingle(),
      backend().from("medicine_district_stats").select("*").eq("medicine_id", id),
      backend()
        .from("reports")
        .select("*")
        .eq("medicine_id", id)
        .order("created_at", { ascending: false })
        .limit(20),
      backend().from("districts").select("*").order("governorate"),
      backend()
        .from("stock_confirmations")
        .select("*")
        .eq("medicine_id", id)
        .gt("expires_at", new Date().toISOString()),
    ]);
    if (med.data) setMedicine(med.data as Medicine);
    setStats((st.data ?? []) as Stat[]);
    setReports((rep.data ?? []) as Report[]);
    setDistricts((dis.data ?? []) as District[]);
    setConfirmations((conf.data ?? []) as StockConfirmation[]);
  }, [id]);

  useEffect(() => {
    load();
    backend()
      .auth.getSession()
      .then(({ data }: any) => setSignedIn(Boolean(data?.session?.user)));
  }, [load]);

  async function submitReport(e: React.FormEvent) {
    e.preventDefault();
    if (!district) {
      setNotice(t("med.needDistrict"));
      return;
    }
    setSaving(true);
    setNotice(null);
    const { error } = await backend()
      .from("reports")
      .insert({
        medicine_id: id,
        district,
        found: found === "yes",
        price_egp: found === "yes" && price ? Number(price) : null,
        pharmacy: pharmacy.trim() || null,
        note: note.trim() || null,
      });
    setSaving(false);
    if (error) {
      setNotice(t("med.reportFailed"));
      return;
    }
    setPrice("");
    setPharmacy("");
    setNote("");
    setNotice(t("med.reportOk"));
    load();
  }

  async function submitConfirmation(e: React.FormEvent) {
    e.preventDefault();
    if (!confirmPharmacy.trim() || !confirmDistrict) {
      setNotice(t("med.stockNeed"));
      return;
    }
    setConfirming(true);
    const { error } = await backend().from("stock_confirmations").insert({
      medicine_id: id,
      district: confirmDistrict,
      pharmacy_name: confirmPharmacy.trim(),
      expires_at: new Date(Date.now() + 48 * 3600 * 1000).toISOString(),
    });
    setConfirming(false);
    if (error) {
      setNotice(t("med.stockFailed"));
      return;
    }
    setConfirmPharmacy("");
    setNotice(t("med.stockOk"));
    load();
  }

  const dName = (key: string) => {
    const d = districts.find((x) => x.id === key);
    return d ? districtName(d, locale) : key;
  };

  if (!medicine) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center text-ink/60">
        {t("med.loading")}
      </div>
    );
  }

  const totalMissing = stats.reduce((a, s) => a + Number(s.missing_reports ?? 0), 0);
  const totalFound = stats.reduce((a, s) => a + Number(s.found_reports ?? 0), 0);

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <Link href="/" className="text-xs text-ink/50 hover:text-teal">
        {t("med.back")}
      </Link>

      <header className="mt-3 rounded-3xl border border-line bg-white p-6">
        <h1 className="text-2xl font-bold sm:text-3xl">
          {locale === "ar" ? medicine.name_ar || medicine.name_en : medicine.name_en}
        </h1>
        <p className="mt-1 text-sm text-ink/60">
          {medicine.name_en}
          {medicine.strength ? ` · ${medicine.strength}` : ""}
          {medicine.form ? ` · ${medicine.form}` : ""}
        </p>
        <div className="mt-4 flex flex-wrap gap-2 text-xs">
          <span className="rounded-full bg-teal/10 px-3 py-1 font-semibold text-teal">
            {totalFound} {t("med.foundReports")}
          </span>
          <span className="rounded-full bg-amber/10 px-3 py-1 font-semibold text-amber">
            {totalMissing} {t("med.missingReports")}
          </span>
          <span className="rounded-full bg-sand px-3 py-1 text-ink/60">{t("med.last30")}</span>
        </div>
      </header>

      <section className="mt-6">
        <h2 className="text-lg font-bold">{t("med.byDistrict")}</h2>
        {stats.length === 0 ? (
          <p className="mt-2 rounded-2xl border border-dashed border-line bg-white p-4 text-sm text-ink/60">
            {t("med.noReports")}
          </p>
        ) : (
          <div className="mt-3 overflow-x-auto rounded-2xl border border-line bg-white">
            <table className="w-full text-sm">
              <thead className="bg-sand text-xs text-ink/60">
                <tr>
                  <th className="p-3 text-start font-medium">{t("med.thDistrict")}</th>
                  <th className="p-3 text-start font-medium">{t("med.thMedian")}</th>
                  <th className="p-3 text-start font-medium">{t("med.thRange")}</th>
                  <th className="p-3 text-start font-medium">{t("med.thCounts")}</th>
                  <th className="p-3 text-start font-medium">{t("med.thLast")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {stats.map((s) => (
                  <tr key={`${s.medicine_id}-${s.district}`}>
                    <td className="p-3 font-medium">{dName(s.district)}</td>
                    <td className="p-3">{egp(s.median_price)}</td>
                    <td className="p-3 text-ink/70">
                      {s.min_price === null ? "—" : `${egp(s.min_price)} – ${egp(s.max_price)}`}
                    </td>
                    <td className="p-3">
                      <span className="text-teal">{s.found_reports}</span>
                      <span className="text-ink/40"> / </span>
                      <span className="text-amber">{s.missing_reports}</span>
                    </td>
                    <td className="p-3 text-ink/60">{timeAgo(s.last_report_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {confirmations.length > 0 && (
        <section className="mt-6 rounded-2xl border border-teal/30 bg-teal/5 p-5">
          <h2 className="text-sm font-bold text-teal">{t("med.inStock")}</h2>
          <ul className="mt-2 space-y-1 text-sm">
            {confirmations.map((c) => (
              <li key={c.id} className="flex justify-between gap-3">
                <span>{c.pharmacy_name}</span>
                <span className="text-ink/60">
                  {dName(c.district)} · {t("med.hoursLeft")}{" "}
                  {Math.max(
                    1,
                    Math.round((new Date(c.expires_at).getTime() - Date.now()) / 3600000),
                  )}{" "}
                  {t("med.hoursWord")}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="mt-8 grid gap-6 sm:grid-cols-2">
        <form onSubmit={submitReport} className="rounded-3xl border border-line bg-white p-5">
          <h2 className="text-lg font-bold">{t("med.reportTitle")}</h2>
          <p className="mt-1 text-xs text-ink/60">{t("med.reportSub")}</p>

          <label className="mt-4 block text-xs font-semibold">{t("med.district")}</label>
          <select
            value={district}
            onChange={(e) => setDistrict(e.target.value)}
            className="mt-1 w-full rounded-xl border border-line bg-sand px-3 py-2 text-sm"
          >
            <option value="">{t("med.chooseDistrict")}</option>
            {districts.map((d) => (
              <option key={d.id} value={d.id}>
                {districtName(d, locale)} — {d.governorate}
              </option>
            ))}
          </select>

          <div className="mt-3 flex gap-2">
            <button
              type="button"
              onClick={() => setFound("yes")}
              className={`flex-1 rounded-xl border px-3 py-2 text-sm ${
                found === "yes" ? "border-teal bg-teal text-white" : "border-line bg-sand"
              }`}
            >
              {t("med.found")}
            </button>
            <button
              type="button"
              onClick={() => setFound("no")}
              className={`flex-1 rounded-xl border px-3 py-2 text-sm ${
                found === "no" ? "border-amber bg-amber text-white" : "border-line bg-sand"
              }`}
            >
              {t("med.missing")}
            </button>
          </div>

          {found === "yes" && (
            <>
              <label className="mt-3 block text-xs font-semibold">{t("med.priceLabel")}</label>
              <input
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                inputMode="decimal"
                placeholder={t("med.pricePlaceholder")}
                className="mt-1 w-full rounded-xl border border-line bg-sand px-3 py-2 text-sm"
              />
            </>
          )}

          <label className="mt-3 block text-xs font-semibold">{t("med.pharmacyLabel")}</label>
          <input
            value={pharmacy}
            onChange={(e) => setPharmacy(e.target.value)}
            placeholder={t("med.pharmacyPlaceholder")}
            className="mt-1 w-full rounded-xl border border-line bg-sand px-3 py-2 text-sm"
          />

          <label className="mt-3 block text-xs font-semibold">{t("med.noteLabel")}</label>
          <input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder={t("med.notePlaceholder")}
            className="mt-1 w-full rounded-xl border border-line bg-sand px-3 py-2 text-sm"
          />

          <button
            type="submit"
            disabled={saving}
            className="mt-4 w-full rounded-xl bg-teal px-4 py-3 text-sm font-semibold text-white hover:bg-teal-dark disabled:opacity-50"
          >
            {saving ? t("med.sending") : t("med.send")}
          </button>
        </form>

        <div className="rounded-3xl border border-line bg-white p-5">
          <h2 className="text-lg font-bold">{t("med.stockTitle")}</h2>
          {signedIn ? (
            <form onSubmit={submitConfirmation}>
              <p className="mt-1 text-xs text-ink/60">{t("med.stockSub")}</p>
              <label className="mt-4 block text-xs font-semibold">{t("med.pharmacyName")}</label>
              <input
                value={confirmPharmacy}
                onChange={(e) => setConfirmPharmacy(e.target.value)}
                className="mt-1 w-full rounded-xl border border-line bg-sand px-3 py-2 text-sm"
              />
              <label className="mt-3 block text-xs font-semibold">{t("med.district")}</label>
              <select
                value={confirmDistrict}
                onChange={(e) => setConfirmDistrict(e.target.value)}
                className="mt-1 w-full rounded-xl border border-line bg-sand px-3 py-2 text-sm"
              >
                <option value="">{t("med.chooseDistrict")}</option>
                {districts.map((d) => (
                  <option key={d.id} value={d.id}>
                    {districtName(d, locale)}
                  </option>
                ))}
              </select>
              <button
                type="submit"
                disabled={confirming}
                className="mt-4 w-full rounded-xl bg-ink px-4 py-3 text-sm font-semibold text-white disabled:opacity-50"
              >
                {confirming ? t("med.stockBusy") : t("med.stockButton")}
              </button>
            </form>
          ) : (
            <div className="mt-3 text-sm text-ink/70">
              <p>{t("med.stockGated")}</p>
              <Link
                href="/account"
                className="mt-3 inline-block rounded-xl bg-ink px-4 py-2 text-sm font-semibold text-white"
              >
                {t("med.signIn")}
              </Link>
            </div>
          )}
          {notice && <p className="mt-3 text-xs text-teal">{notice}</p>}
        </div>
      </section>

      <section className="mt-8">
        <h2 className="text-lg font-bold">{t("med.recent")}</h2>
        <ul className="mt-3 space-y-2">
          {reports.length === 0 && <li className="text-sm text-ink/60">{t("med.noRecent")}</li>}
          {reports.map((r) => (
            <li
              key={r.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-line bg-white px-4 py-3 text-sm"
            >
              <span className="font-medium">
                {dName(r.district)}
                {r.pharmacy ? ` · ${r.pharmacy}` : ""}
              </span>
              <span className={r.found ? "text-teal" : "text-amber"}>
                {r.found ? `${t("med.inStockWord")} · ${egp(r.price_egp)}` : t("med.missing")}
              </span>
              <span className="text-xs text-ink/50">{timeAgo(r.created_at)}</span>
              {r.note && <span className="w-full text-xs text-ink/60">{r.note}</span>}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
