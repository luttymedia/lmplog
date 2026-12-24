export const PRE_ALERT_LEAD_MS = 30_000;
export const PRESET_ALERT_MINUTES = [5, 10, 15, 20, 30, 45, 60];

const STORAGE_PREFIX = 'lmplog_time_alerts_';

export function normalizeTimeAlerts(minutes: number[]): number[] {
  const unique = new Set(
    minutes
      .map(n => Math.round(n))
      .filter(n => Number.isFinite(n) && n > 0 && n <= 999)
  );
  return Array.from(unique).sort((a, b) => a - b);
}

export function getSessionTimeAlerts(sessionId?: string): number[] {
  if (!sessionId) return [];
  try {
    const raw = localStorage.getItem(`${STORAGE_PREFIX}${sessionId}`);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return normalizeTimeAlerts(parsed);
  } catch {
    return [];
  }
}

export function saveSessionTimeAlerts(sessionId: string, minutes: number[]): number[] {
  const normalized = normalizeTimeAlerts(minutes);
  try {
    if (normalized.length === 0) {
      localStorage.removeItem(`${STORAGE_PREFIX}${sessionId}`);
    } else {
      localStorage.setItem(`${STORAGE_PREFIX}${sessionId}`, JSON.stringify(normalized));
    }
  } catch {
    // Ignore storage quota errors
  }
  return normalized;
}

export function formatAlertPillLabel(minutes: number): string {
  return `${minutes} MIN`;
}

export function formatAlertSignText(minutes: number): string {
  return minutes === 1 ? '1 MINUTE' : `${minutes} MINUTES`;
}
