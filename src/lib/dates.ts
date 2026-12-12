// 日期一律用 "YYYY-MM-DD" 字串當 key；DB 存的是該日 UTC 00:00
export type DayKey = string;

export function todayKey(): DayKey {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Taipei" }).format(new Date());
}

export function addDays(key: DayKey, days: number): DayKey {
  const date = new Date(`${key}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function toDayKey(isoDate: string): DayKey {
  return isoDate.slice(0, 10);
}

export function daysInMonth(key: DayKey) {
  const [year, month] = key.split("-").map(Number);
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

const weekdayFormat = new Intl.DateTimeFormat("zh-TW", { weekday: "short", timeZone: "UTC" });

export function weekdayLabel(key: DayKey) {
  return weekdayFormat.format(new Date(`${key}T00:00:00Z`)).replace("週", "");
}
