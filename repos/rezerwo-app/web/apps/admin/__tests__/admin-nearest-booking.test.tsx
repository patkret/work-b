import React from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Booking, Room } from "@rezerwo/api-client";

const rooms: Room[] = [
  { id: "1", name: "Wisła", office: "Warszawa", capacity: 12, equipment: ["projektor"], hourlyRateMinor: 12000, weeklyBookingCount: 0 },
  { id: "2", name: "Odra", office: "Warszawa", capacity: 8, equipment: null, hourlyRateMinor: 8000, weeklyBookingCount: 0 },
  { id: "5", name: "Pilica", office: "Warszawa", capacity: 2, equipment: null, hourlyRateMinor: 2000, weeklyBookingCount: 0 },
  { id: "7", name: "Tejo", office: "Lizbona", capacity: 10, equipment: null, hourlyRateMinor: 10000, weeklyBookingCount: 0 },
  { id: "8", name: "Douro", office: "Lizbona", capacity: 6, equipment: null, hourlyRateMinor: 6000, weeklyBookingCount: 0 },
];
function booking(id: string, roomId: string, office: string, startsAt: string, endsAt: string, status: Booking["status"] = "confirmed"): Booking {
  return { id, roomId, roomName: roomId, office, startsAt, endsAt, title: id, attendees: 2, status };
}
const bookings: Booking[] = [
  booking("wisla-later", "1", "Warszawa", "2026-12-19T11:00:00Z", "2026-12-19T12:00:00Z"),
  booking("wisla-tomorrow", "1", "Warszawa", "2026-12-18T09:00:00Z", "2026-12-18T10:00:00Z"),
  booking("odra-cancelled", "2", "Warszawa", "2026-12-18T08:00:00Z", "2026-12-18T09:00:00Z", "cancelled"),
  booking("odra-tomorrow", "2", "Warszawa", "2026-12-18T11:00:00Z", "2026-12-18T12:00:00Z"),
  booking("pilica-past", "5", "Warszawa", "2026-12-16T09:00:00Z", "2026-12-16T10:00:00Z"),
  booking("tejo-tomorrow", "7", "Lizbona", "2026-12-18T10:00:00Z", "2026-12-18T11:00:00Z"),
];

vi.mock("@rezerwo/api-client", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@rezerwo/api-client")>()),
  getRooms: vi.fn(async () => rooms),
  getBookings: vi.fn(async () => bookings),
}));

import AdminPage from "../components/AdminPage";

function roomsTable() {
  const card = screen.getByRole("heading", { name: "Sale biura" }).closest("section") as HTMLElement;
  return within(card).getByRole("table");
}
function nearestCell(roomName: string) {
  const row = within(roomsTable()).getByRole("row", { name: new RegExp(roomName) });
  const cells = within(row).getAllByRole("cell");
  return cells[cells.length - 1];
}

describe("admin page nearest booking column", () => {
  beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-12-17T08:00:00Z")); });
  afterEach(() => { vi.useRealTimers(); });

  it("adds the column last and keeps the other columns", async () => {
    render(<AdminPage />);
    await screen.findByText("Wisła");
    expect(within(roomsTable()).getAllByRole("columnheader").map((header) => header.textContent)).toEqual(["Sala", "Pojemność", "Stawka", "Wyposażenie", "Najbliższa rezerwacja"]);
  });

  it("shows the nearest confirmed booking in office time, or brak", async () => {
    render(<AdminPage />);
    await screen.findByText("Wisła");
    expect(nearestCell("Wisła")).toHaveTextContent("18 gru, 10:00–11:00");
    expect(nearestCell("Odra")).toHaveTextContent("18 gru, 12:00–13:00");
    expect(nearestCell("Pilica")).toHaveTextContent("brak");
  });

  it("recalculates for the other office with the same moment", async () => {
    render(<AdminPage />);
    await screen.findByText("Wisła");
    vi.setSystemTime(new Date("2026-12-20T00:00:00Z"));
    fireEvent.click(screen.getByRole("button", { name: "Lizbona" }));
    expect(nearestCell("Tejo")).toHaveTextContent("18 gru, 10:00–11:00");
    expect(nearestCell("Douro")).toHaveTextContent("brak");
  });
});
