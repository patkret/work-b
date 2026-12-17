import { describe, expect, it } from "vitest";
import type { Booking } from "@rezerwo/api-client";
import { formatNearestBooking } from "@rezerwo/date-utils";
import { nearestBookingByRoom } from "../components/nearestBooking";

const now = new Date("2026-12-17T08:00:00Z");
function booking(id: string, roomId: string, startsAt: string, endsAt: string, status: Booking["status"] = "confirmed"): Booking {
  return { id, roomId, roomName: roomId, office: "Warszawa", startsAt, endsAt, title: id, attendees: 2, status };
}

describe("nearestBookingByRoom", () => {
  it("picks the earliest confirmed booking per room regardless of input order", () => {
    const result = nearestBookingByRoom([
      booking("later", "wisla", "2026-12-19T09:00:00Z", "2026-12-19T10:00:00Z"),
      booking("earliest", "wisla", "2026-12-18T09:00:00Z", "2026-12-18T10:00:00Z"),
      booking("other-room", "odra", "2026-12-17T09:00:00Z", "2026-12-17T10:00:00Z"),
    ], now);
    expect(result.get("wisla")?.id).toBe("earliest");
    expect(result.get("odra")?.id).toBe("other-room");
  });

  it("compares start times as instants, not text", () => {
    const result = nearestBookingByRoom([
      booking("utc-text-earlier", "wisla", "2026-12-18T09:00:00Z", "2026-12-18T10:00:00Z"),
      booking("offset-actually-earlier", "wisla", "2026-12-18T09:30:00+01:00", "2026-12-18T10:30:00+01:00"),
    ], now);
    expect(result.get("wisla")?.id).toBe("offset-actually-earlier");
  });

  it("keeps an ongoing meeting as the nearest one", () => {
    const result = nearestBookingByRoom([
      booking("later", "pilica", "2026-12-17T09:00:00Z", "2026-12-17T10:00:00Z"),
      booking("ongoing", "pilica", "2026-12-17T07:30:00Z", "2026-12-17T08:30:00Z"),
    ], now);
    expect(result.get("pilica")?.id).toBe("ongoing");
  });

  it("skips bookings that already ended, including one ending exactly now", () => {
    const result = nearestBookingByRoom([
      booking("past", "narew", "2026-12-16T09:00:00Z", "2026-12-16T10:00:00Z"),
      booking("ends-now", "narew", "2026-12-17T07:00:00Z", "2026-12-17T08:00:00Z"),
    ], now);
    expect(result.has("narew")).toBe(false);
  });

  it("ignores cancelled bookings", () => {
    const result = nearestBookingByRoom([
      booking("cancelled", "odra", "2026-12-17T09:00:00Z", "2026-12-17T10:00:00Z", "cancelled"),
      booking("confirmed", "odra", "2026-12-18T11:00:00Z", "2026-12-18T12:00:00Z"),
      booking("only-cancelled", "warta", "2026-12-18T11:00:00Z", "2026-12-18T12:00:00Z", "cancelled"),
    ], now);
    expect(result.get("odra")?.id).toBe("confirmed");
    expect(result.has("warta")).toBe(false);
  });
});

describe("formatNearestBooking", () => {
  it("shows day and hours in the office time zone", () => {
    expect(formatNearestBooking("2026-12-18T09:00:00Z", "2026-12-18T10:00:00Z", "Europe/Warsaw")).toBe("18 gru, 10:00–11:00");
    expect(formatNearestBooking("2026-12-18T10:00:00Z", "2026-12-18T11:00:00Z", "Europe/Lisbon")).toBe("18 gru, 10:00–11:00");
  });

  it("counts the day in the office time zone across midnight", () => {
    expect(formatNearestBooking("2026-12-18T23:30:00Z", "2026-12-19T00:30:00Z", "Europe/Warsaw")).toBe("19 gru, 00:30–01:30");
    expect(formatNearestBooking("2026-12-18T23:30:00Z", "2026-12-19T00:30:00Z", "Europe/Lisbon")).toBe("18 gru, 23:30–00:30");
  });
});
