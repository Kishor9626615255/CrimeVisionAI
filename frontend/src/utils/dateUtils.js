/**
 * CrimeVision AI - Date & Timestamp Utilities
 * Standardizes UTC database timestamp parsing and IST (UTC+5:30) presentation
 * across SOC dashboards, case management, and alerts feeds.
 */

/**
 * Safely parses any date string / number / object into a valid JavaScript Date.
 * If an ISO string without timezone indicator (Z or +HH:MM) is received from SQLite/backend,
 * it safely treats it as UTC.
 */
export function parseUtcDate(val) {
  if (!val) return null;
  if (val instanceof Date) return val;
  if (typeof val === 'number') return new Date(val);

  if (typeof val === 'string') {
    let str = val.trim();
    // Normalize space separator to ISO 'T'
    if (str.includes(' ') && !str.includes('T')) {
      str = str.replace(' ', 'T');
    }
    // If no timezone offset (Z, +XX, -XX after T), append 'Z' to treat as UTC
    if (!str.endsWith('Z') && !/[+-]\d{2}(:?\d{2})?$/.test(str)) {
      str = `${str}Z`;
    }
    const parsed = new Date(str);
    if (!isNaN(parsed.getTime())) return parsed;
  }

  const fallback = new Date(val);
  return isNaN(fallback.getTime()) ? null : fallback;
}

/**
 * Formats a timestamp into standard IST Date & Time string.
 * Example output: "28 Aug 2026, 11:15 AM" or "28 Aug, 11:15 AM"
 */
export function formatISTDateTime(val, options = {}) {
  const date = parseUtcDate(val);
  if (!date) return 'N/A';

  const defaultOptions = {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  };

  return date.toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    ...defaultOptions,
    ...options,
  });
}

/**
 * Formats a timestamp into IST Time-only string.
 * Example output: "11:15:20 IST" or "11:15 AM"
 */
export function formatISTTime(val, options = {}) {
  const date = parseUtcDate(val);
  if (!date) return 'N/A';

  const defaultOptions = {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  };

  return `${date.toLocaleTimeString('en-IN', {
    timeZone: 'Asia/Kolkata',
    ...defaultOptions,
    ...options,
  })} IST`;
}

/**
 * Computes human-friendly relative time elapsed from now in IST.
 * Example: "Just now", "2 min ago", "3 hr ago", "2 days ago"
 */
export function getTimeElapsed(val) {
  const date = parseUtcDate(val);
  if (!date) return 'Recent';

  const now = Date.now();
  const diffMs = now - date.getTime();

  // If timestamp is slightly ahead due to minor clock sync, treat as Just now
  if (diffMs < 60000) {
    return 'Just now';
  }

  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 60) {
    return `${diffMins} min ago`;
  }

  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) {
    return `${diffHours} hr ago`;
  }

  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays} ${diffDays === 1 ? 'day' : 'days'} ago`;
}

/**
 * Generates local datetime-local input string (YYYY-MM-DDTHH:mm:ss) in IST.
 */
export function getISTInputString(date = new Date()) {
  // Convert current date to IST components
  const istFormatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });

  const parts = istFormatter.formatToParts(date);
  const getPart = (type) => parts.find((p) => p.type === type)?.value || '00';

  const y = getPart('year');
  const m = getPart('month');
  const d = getPart('day');
  const h = getPart('hour');
  const min = getPart('minute');
  const s = getPart('second');

  return `${y}-${m}-${d}T${h}:${min}:${s}`;
}
