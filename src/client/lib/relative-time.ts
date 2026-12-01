import { formatRelativeTime as formatLocalizedRelativeTime } from "@/client/i18n/core";

/** "3 hours ago" (or localized equivalent) for an ISO timestamp; "just now" under a minute. */
export function formatRelativeTime(iso: string): string {
  return formatLocalizedRelativeTime(iso);
}
