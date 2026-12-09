import type { Metadata } from "next";
import { Cairo } from "next/font/google";
import Header from "./components/Header";
import Footer from "./components/Footer";
import { I18nProvider } from "@/lib/i18n";
import "./globals.css";

const cairo = Cairo({
  variable: "--font-cairo",
  subsets: ["arabic", "latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Fayn — فين الدوا؟",
  description:
    "A crowd-sourced map of medicine prices and availability in Egypt: where it is, what it costs, and which pharmacy has it.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ar" dir="rtl" className={`${cairo.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-sand text-ink">
        <I18nProvider>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
        </I18nProvider>
      </body>
    </html>
  );
}
