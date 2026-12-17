import type { Booking } from "@rezerwo/api-client";

/**
 * Nearest booking per room: a confirmed booking that has not ended yet
 * (an ongoing meeting still counts), with the earliest start.
 */
export function nearestBookingByRoom(bookings: Booking[], now: Date): Map<string, Booking> {
  const nowMs = now.getTime();
  const nearest = new Map<string, Booking>();
  for (const booking of bookings) {
    if (booking.status !== "confirmed" || Date.parse(booking.endsAt) <= nowMs) continue;
    const current = nearest.get(booking.roomId);
    if (!current || Date.parse(booking.startsAt) < Date.parse(current.startsAt)) nearest.set(booking.roomId, booking);
  }
  return nearest;
}
