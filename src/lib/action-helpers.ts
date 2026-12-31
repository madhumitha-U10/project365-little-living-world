import { z } from "zod";

export const dateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a valid date.");
export const monthSchema = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, "Choose a valid month.");

/** Keeps the technical reason in the server log and gives the person a sentence they can use. */
export function fail(error: unknown, message: string): never {
  console.error(error);
  throw new Error(message);
}

export function assertOwnPath(path: string | null | undefined, userId: string): void {
  if (path && !path.startsWith(`${userId}/`)) throw new Error("This file does not belong to your world.");
}

export const monthStart = (month: string) => `${month}-01`;
export function monthEnd(month: string): string {
  const [year = 2000, index = 1] = month.split("-").map(Number);
  return `${month}-${String(new Date(Date.UTC(year, index, 0)).getUTCDate()).padStart(2, "0")}`;
}
