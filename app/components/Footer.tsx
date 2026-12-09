"use client";

import { useI18n } from "@/lib/i18n";

export default function Footer() {
  const { t } = useI18n();
  return (
    <footer className="border-t border-line bg-white/60">
      <div className="mx-auto max-w-4xl px-4 py-6 text-xs leading-relaxed text-ink/60">
        <p>{t("footer.disclaimer")}</p>
        <p className="mt-2">{t("footer.license")}</p>
      </div>
    </footer>
  );
}
