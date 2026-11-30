import {
  formatDateTime,
  getLocale,
  tSync,
  type AppLocale,
} from "@/client/i18n";
import { parseDbTimestamp } from "@/client/lib/db-timestamp";
import type {
  RankCheckScheduleTime,
  RankTrackingConfig,
} from "@/types/schemas/rank-tracking";

export const WEEKDAY_KEYS = [
  "rankTracking.schedule.weekdays.sunday",
  "rankTracking.schedule.weekdays.monday",
  "rankTracking.schedule.weekdays.tuesday",
  "rankTracking.schedule.weekdays.wednesday",
  "rankTracking.schedule.weekdays.thursday",
  "rankTracking.schedule.weekdays.friday",
  "rankTracking.schedule.weekdays.saturday",
] as const;

const WEEKDAY_SHORT_KEYS = [
  "rankTracking.schedule.weekdaysShort.sunday",
  "rankTracking.schedule.weekdaysShort.monday",
  "rankTracking.schedule.weekdaysShort.tuesday",
  "rankTracking.schedule.weekdaysShort.wednesday",
  "rankTracking.schedule.weekdaysShort.thursday",
  "rankTracking.schedule.weekdaysShort.friday",
  "rankTracking.schedule.weekdaysShort.saturday",
] as const;

/** A weekday and time as the user picks it, in the browser's timezone. */
export type LocalScheduleTime = {
  weekday: number;
  hour: number;
  minute: number;
};

export function localScheduleTimeFrom(date: Date): LocalScheduleTime {
  return {
    weekday: date.getDay(),
    hour: date.getHours(),
    minute: date.getMinutes(),
  };
}

/** Same default the server picks: a random minute between 04:00 and 10:00 UTC. */
export function randomScheduleDate(): Date {
  const date = new Date();
  date.setUTCHours(
    4 + Math.floor(Math.random() * 6),
    Math.floor(Math.random() * 60),
    0,
    0,
  );
  return date;
}

function nextLocalOccurrence(time: LocalScheduleTime): Date {
  const date = new Date();
  date.setHours(time.hour, time.minute, 0, 0);
  date.setDate(date.getDate() + ((time.weekday - date.getDay() + 7) % 7));
  return date;
}

/** The server converts to UTC, so it needs the timezone the pick was made in. */
export function withBrowserTimeZone(
  time: LocalScheduleTime,
): RankCheckScheduleTime {
  return {
    ...time,
    timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
  };
}

/** City part of the IANA name plus today's offset: "Los Angeles (UTC-7)". */
export function browserTimeZoneLabel(): string {
  const { timeZone } = Intl.DateTimeFormat().resolvedOptions();
  const city = timeZone.slice(timeZone.lastIndexOf("/") + 1);
  const offsetMinutes = -new Date().getTimezoneOffset();
  const hours = Math.floor(Math.abs(offsetMinutes) / 60);
  const minutes = Math.abs(offsetMinutes) % 60;
  const offset = `${offsetMinutes < 0 ? "-" : "+"}${hours}${minutes ? `:${String(minutes).padStart(2, "0")}` : ""}`;
  return `${city.replaceAll("_", " ")} (UTC${offset})`;
}

export function describeSchedule(
  interval: Exclude<RankTrackingConfig["scheduleInterval"], "manual">,
  time: LocalScheduleTime,
  t: typeof tSync = tSync,
  locale: AppLocale = getLocale(),
): string {
  const date = nextLocalOccurrence(time);
  const localTime = formatDateTime(
    date,
    {
      hour: "numeric",
      minute: "2-digit",
    },
    locale,
  );
  const utcTime = date.toLocaleTimeString("en-GB", {
    timeZone: "UTC",
    hour: "2-digit",
    minute: "2-digit",
  });
  const utcWeekday =
    interval === "weekly" && date.getUTCDay() !== date.getDay()
      ? `${t(WEEKDAY_SHORT_KEYS[date.getUTCDay()])} `
      : "";
  if (interval === "daily") {
    return t("rankTracking.schedule.describeDaily", { localTime, utcTime });
  }
  if (interval === "weekly") {
    return t("rankTracking.schedule.describeWeekly", {
      weekday: t(WEEKDAY_KEYS[time.weekday]),
      localTime,
      utcWeekday,
      utcTime,
    });
  }
  return t("rankTracking.schedule.describeMonthly", { localTime, utcTime });
}

export function formatNextCheck(
  nextCheckAt: string,
  locale: AppLocale = getLocale(),
): string {
  return formatDateTime(
    parseDbTimestamp(nextCheckAt),
    {
      weekday: "short",
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    },
    locale,
  );
}
