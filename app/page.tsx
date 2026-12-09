"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { backend, egp, timeAgo, type Medicine, type Stat } from "@/lib/backend";

type Row = Medicine & {
  found: number;
  missing: number;
  median: number | null;
  last: string | null;
};

export default function HomePage() {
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
        if (error) setError("مش قادرين نجيب البيانات دلوقتي.");
        else setStats((data ?? []) as Stat[]);
      });
    return () => {
      alive = false;
    };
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
      if (error) setError("البحث وقع، جرّب تاني.");
      else setResults((data ?? []) as Medicine[]);
    }, 250);
    return () => {
      alive = false;
      clearTimeout(timer);
    };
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
      if (v.missing >= 2 && v.found === 0) {
        rows.push({
          id,
          name_ar: null,
          name_en: "",
          form: null,
          strength: null,
          found: v.found,
          missing: v.missing,
          median: null,
          last: v.last,
        });
      }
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
        <p className="text-xs font-semibold tracking-wide text-teal">
          فين الدوا في مصر؟
        </p>
        <h1 className="mt-2 text-3xl font-bold leading-snug sm:text-4xl">
          دوّرت على الدوا في صيدلية وصيدلية ومش لاقيه؟
          <br />
          <span className="text-teal">خلّي غيرك يعرف بكام وفين.</span>
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink/70">
          ابحث عن الدوا، شوف آخر سعر اتقال في منطقتك، وبلّغ بالسعر اللي دفعته أو
          إنك مش لاقيه. كل بلاغ «مش موجود» بيبقى إشارة نقص على الخريطة.
        </p>

        <div className="mt-6">
          <label htmlFor="search" className="sr-only">
            ابحث عن دوا
          </label>
          <input
            id="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="اكتب اسم الدوا بالعربي أو الإنجليزي… مثال: باراسيتامول"
            className="w-full rounded-2xl border border-line bg-sand px-4 py-4 text-base outline-none focus:border-teal"
          />
          {loading && <p className="mt-2 text-xs text-ink/50">بندوّر…</p>}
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
                          ? `${s.found + s.missing} بلاغ · ${egp(
                              s.prices.length
                                ? s.prices.reduce((a, b) => a + b, 0) / s.prices.length
                                : null,
                            )}`
                          : "مفيش بلاغات لسه"}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
          {query.trim().length >= 2 && !loading && results.length === 0 && (
            <p className="mt-3 text-sm text-ink/60">
              مفيش نتايج.{" "}
              <Link href="/add" className="text-teal underline">
                ضيف الدوا ده
              </Link>{" "}
              وابدأ البلاغات.
            </p>
          )}
        </div>
      </section>

      <section className="mt-8 grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-line bg-white p-5">
          <p className="text-3xl font-bold text-teal">{totalReports}</p>
          <p className="mt-1 text-xs text-ink/60">بلاغ سعر أو توفر في آخر ٣٠ يوم</p>
        </div>
        <div className="rounded-2xl border border-line bg-white p-5">
          <p className="text-3xl font-bold text-teal">{stats.length}</p>
          <p className="mt-1 text-xs text-ink/60">خلية (دوا × منطقة) فيها بيانات</p>
        </div>
        <Link href="/districts" className="rounded-2xl border border-line bg-teal p-5 text-white hover:bg-teal-dark">
          <p className="text-lg font-bold">شوف خريطة النقص</p>
          <p className="mt-1 text-xs text-white/80">
            أنهي أدوية ناقصة في منطقتك، ومن امتى
          </p>
        </Link>
      </section>

      {shortages.length > 0 && (
        <section className="mt-8">
          <h2 className="text-lg font-bold">أدوية بيقول الناس إنها ناقصة</h2>
          <p className="mt-1 text-xs text-ink/60">
            بلاغات «مش موجود» من غير أي بلاغ توفر في نفس المدة.
          </p>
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
                        {s.missing} بلاغ نقص
                        {s.last ? ` · آخر بلاغ ${timeAgo(s.last)}` : ""}
                      </span>
                    </span>
                    <span className="rounded-full bg-amber/10 px-3 py-1 text-xs font-semibold text-amber">
                      ناقص
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <section className="mt-10 rounded-3xl border border-line bg-white p-6">
        <h2 className="text-lg font-bold">إزاي بيشتغل</h2>
        <ol className="mt-4 grid gap-4 text-sm text-ink/75 sm:grid-cols-3">
          <li>
            <span className="mb-1 block text-2xl font-bold text-teal">١</span>
            ابحث عن الدوا اللي محتاجه وشوف آخر الأسعار في منطقتك.
          </li>
          <li>
            <span className="mb-1 block text-2xl font-bold text-teal">٢</span>
            بلّغ بالسعر اللي دفعته، أو إن الصيدلية مفيهاش الدوا. البلاغ مجهول.
          </li>
          <li>
            <span className="mb-1 block text-2xl font-bold text-teal">٣</span>
            الصيدلي اللي مسجّل يقدر يأكد إن عنده الدوا دلوقتي، فيظهر للناس على طول.
          </li>
        </ol>
      </section>
    </div>
  );
}
