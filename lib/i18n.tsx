"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";

export type Locale = "ar" | "en";

type Dict = Record<string, string>;

const ar: Dict = {
  "brand.tagline": "فين الدوا؟",
  "brand.sub": "أسعار وتوفر الأدوية",
  "nav.map": "الخريطة",
  "nav.add": "أضف دوا",
  "nav.account": "حسابي",
  "nav.lang": "English",

  "home.kicker": "فين الدوا في مصر؟",
  "home.title1": "دوّرت على الدوا في صيدلية وصيدلية ومش لاقيه؟",
  "home.title2": "خلّي غيرك يعرف بكام وفين.",
  "home.lede":
    "ابحث عن الدوا، شوف آخر سعر اتقال في منطقتك، وبلّغ بالسعر اللي دفعته أو إنك مش لاقيه. كل بلاغ «مش موجود» بيبقى إشارة نقص على الخريطة.",
  "home.searchLabel": "ابحث عن دوا",
  "home.searchPlaceholder": "اكتب اسم الدوا بالعربي أو الإنجليزي… مثال: باراسيتامول",
  "home.searching": "بندوّر…",
  "home.loadError": "مش قادرين نجيب البيانات دلوقتي.",
  "home.searchError": "البحث وقع، جرّب تاني.",
  "home.noReports": "مفيش بلاغات لسه",
  "home.reportsWord": "بلاغ",
  "home.noResults": "مفيش نتايج.",
  "home.addIt": "ضيف الدوا ده",
  "home.addItTail": "وابدأ البلاغات.",
  "home.statReports": "بلاغ سعر أو توفر في آخر ٣٠ يوم",
  "home.statCells": "خلية (دوا × منطقة) فيها بيانات",
  "home.mapTitle": "شوف خريطة النقص",
  "home.mapSub": "أنهي أدوية ناقصة في منطقتك، ومن امتى",
  "home.shortTitle": "أدوية بيقول الناس إنها ناقصة",
  "home.shortSub": "بلاغات «مش موجود» من غير أي بلاغ توفر في نفس المدة.",
  "home.shortCount": "بلاغ نقص",
  "home.lastReport": "آخر بلاغ",
  "home.shortBadge": "ناقص",
  "home.how": "إزاي بيشتغل",
  "home.how1": "ابحث عن الدوا اللي محتاجه وشوف آخر الأسعار في منطقتك.",
  "home.how2": "بلّغ بالسعر اللي دفعته، أو إن الصيدلية مفيهاش الدوا. البلاغ مجهول.",
  "home.how3": "الصيدلي اللي مسجّل يقدر يأكد إن عنده الدوا دلوقتي، فيظهر للناس على طول.",

  "footer.disclaimer":
    "فين بيجمع أسعار وتوفر الأدوية من بلاغات المستخدمين. البيانات مش رسمية ومش بديل عن استشارة الصيدلي أو الطبيب، ومفيش أي توصيات بجرعات.",
  "footer.license":
    "مشروع مفتوح المصدر — رخصة MIT. البيانات اللي بتتبعت مجهولة: مفيش حساب ولا اسم على بلاغ السعر.",

  "med.back": "← رجوع للبحث",
  "med.foundReports": "بلاغ توفر",
  "med.missingReports": "بلاغ نقص",
  "med.last30": "آخر ٣٠ يوم",
  "med.byDistrict": "السعر والتوفر بالمنطقة",
  "med.noReports": "مفيش بلاغات لسه على الدوا ده. كن أول واحد يبلّغ.",
  "med.thDistrict": "المنطقة",
  "med.thMedian": "وسيط السعر",
  "med.thRange": "المدى",
  "med.thCounts": "توفر / نقص",
  "med.thLast": "آخر بلاغ",
  "med.inStock": "صيدليات قالت إن الدوا متوفر دلوقتي",
  "med.hoursLeft": "فاضل",
  "med.hoursWord": "ساعة",
  "med.reportTitle": "بلّغ بالسعر أو النقص",
  "med.reportSub": "مجهول تمامًا — مفيش حساب ولا اسم.",
  "med.district": "المنطقة",
  "med.chooseDistrict": "اختار المنطقة",
  "med.found": "لقيته",
  "med.missing": "مش موجود",
  "med.priceLabel": "دفعت كام؟ (جنيه)",
  "med.pricePlaceholder": "مثال: 45",
  "med.pharmacyLabel": "الصيدلية (اختياري)",
  "med.pharmacyPlaceholder": "اسم الصيدلية والشارع",
  "med.noteLabel": "ملاحظة (اختياري)",
  "med.notePlaceholder": "مثال: بديل متاح، أو السعر اتغير",
  "med.send": "ابعت البلاغ",
  "med.sending": "بنبعت…",
  "med.needDistrict": "اختار المنطقة الأول.",
  "med.reportFailed": "البلاغ مروحش، جرّب تاني.",
  "med.reportOk": "شكرًا، البلاغ اتسجل.",
  "med.stockTitle": "صيدلي؟ أكّد التوفر",
  "med.stockSub": "التأكيد بيظهر ٤٨ ساعة وبعدها بيختفي لوحده.",
  "med.pharmacyName": "اسم الصيدلية",
  "med.stockButton": "الدوا عندي دلوقتي",
  "med.stockBusy": "بنأكد…",
  "med.stockNeed": "اكتب اسم الصيدلية والمنطقة.",
  "med.stockFailed": "التأكيد مروحش، جرّب تاني.",
  "med.stockOk": "اتأكد إن الدوا متوفر لمدة ٤٨ ساعة.",
  "med.stockGated":
    "تأكيد التوفر متاح للحسابات المسجّلة، عشان مايبقاش أي حد يكتب اسم صيدلية مش بتاعته.",
  "med.signIn": "سجّل الدخول",
  "med.recent": "آخر البلاغات",
  "med.noRecent": "مفيش بلاغات لسه.",
  "med.loading": "بنجيب بيانات الدوا…",
  "med.inStockWord": "متوفر",

  "dist.title": "خريطة النقص",
  "dist.lede":
    "كل منطقة وبياناتها في آخر ٣٠ يوم. «ناقص» يعني بلاغين «مش موجود» أو أكتر من غير أي بلاغ توفر في نفس المدة.",
  "dist.loading": "بنحمّل الخريطة…",
  "dist.foundReports": "بلاغ توفر",
  "dist.missingReports": "بلاغ نقص",
  "dist.medsWithData": "دوا فيه بيانات",
  "dist.none": "مفيش أدوية متسجلة كناقصة هنا لسه.",

  "add.title": "ضيف دوا جديد",
  "add.gated": "إضافة الأدوية متاحة للحسابات المسجّلة عشان نمنع التكرار والأسماء الغلط.",
  "add.lede":
    "اكتب الاسم المتداول زي ما هو مكتوب على العلبة. الاسم العلمي لو موجود بيساعد الناس تلاقيه.",
  "add.nameEn": "الاسم بالإنجليزي *",
  "add.nameAr": "الاسم بالعربي",
  "add.strength": "التركيز",
  "add.form": "الشكل",
  "add.submit": "ضيف الدوا",
  "add.busy": "بنضيف…",
  "add.needName": "الاسم بالإنجليزي مطلوب.",
  "add.duplicate": "الدوا ده متسجل بالفعل، جرّب تدوّر عليه الأول.",
  "add.failed": "الدوا مروحش، جرّب تاني.",

  "acc.title": "حسابي",
  "acc.lede":
    "الحساب مطلوب بس لتأكيد توفر الأدوية وإضافة أدوية جديدة. بلاغات الأسعار مجهولة ومش محتاجة حساب.",
  "acc.signedIn": "مسجّل كـ",
  "acc.signOut": "اخرج",
  "acc.addMed": "ضيف دوا",
  "acc.signIn": "دخول",
  "acc.signUp": "حساب جديد",
  "acc.name": "الاسم",
  "acc.email": "الإيميل",
  "acc.password": "كلمة السر",
  "acc.busy": "لحظة…",
  "acc.create": "اعمل حساب",
  "acc.badCredentials": "الإيميل أو كلمة السر غلط.",
  "acc.exists": "الإيميل ده متسجل قبل كده، جرّب تدخل.",
  "acc.shortPassword": "كلمة السر قصيرة، خليها ٨ حروف على الأقل.",
  "acc.genericError": "حصلت مشكلة، جرّب تاني.",
  "acc.verifyEmail": "الحساب اتعمل. محتاج تأكد الإيميل قبل الدخول.",
};

