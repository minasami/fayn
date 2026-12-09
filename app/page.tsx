"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { backend, egp, timeAgo, type Medicine, type Stat } from "@/lib/backend";
import { useI18n } from "@/lib/i18n";

type Row = { id: number; missing: number; last: string | null };

export default function HomePage() {
  const { t } = useI18n();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Medicine[]>([]);
  const [stats, setStats] = useState<Stat[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    backend()
      .from("medicine_district_stats")
      .select("*")
      .then(({ data, error }: any) => {
        if (!alive) return;
        if (error) setError(t("home.loadError"));
        else setStats((data ?? []) as Stat[]);
      });
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) {
      setResults([]);
      return;
    }
    let alive = true;
    setLoading(true);
    const timer = setTimeout(async () => {
      const { data, error } = await backend()
        .from("medicines")
        .select("id,name_ar,name_en,form,strength")
        .or(`name_en.ilike.%${q}%,name_ar.ilike.%${q}%`)
        .limit(12);
      if (!alive) return;
      setLoading(false);
      if (error) setError(t("home.searchError"));
      else setResults((data ?? []) as Medicine[]);
    }, 250);
    return () => {
      alive = false;
      clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  const byMedicine = useMemo(() => {
    const map = new Map<number, { found: number; missing: number; prices: number[]; last: string | null }>();
    for (const s of stats) {
      const entry = map.get(s.medicine_id) ?? { found: 0, missing: 0, prices: [], last: null };
      entry.found += Number(s.found_reports ?? 0);
      entry.missing += Number(s.missing_reports ?? 0);
      if (s.median_price !== null) entry.prices.push(Number(s.median_price));
      if (!entry.last || s.last_report_at > entry.last) entry.last = s.last_report_at;
      map.set(s.medicine_id, entry);
    }
    return map;
  }, [stats]);

  const shortages = useMemo<Row[]>(() => {
    const rows: Row[] = [];
    for (const [id, v] of byMedicine) {
      if (v.missing >= 2 && v.found === 0) rows.push({ id, missing: v.missing, last: v.last });
    }
    return rows.sort((a, b) => b.missing - a.missing).slice(0, 6);
  }, [byMedicine]);

  const [shortageNames, setShortageNames] = useState<Record<number, Medicine>>({});
  useEffect(() => {
    const ids = shortages.map((s) => s.id);
    if (ids.length === 0) return;
    backend()
      .from("medicines")
      .select("id,name_ar,name_en,form,strength")
      .in("id", ids)
      .then(({ data }: any) => {
        const map: Record<number, Medicine> = {};
        for (const m of (data ?? []) as Medicine[]) map[m.id] = m;
        setShortageNames(map);
      });
  }, [shortages]);

  const totalReports = stats.reduce(
    (acc, s) => acc + Number(s.found_reports ?? 0) + Number(s.missing_reports ?? 0),
    0,
  );

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <section className="rounded-3xl border border-line bg-white p-6 sm:p-10">
        <p className="text-xs font-semibold tracking-wide text-teal">{t("home.kicker")}</p>
        <h1 className="mt-2 text-3xl font-bold leading-snug sm:text-4xl">
          {t("home.title1")}
          <br />
          <span className="text-teal">{t("home.title2")}</span>
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink/70">{t("home.lede")}</p>

        <div className="mt-6">
          <label htmlFor="search" className="sr-only">
            {t("home.searchLabel")}
          </label>
          <input
            id="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("home.searchPlaceholder")}
            className="w-full rounded-2xl border border-line bg-sand px-4 py-4 text-base outline-none focus:border-teal"
          />
          {loading && <p className="mt-2 text-xs text-ink/50">{t("home.searching")}</p>}
          {error && <p className="mt-2 text-xs text-red-600">{error}</p>}

          {results.length > 0 && (
            <ul className="mt-3 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white">
              {results.map((m) => {
                const s = byMedicine.get(m.id);
                return (
                  <li key={m.id}>
                    <Link
                      href={`/m/${m.id}`}
                      className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-sand"
                    >
                      <span>
                        <span className="block font-semibold">{m.name_ar || m.name_en}</span>
                        <span className="block text-xs text-ink/60">
                          {m.name_en}
                          {m.strength ? ` · ${m.strength}` : ""}
                          {m.form ? ` · ${m.form}` : ""}
                        </span>
                      </span>
                      <span className="text-xs text-ink/60">
                        {s
                          ? `${s.found + s.missing} ${t("home.reportsWord")} · ${egp(
                              s.prices.length
                                ? s.prices.reduce((a, b) => a + b, 0) / s.prices.length
                                : null,
                            )}`
                          : t("home.noReports")}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
          {query.trim().length >= 2 && !loading && results.length === 0 && (
            <p className="mt-3 text-sm text-ink/60">
              {t("home.noResults")}{" "}
              <Link href="/add" className="text-teal underline">
                {t("home.addIt")}
              </Link>{" "}
              {t("home.addItTail")}
            </p>
          )}
        </div>
      </section>

      <section className="mt-8 grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-line bg-white p-5">
          <p className="text-3xl font-bold text-teal">{totalReports}</p>
          <p className="mt-1 text-xs text-ink/60">{t("home.statReports")}</p>
        </div>
        <div className="rounded-2xl border border-line bg-white p-5">
          <p className="text-3xl font-bold text-teal">{stats.length}</p>
          <p className="mt-1 text-xs text-ink/60">{t("home.statCells")}</p>
        </div>
        <Link
          href="/districts"
          className="rounded-2xl border border-line bg-teal p-5 text-white hover:bg-teal-dark"
        >
          <p className="text-lg font-bold">{t("home.mapTitle")}</p>
          <p className="mt-1 text-xs text-white/80">{t("home.mapSub")}</p>
        </Link>
      </section>

      {shortages.length > 0 && (
        <section className="mt-8">
          <h2 className="text-lg font-bold">{t("home.shortTitle")}</h2>
          <p className="mt-1 text-xs text-ink/60">{t("home.shortSub")}</p>
          <ul className="mt-3 grid gap-3 sm:grid-cols-2">
            {shortages.map((s) => {
              const m = shortageNames[s.id];
              return (
                <li key={s.id}>
                  <Link
                    href={`/m/${s.id}`}
                    className="flex items-center justify-between rounded-2xl border border-line bg-white p-4 hover:border-teal"
                  >
                    <span>
                      <span className="block font-semibold">
                        {m?.name_ar || m?.name_en || `#${s.id}`}
                      </span>
                      <span className="block text-xs text-ink/60">
                        {s.missing} {t("home.shortCount")}
                        {s.last ? ` · ${t("home.lastReport")} ${timeAgo(s.last)}` : ""}
                      </span>
                    </span>
                    <span className="rounded-full bg-amber/10 px-3 py-1 text-xs font-semibold text-amber">
                      {t("home.shortBadge")}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <section className="mt-10 rounded-3xl border border-line bg-white p-6">
        <h2 className="text-lg font-bold">{t("home.how")}</h2>
        <ol className="mt-4 grid gap-4 text-sm text-ink/75 sm:grid-cols-3">
          {["home.how1", "home.how2", "home.how3"].map((k, i) => (
            <li key={k}>
              <span className="mb-1 block text-2xl font-bold text-teal">
                {["١", "٢", "٣"][i]}
              </span>
              {t(k)}
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
