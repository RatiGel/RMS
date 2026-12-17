import type { Locale } from "./translations";

/*
 * Chrome ships without Georgian ICU data, so Intl falls back to English for "ka-GE"
 * while Node renders Georgian. Georgian names live here so server and browser agree.
 */
const KA_WEEKDAYS = ["კვირა", "ორშაბათი", "სამშაბათი", "ოთხშაბათი", "ხუთშაბათი", "პარასკევი", "შაბათი"];
const KA_MONTHS = [
  "იანვარი", "თებერვალი", "მარტი", "აპრილი", "მაისი", "ივნისი",
  "ივლისი", "აგვისტო", "სექტემბერი", "ოქტომბერი", "ნოემბერი", "დეკემბერი",
];

/** "Thursday, December 17" / "ხუთშაბათი, 17 დეკემბერი" / "четверг, 17 декабря" */
export function formatLongDate(date: Date, locale: Locale): string {
  if (locale === "ka") {
    return `${KA_WEEKDAYS[date.getDay()]}, ${date.getDate()} ${KA_MONTHS[date.getMonth()]}`;
  }
  return date.toLocaleDateString(locale === "ru" ? "ru-RU" : "en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

const KA_WEEKDAYS_SHORT = ["კვი", "ორშ", "სამ", "ოთხ", "ხუთ", "პარ", "შაბ"];

/** Column-header weekday: "T" / "ხუთ" / "Ч" */
export function formatWeekdayShort(date: Date, locale: Locale): string {
  if (locale === "ka") return KA_WEEKDAYS_SHORT[date.getDay()];
  return new Intl.DateTimeFormat(locale === "ru" ? "ru-RU" : "en-US", { weekday: "narrow" }).format(date);
}

/** "May 12" / "12 მაისი" / "12 мая" */
export function formatDayMonth(date: Date, locale: Locale): string {
  if (locale === "ka") return `${date.getDate()} ${KA_MONTHS[date.getMonth()]}`;
  return new Intl.DateTimeFormat(locale === "ru" ? "ru-RU" : "en-US", { day: "numeric", month: "long" }).format(date);
}

const EN_MONTHS_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const KA_MONTHS_SHORT = ["იან", "თებ", "მარ", "აპრ", "მაი", "ივნ", "ივლ", "აგვ", "სექ", "ოქტ", "ნოე", "დეკ"];

/** Translate the API's English month abbreviation ("Jul") for chart axes: "Jul" / "ივლ" / "июль" */
export function formatMonthShort(abbr: string, locale: Locale): string {
  const i = EN_MONTHS_SHORT.indexOf(abbr);
  if (i < 0 || locale === "en") return abbr;
  if (locale === "ka") return KA_MONTHS_SHORT[i];
  return new Intl.DateTimeFormat("ru-RU", { month: "short" }).format(new Date(2026, i, 1)).replace(".", "");
}

/** Table dates: "Dec 16, 2026" / "16 დეკ 2026" / "16 дек. 2026 г." */
export function formatShortDate(date: Date, locale: Locale): string {
  if (locale === "ka") return `${date.getDate()} ${KA_MONTHS_SHORT[date.getMonth()]} ${date.getFullYear()}`;
  return date.toLocaleDateString(locale === "ru" ? "ru-RU" : "en-US", { year: "numeric", month: "short", day: "numeric" });
}
