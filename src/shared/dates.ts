// The school works in Indian time, whatever the visitor's computer is set to.
const ZONE = 'Asia/Kolkata';

/** YYYY-MM-DD in Indian time. */
export const schoolDay = (value: string | Date = new Date()) => new Date(value).toLocaleDateString('en-CA', { timeZone: ZONE });
export const today = () => schoolDay();

/** Date columns arrive as YYYY-MM-DD or as a full timestamp. Both become YYYY-MM-DD. */
export const dayKey = (value?: string | null) => (!value ? '' : value.length > 10 ? schoolDay(value) : value);

const plain = (value: string, options: Intl.DateTimeFormatOptions) =>
  new Date(`${dayKey(value)}T00:00:00Z`).toLocaleDateString('en-IN', { timeZone: 'UTC', ...options });

export const showDate = (value?: string | null) => (value ? plain(value, { day: '2-digit', month: 'short', year: 'numeric' }) : '—');
export const weekday = (value: string) => plain(value, { weekday: 'long' });
export const shortDay = (value: string) => plain(value, { weekday: 'short' });
export const showMonth = (value: string) => plain(value, { month: 'short', year: '2-digit' });
export const showTime = (value?: string | Date | null) =>
  (value ? new Date(value).toLocaleTimeString('en-IN', { timeZone: ZONE, hour: '2-digit', minute: '2-digit', hour12: true }).toUpperCase() : '—');
export const showSeconds = (value: string) => new Date(value).toLocaleTimeString('en-IN', { timeZone: ZONE, hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true }).toUpperCase();
export const showDateTime = (value?: string | null) => (value ? `${showDate(schoolDay(value))}, ${showTime(value)}` : '—');

export const addDays = (day: string, count: number) => new Date(Date.parse(day) + count * 86_400_000).toISOString().slice(0, 10);
export const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
/** The school day to show first. Sunday shows Monday, as the backend does. */
export const currentDay = () => { const day = shortDay(today()); return DAYS.includes(day) ? day : 'Mon'; };
