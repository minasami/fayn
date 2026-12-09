"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { backend, timeAgo, type District, type Medicine, type Stat } from "@/lib/backend";
import { districtName, useI18n } from "@/lib/i18n";

export default function DistrictsPage() {
  const { t, locale } = useI18n();
  const [districts, setDistricts] = useState<District[]>([]);
  const [stats, setStats] = useState<Stat[]>([]);
  const [medicines, setMedicines] = useState<Record<number, Medicine>>({});
  const [ready, setReady] = useState(false);

  useEffect(() => {
    (async () => {
      const [dis, st] = await Promise.all([
        backend().from("districts").select("*").order("governorate"),
        backend().from("medicine_district_stats").select("*"),
      ]);
      const statsRows = (st.data ?? []) as Stat[];
      setDistricts((dis.data ?? []) as District[]);
      setStats(statsRows);
      const ids = [...new Set(statsRows.map((s) => s.medicine_id))];
      if (ids.length) {
        const { data } = await backend()
          .from("medicines")
          .select("id,name_ar,name_en,form,strength")
          .in("id", ids);
        const map: Record<number, Medicine> = {};
        for (const m of (data ?? []) as Medicine[]) map[m.id] = m;
        setMedicines(map);
      }
      setReady(true);
    })();
  }, []);

  const byDistrict = useMemo(() => {
    const map = new Map<string, Stat[]>();
    for (const s of stats) {
      const list = map.get(s.district) ?? [];
      list.push(s);
      map.set(s.district, list);
    }
    return map;
  }, [stats]);

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="text-2xl font-bold sm:text-3xl">{t("dist.title")}</h1>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink/70">{t("dist.lede")}</p>

      {!ready && <p className="mt-6 text-sm text-ink/50">{t("dist.loading")}</p>}

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {districts.map((d) => {
          const rows = byDistrict.get(d.id) ?? [];
          const found = rows.reduce((a, s) => a + Number(s.found_reports ?? 0), 0);
          const missing = rows.reduce((a, s) => a + Number(s.missing_reports ?? 0), 0);
          const shortages = rows
            .filter((s) => Number(s.missing_reports) >= 2 && Number(s.found_reports) === 0)
            .sort((a, b) => Number(b.missing_reports) - Number(a.missing_reports))
            .slice(0, 3);
          return (
            <section key={d.id} className="rounded-3xl border border-line bg-white p-5">
              <div className="flex items-baseline justify-between">
                <h2 className="text-lg font-bold">{districtName(d, locale)}</h2>
                <span className="text-xs text-ink/50">{d.governorate}</span>
              </div>
              <p className="mt-1 text-xs text-ink/60">
                {found} {t("dist.foundReports")} · {missing} {t("dist.missingReports")} ·{" "}
                {rows.length} {t("dist.medsWithData")}
              </p>
              {shortages.length > 0 ? (
                <ul className="mt-3 space-y-1 text-sm">
                  {shortages.map((s) => (
                    <li key={s.medicine_id} className="flex items-center justify-between gap-2">
                      <Link href={`/m/${s.medicine_id}`} className="hover:text-teal">
                        {locale === "ar"
                          ? medicines[s.medicine_id]?.name_ar ||
                            medicines[s.medicine_id]?.name_en ||
                            `#${s.medicine_id}`
                          : medicines[s.medicine_id]?.name_en || `#${s.medicine_id}`}
                      </Link>
                      <span className="text-xs text-amber">
                        {s.missing_reports} · {timeAgo(s.last_report_at)}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 text-xs text-ink/50">{t("dist.none")}</p>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
