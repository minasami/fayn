"use client";

import Link from "next/link";
import { useI18n } from "@/lib/i18n";

export default function Header() {
  const { t, locale, setLocale } = useI18n();

  return (
    <header className="border-b border-line bg-white/80 backdrop-blur sticky top-0 z-20">
      <div className="mx-auto flex max-w-4xl items-center justify-between gap-3 px-4 py-3">
        <Link href="/" className="flex items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-teal text-white text-base font-bold">
            {locale === "ar" ? "فين" : "F"}
          </span>
          <span className="text-sm leading-tight text-ink/70">
            {t("brand.tagline")}
            <span className="block text-[11px] text-ink/50">{t("brand.sub")}</span>
          </span>
        </Link>
        <nav className="flex items-center gap-1 text-sm">
          <Link href="/districts" className="rounded-lg px-2.5 py-2 hover:bg-sand">
            {t("nav.map")}
          </Link>
          <Link href="/add" className="hidden rounded-lg px-2.5 py-2 hover:bg-sand sm:block">
            {t("nav.add")}
          </Link>
          <button
            type="button"
            onClick={() => setLocale(locale === "ar" ? "en" : "ar")}
            className="rounded-lg border border-line px-2.5 py-2 text-xs font-semibold hover:bg-sand"
            aria-label="Switch language"
          >
            {t("nav.lang")}
          </button>
          <Link
            href="/account"
            className="rounded-lg bg-ink px-3 py-2 text-white hover:bg-ink/90"
          >
            {t("nav.account")}
          </Link>
        </nav>
      </div>
    </header>
  );
}