const en: Dict = {
  "brand.tagline": "Where's the medicine?",
  "brand.sub": "Prices and availability",
  "nav.map": "Map",
  "nav.add": "Add a medicine",
  "nav.account": "Account",
  "nav.lang": "العربية",

  "home.kicker": "Where is the medicine in Egypt?",
  "home.title1": "Walked from pharmacy to pharmacy and still could not find it?",
  "home.title2": "Tell the next person the price and the place.",
  "home.lede":
    "Search a medicine, see the last price reported in your district, and report what you paid or that it was out of stock. Every \"not found\" report becomes a shortage signal on the map.",
  "home.searchLabel": "Search for a medicine",
  "home.searchPlaceholder": "Type a medicine name in Arabic or English… e.g. Paracetamol",
  "home.searching": "Searching…",
  "home.loadError": "Could not load the data right now.",
  "home.searchError": "The search failed, try again.",
  "home.noReports": "No reports yet",
  "home.reportsWord": "reports",
  "home.noResults": "No results.",
  "home.addIt": "Add this medicine",
  "home.addItTail": "and start the reports.",
  "home.statReports": "price or availability reports in the last 30 days",
  "home.statCells": "district × medicine cells with data",
  "home.mapTitle": "See the shortage map",
  "home.mapSub": "Which medicines are short in your district, and since when",
  "home.shortTitle": "Medicines people say are short",
  "home.shortSub": "Two or more \"not found\" reports and no availability report in the same window.",
  "home.shortCount": "missing reports",
  "home.lastReport": "last report",
  "home.shortBadge": "short",
  "home.how": "How it works",
  "home.how1": "Search the medicine you need and see the latest prices in your district.",
  "home.how2": "Report what you paid, or that the pharmacy did not have it. The report is anonymous.",
  "home.how3": "A signed-in pharmacy can confirm it has it right now, and that shows up immediately.",

  "footer.disclaimer":
    "Fayn collects medicine prices and availability from user reports. The data is not official and is not a substitute for a pharmacist or doctor. No dosing advice, ever.",
  "footer.license":
    "Open source, MIT licence. Price reports are anonymous: no account and no name attached.",

  "med.back": "← Back to search",
  "med.foundReports": "availability reports",
  "med.missingReports": "missing reports",
  "med.last30": "last 30 days",
  "med.byDistrict": "Price and availability by district",
  "med.noReports": "No reports for this medicine yet. Be the first.",
  "med.thDistrict": "District",
  "med.thMedian": "Median price",
  "med.thRange": "Range",
  "med.thCounts": "Found / missing",
  "med.thLast": "Last report",
  "med.inStock": "Pharmacies that said they have it now",
  "med.hoursLeft": "in",
  "med.hoursWord": "hours",
  "med.reportTitle": "Report a price or a shortage",
  "med.reportSub": "Fully anonymous: no account, no name.",
  "med.district": "District",
  "med.chooseDistrict": "Choose a district",
  "med.found": "Found it",
  "med.missing": "Not available",
  "med.priceLabel": "What did you pay? (EGP)",
  "med.pricePlaceholder": "e.g. 45",
  "med.pharmacyLabel": "Pharmacy (optional)",
  "med.pharmacyPlaceholder": "Pharmacy name and street",
  "med.noteLabel": "Note (optional)",
  "med.notePlaceholder": "e.g. a substitute was available, or the price changed",
  "med.send": "Send report",
  "med.sending": "Sending…",
  "med.needDistrict": "Choose a district first.",
  "med.reportFailed": "The report did not go through, try again.",
  "med.reportOk": "Thank you, the report is in.",
  "med.stockTitle": "A pharmacist? Confirm stock",
  "med.stockSub": "A confirmation shows for 48 hours and then disappears on its own.",
  "med.pharmacyName": "Pharmacy name",
  "med.stockButton": "We have it right now",
  "med.stockBusy": "Confirming…",
  "med.stockNeed": "Enter the pharmacy name and the district.",
  "med.stockFailed": "The confirmation did not go through, try again.",
  "med.stockOk": "Stock confirmed for 48 hours.",
  "med.stockGated":
    "Confirming stock needs an account, so nobody can post a pharmacy name that is not theirs.",
  "med.signIn": "Sign in",
  "med.recent": "Latest reports",
  "med.noRecent": "No reports yet.",
  "med.loading": "Loading the medicine…",
  "med.inStockWord": "in stock",

  "dist.title": "The shortage map",
  "dist.lede":
    "Every district with its data from the last 30 days. \"Short\" means two or more \"not found\" reports and no availability report in the same window.",
  "dist.loading": "Loading the map…",
  "dist.foundReports": "availability reports",
  "dist.missingReports": "missing reports",
  "dist.medsWithData": "medicines with data",
  "dist.none": "No medicines flagged as short here yet.",

  "add.title": "Add a medicine",
  "add.gated": "Adding medicines needs an account, to keep duplicates and misspellings down.",
  "add.lede":
    "Use the name as it appears on the box. The generic name, if there is one, helps people find it.",
  "add.nameEn": "Name in English *",
  "add.nameAr": "Name in Arabic",
  "add.strength": "Strength",
  "add.form": "Form",
  "add.submit": "Add medicine",
  "add.busy": "Adding…",
  "add.needName": "The English name is required.",
  "add.duplicate": "This medicine already exists, try searching for it first.",
  "add.failed": "The medicine was not saved, try again.",

  "acc.title": "Account",
  "acc.lede":
    "An account is only needed to confirm stock and to add medicines. Price reports are anonymous and need no account.",
  "acc.signedIn": "Signed in as",
  "acc.signOut": "Sign out",
  "acc.addMed": "Add a medicine",
  "acc.signIn": "Sign in",
  "acc.signUp": "Create account",
  "acc.name": "Name",
  "acc.email": "Email",
  "acc.password": "Password",
  "acc.busy": "One moment…",
  "acc.create": "Create account",
  "acc.badCredentials": "Wrong email or password.",
  "acc.exists": "That email is already registered, try signing in.",
  "acc.shortPassword": "Password is too short, use at least 8 characters.",
  "acc.genericError": "Something went wrong, try again.",
  "acc.verifyEmail": "Account created. Verify your email before signing in.",
};

const messages: Record<Locale, Dict> = { ar, en };

type Ctx = {
  locale: Locale;
  setLocale: (l: Locale) => void;
  t: (key: string) => string;
};

const I18nContext = createContext<Ctx>({
  locale: "ar",
  setLocale: () => {},
  t: (k) => ar[k] ?? k,
});

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocale] = useState<Locale>("ar");

  useEffect(() => {
    const saved = window.localStorage.getItem("fayn.locale");
    if (saved === "en" || saved === "ar") setLocale(saved);
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = locale === "ar" ? "rtl" : "ltr";
    window.localStorage.setItem("fayn.locale", locale);
  }, [locale]);

  const value = useMemo<Ctx>(
    () => ({
      locale,
      setLocale,
      t: (key: string) => messages[locale][key] ?? messages.ar[key] ?? key,
    }),
    [locale],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  return useContext(I18nContext);
}

export function districtName(d: { id: string; name_ar: string; name_en: string }, locale: Locale) {
  return locale === "ar" ? d.name_ar : d.name_en;
}
