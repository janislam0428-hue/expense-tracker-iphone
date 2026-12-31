"use server";

import { revalidatePath } from "next/cache";
import { requireAuth } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { CARDS } from "@/lib/cards";

/** Saves my own payment due day and annual fee for a card. No card numbers are ever stored. */
export async function saveCardNotes(key: string, dueDay: number | null, fee: string): Promise<{ ok?: string; error?: string }> {
  await requireAuth();
  if (!CARDS.some((c) => c.key === key)) return { error: "Unknown card" };
  if (dueDay !== null && !(Number.isInteger(dueDay) && dueDay >= 1 && dueDay <= 31)) return { error: "Day must be 1 to 31" };
  const note = fee.trim().slice(0, 60);
  if (/\d{8,}/.test(note.replace(/[\s-]/g, ""))) return { error: "Please do not enter card numbers" };

  const params = JSON.stringify({ dueDay, fee: note });
  const existing = await db.alertRule.findFirst({ where: { scope: "card_profile", strategy: key }, select: { id: true } });
  if (existing) await db.alertRule.update({ where: { id: existing.id }, data: { params } });
  else await db.alertRule.create({ data: { scope: "card_profile", strategy: key, enabled: false, params } });
  revalidatePath("/room/vault");
  return { ok: "Saved" };
}
