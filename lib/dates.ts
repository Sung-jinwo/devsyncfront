import "server-only";
import { io } from "next/cache";

export async function todayISO(): Promise<string> {
  await io();
  return toISO(new Date());
}

export function toISO(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function shiftISODate(value: string, days: number): string {
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  date.setUTCDate(date.getUTCDate() + days);
  return toISO(date);
}

export function startOfWeekISO(value: string): string {
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  const weekday = date.getUTCDay();
  const offset = weekday === 0 ? -6 : 1 - weekday;
  date.setUTCDate(date.getUTCDate() + offset);
  return toISO(date);
}
