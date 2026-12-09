import type { Metadata } from "next";
import { Cairo } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const cairo = Cairo({
  variable: "--font-cairo",
  subsets: ["arabic", "latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "فين — فين الدوا؟",
  description:
    "خريطة أسعار وتوفر الأدوية في مصر، مبنية من بلاغات الناس. فين الدوا، بكام، وأنهي صيدلية عندها.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ar" dir="rtl" className={`${cairo.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-sand text-ink">
        <header className="border-b border-line bg-white/80 backdrop-blur sticky top-0 z-20">
          <div className="mx-auto flex max-w-4xl items-center justify-between gap-4 px-4 py-3">
            <Link href="/" className="flex items-center gap-2">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-teal text-white text-lg font-bold">
                فين
              </span>
              <span className="text-sm leading-tight text-ink/70">
                فين الدوا؟
                <span className="block text-[11px] text-ink/50">
                  أسعار وتوفر الأدوية
                </span>
              </span>
            </Link>
            <nav className="flex items-center gap-1 text-sm">
              <Link href="/districts" className="rounded-lg px-3 py-2 hover:bg-sand">
                الخريطة
              </Link>
              <Link href="/add" className="rounded-lg px-3 py-2 hover:bg-sand">
                أضف دوا
              </Link>
              <Link
                href="/account"
                className="rounded-lg bg-ink px-3 py-2 text-white hover:bg-ink/90"
              >
                حسابي
              </Link>
            </nav>
          </div>
        </header>
        <main className="flex-1">{children}</main>
        <footer className="border-t border-line bg-white/60">
          <div className="mx-auto max-w-4xl px-4 py-6 text-xs leading-relaxed text-ink/60">
            <p>
              فين بيجمع أسعار وتوفر الأدوية من بلاغات المستخدمين. البيانات مش
              رسمية ومش بديل عن استشارة الصيدلي أو الطبيب، ومفيش أي توصيات
              بجرعات.
            </p>
            <p className="mt-2">
              مشروع مفتوح المصدر — رخصة MIT. البيانات اللي بتتبعت مجهولة: مفيش
              حساب ولا اسم على بلاغ السعر.
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
