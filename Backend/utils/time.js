export const TZ = process.env.APP_TIMEZONE || 'Asia/Karachi';
const DAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
const PARTS_FORMAT = {
  year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', second: '2-digit',
  hourCycle: 'h23',
};

function partsInZone(date, timeZone = TZ) {
  const parts = new Intl.DateTimeFormat('en-US', { ...PARTS_FORMAT, timeZone }).formatToParts(date);
  const get = (type) => parts.find((part) => part.type === type)?.value;
  return {
    year: Number(get('year')), month: Number(get('month')), day: Number(get('day')),
    hour: Number(get('hour')), minute: Number(get('minute')), second: Number(get('second')),
  };
}

/** Weekday name + "HH:MM" of a Date as seen in the app timezone. */
export function localParts(date) {
  const p = partsInZone(date);
  const weekday = DAYS[new Date(Date.UTC(p.year, p.month - 1, p.day)).getUTCDay()];
  return { day: weekday, time: `${String(p.hour).padStart(2, '0')}:${String(p.minute).padStart(2, '0')}` };
}

export const toMinutes = (hhmm) => { const [h, m] = hhmm.split(':').map(Number); return h * 60 + m; };

function offsetMsAt(date, timeZone = TZ) {
  const p = partsInZone(date, timeZone);
  const asUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
  return asUtc - date.getTime();
}

/** Convert an app-local date/time to its UTC instant, accounting for DST transitions. */
export function zonedDateTime(dateStr, hhmm, timeZone = TZ) {
  const [year, month, day] = dateStr.split('-').map(Number);
  const [hour, minute] = hhmm.split(':').map(Number);
  const desired = Date.UTC(year, month - 1, day, hour, minute);
  const firstPass = new Date(desired - offsetMsAt(new Date(desired), timeZone));
  return new Date(desired - offsetMsAt(firstPass, timeZone));
}

/** Return the configured weekday for a calendar date independent of UTC boundaries. */
export function weekdayOf(dateStr) {
  const [year, month, day] = dateStr.split('-').map(Number);
  return DAYS[new Date(Date.UTC(year, month - 1, day, 12)).getUTCDay()];
}
