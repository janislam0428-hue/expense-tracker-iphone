import { NextRequest, NextResponse } from "next/server";
import { createHash, timingSafeEqual } from "node:crypto";
import { db } from "@/lib/db";
import { ensureDatabaseInitialized } from "@/lib/db-init";
import { ingestNotificationRecord } from "@/lib/parsers/ingest";
import { parseMultipleNotifications } from "@/lib/parsers/notification";
import { normalizeMerchant } from "@/lib/text";
import {
  MAX_BATCH_RECORDS,
  MAX_BODY_BYTES,
  MAX_TEXT_CHARS,
  cleanText,
  parseAmountMinor,
  parseCurrency,
  sha256Hex,
} from "@/lib/validate";

const IS_PROD = process.env.NODE_ENV === "production";

function sha256(str: string): Buffer {
  return createHash("sha256").update(str).digest();
}

function fail(error: string, status: number, extra: Record<string, unknown> = {}) {
  return NextResponse.json({ ok: false, error, ...extra }, { status });
}

/**
 * Validates the bearer token against Settings.apiTokenHash.
 * Local development may also use APP_PASSWORD or the default token.
 * Production never accepts those fallbacks.
 */
async function verifyApiToken(token: string): Promise<boolean> {
  await ensureDatabaseInitialized();
  const settings = await db.settings.findUnique({ where: { id: 1 }, select: { apiTokenHash: true } });

  const candidateHash = sha256(token.trim());

  if (settings?.apiTokenHash) {
    const expected = Buffer.from(settings.apiTokenHash, "hex");
    return expected.length === candidateHash.length && timingSafeEqual(expected, candidateHash);
  }

  if (IS_PROD) return false;

  const appPw = (process.env.APP_PASSWORD || "tally").trim().replace(/^["']+|["']+$/g, "");
  const defaultToken = "tally_secret_token";
  return token === appPw || token === defaultToken;
}

/** Returns the earlier committed batch with the same payload, if any. Stops the same file being imported twice. */
async function findDuplicateBatch(hash: string) {
  return db.importBatch.findFirst({
    where: { rawPayloadHash: hash, status: "committed" },
    select: { id: true, createdAt: true },
  });
}

function duplicateBatchResponse(existing: { createdAt: Date }) {
  return fail(
    `This exact file or batch was already imported on ${existing.createdAt.toISOString().slice(0, 10)}. Nothing was added.`,
    409,
    { isDuplicateBatch: true },
  );
}

export async function GET() {
  await ensureDatabaseInitialized();
  return NextResponse.json({
    ok: true,
    status: "Tally Ingest API ready",
    timestamp: new Date().toISOString(),
    guide: "POST notification text or JSON with Authorization: Bearer <token>",
  });
}

export async function POST(req: NextRequest) {
  try {
    // 1. Size limit first, so oversized bodies never reach the parser or the database.
    const declared = Number(req.headers.get("content-length") ?? 0);
    if (declared > MAX_BODY_BYTES) return fail("Request is too large", 413);

    const contentType = req.headers.get("content-type") || "";
    const raw = await req.text();
    if (Buffer.byteLength(raw) > MAX_BODY_BYTES) return fail("Request is too large", 413);

    let rawText = "";
    let payloadJson: Record<string, unknown> | null = null;
    if (contentType.includes("application/json")) {
      try {
        const parsed = JSON.parse(raw);
        if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
          return fail("JSON payload must be an object", 400);
        }
        payloadJson = parsed as Record<string, unknown>;
      } catch {
        return fail("Invalid JSON payload", 400);
      }
    } else {
      rawText = raw;
    }

    // 2. Token from header, query, or JSON body. No token means no database work at all.
    const authHeader = req.headers.get("authorization") || "";
    let token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : null;
    if (!token) token = req.nextUrl.searchParams.get("token");
    if (!token && typeof payloadJson?.token === "string") token = payloadJson.token;
    if (!token) return unauthorized();

    if (!(await verifyApiToken(token))) return unauthorized();

    // 3. Structured JSON from Shortcuts (single transaction).
    if (payloadJson) {
      const rawAmount = payloadJson.Amount ?? payloadJson.amount ?? payloadJson.value;
      if (rawAmount !== undefined && String(rawAmount).trim() !== "") {
        const amount = parseAmountMinor(rawAmount);
        if (!amount.ok) return fail(amount.error, 422);

        const currency = parseCurrency(payloadJson.Currency ?? payloadJson.currency);
        if (!currency.ok) return fail(currency.error, 422);

        // The card must be named. We never assume Octopus.
        const card = cleanText(payloadJson.Card ?? payloadJson.card ?? payloadJson.source ?? payloadJson.pass, 60, "Card");
        if (!card.ok) return fail("Card is required. Send Octopus, PayMe, or the credit card name.", 422);

        const isOctopus = /octopus|八達通/i.test(card.value);
        const isPayme = /payme/i.test(card.value);
        const sourceKind = isOctopus ? "octopus" : isPayme ? "payme" : "credit_card";

        const rawMerchant = payloadJson.Merchant ?? payloadJson.merchant ?? payloadJson.payee ?? payloadJson.name;
        let merchant = `${card.value} Purchase`;
        if (rawMerchant !== undefined && String(rawMerchant).trim() !== "") {
          const m = cleanText(rawMerchant, 120, "Merchant");
          if (!m.ok) return fail(m.error, 422);
          merchant = m.value;
        }

        const result = await ingestNotificationRecord(db, {
          parsed: {
            amountMinor: amount.value,
            currency: currency.value,
            merchant,
            merchantNormalized: normalizeMerchant(merchant),
            type: "expense",
            sourceName: card.value,
            sourceKind,
            datePrecision: "minute",
            isPersonToPerson: false,
            confidence: 1.0,
            rawText: JSON.stringify(payloadJson).slice(0, MAX_TEXT_CHARS),
          },
          channel: "shortcut",
        });

        return NextResponse.json(result);
      }

      if (typeof payloadJson.text === "string") rawText = payloadJson.text;
      else if (typeof payloadJson.notification === "string") rawText = payloadJson.notification;
      else if (typeof payloadJson.body === "string") rawText = payloadJson.body;
      else if (Array.isArray(payloadJson.records)) return handleRecords(payloadJson.records);
    }

    // 4. Raw text (single or multi-line / screenshot list).
    if (!rawText.trim()) {
      return fail("Missing text. Provide 'text' in JSON or raw notification text in request body.", 400, {
        receivedKeys: payloadJson ? Object.keys(payloadJson) : [],
      });
    }
    if (rawText.length > MAX_TEXT_CHARS) return fail(`Text is longer than ${MAX_TEXT_CHARS} characters`, 422);

    const multi = parseMultipleNotifications(rawText);
    if (multi.length > 1) {
      const hash = sha256Hex(rawText);
      const dup = await findDuplicateBatch(hash);
      if (dup) return duplicateBatchResponse(dup);

      const batch = await db.importBatch.create({
        data: {
          channel: "shortcut",
          sourceHint: "Screenshot",
          capturedAt: new Date(),
          rawPayloadHash: hash,
          status: "preview",
        },
      });
      const results = [];
      for (const parsed of multi) {
        results.push(await ingestNotificationRecord(db, { parsed, channel: "shortcut", batchId: batch.id }));
      }
      const added = results.filter((r) => r.ok && !r.isDuplicate).length;
      const skipped = results.filter((r) => r.isDuplicate).length;
      const review = results.filter((r) => r.purposeStatus === "needs_review").length;
      await db.importBatch.update({
        where: { id: batch.id },
        data: { added, skippedDuplicates: skipped, needsReview: review, status: "committed" },
      });
      return NextResponse.json({
        ok: true,
        message: `Imported ${added} transaction(s) from screenshot${skipped ? ` (${skipped} duplicate skipped)` : ""}.`,
        results,
      });
    }

    const result = await ingestNotificationRecord(db, {
      parsed: multi[0],
      text: rawText,
      channel: "shortcut",
    });

    if (!result.ok) {
      return fail(result.message, 422, { receivedText: rawText.slice(0, 300) });
    }
    return NextResponse.json(result);
  } catch (err: unknown) {
    console.error("Ingest error:", err);
    const message = IS_PROD ? "Internal error. Check the server logs." : err instanceof Error ? err.message : "Internal Server Error";
    return fail(message, 500);
  }
}

function unauthorized() {
  return fail(
    IS_PROD
      ? "Unauthorized. Create a webhook token in Settings and send it as a Bearer token."
      : "Unauthorized. Provide a valid Bearer token in the Authorization header or ?token= query parameter.",
    401,
  );
}

async function handleRecords(records: unknown[]) {
  if (records.length > MAX_BATCH_RECORDS) {
    return fail(`Batch has more than ${MAX_BATCH_RECORDS} records. Split it into smaller batches.`, 422);
  }
  const hash = sha256Hex(JSON.stringify(records));
  const dup = await findDuplicateBatch(hash);
  if (dup) return duplicateBatchResponse(dup);

  const batch = await db.importBatch.create({
    data: {
      channel: "shortcut",
      sourceHint: "Batch",
      capturedAt: new Date(),
      rawPayloadHash: hash,
      status: "preview",
    },
  });
  const results = [];
  for (const item of records) {
    const itemText = typeof item === "string" ? item : (item as { text?: unknown })?.text;
    if (typeof itemText !== "string" || !itemText.trim()) continue;
    if (itemText.length > MAX_TEXT_CHARS) continue;
    results.push(await ingestNotificationRecord(db, { text: itemText, channel: "shortcut", batchId: batch.id }));
  }
  const addedCount = results.filter((r) => r.ok && !r.isDuplicate).length;
  const skippedCount = results.filter((r) => r.isDuplicate).length;
  const reviewCount = results.filter((r) => r.purposeStatus === "needs_review").length;
  await db.importBatch.update({
    where: { id: batch.id },
    data: { added: addedCount, skippedDuplicates: skippedCount, needsReview: reviewCount, status: "committed" },
  });
  return NextResponse.json({
    ok: true,
    message: `Processed ${results.length} records. Added ${addedCount}.`,
    results,
  });
}
