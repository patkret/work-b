export function todayIso(): string { return new Date().toISOString().slice(0, 10); }
export function formatDate(date: string): string { return new Intl.DateTimeFormat("pl-PL", { dateStyle: "long" }).format(new Date(`${date}T12:00:00`)); }

/** Without `timeZone` the time is shown in the browser's zone. */
export function formatBookingTime(value: string, timeZone?: string): string {
  return new Intl.DateTimeFormat("pl-PL", { hour: "2-digit", minute: "2-digit", timeZone }).format(new Date(value));
}

export function formatBookingRange(startsAt: string, endsAt: string, timeZone?: string): string {
  return `${formatBookingTime(startsAt, timeZone)}–${formatBookingTime(endsAt, timeZone)}`;
}

/** Day and hours of a booking in the office time zone, e.g. "18 gru, 10:00–11:00". */
export function formatNearestBooking(startsAt: string, endsAt: string, timeZone: string): string {
  const day = new Intl.DateTimeFormat("pl-PL", { day: "numeric", month: "short", timeZone }).format(new Date(startsAt));
  return `${day}, ${formatBookingRange(startsAt, endsAt, timeZone)}`;
}

export function toOfficeDate(value: string | Date, officeTimeZone: string): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: officeTimeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(value));
}
