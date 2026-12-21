import assert from "node:assert/strict";
import test from "node:test";
import {
  pruneInvoiceState,
  pruneManualReconciliationState,
} from "./stateRetention.js";

const now = Date.parse("2026-11-28T00:00:00.000Z");
const expirationTime = now - 24 * 60 * 60 * 1000;
const getTimestamp = (record) =>
  Date.parse(
    record.sentAt ||
      record.failedAt ||
      record.duplicateAt ||
      record.updatedAt ||
      record.queuedAt ||
      record.completedAt ||
      record.startedAt ||
      ""
  );

test("expires terminal invoice data but retains active work and recent records", () => {
  const state = {
    queue: [
      { id: "active", status: "QUEUED", updatedAt: "2026-11-20T00:00:00Z" },
      { id: "expired", status: "SKIPPED", updatedAt: "2026-11-26T23:59:59Z" },
      { id: "recent", status: "FAILED", updatedAt: "2026-11-27T23:30:00Z" },
    ],
    sent: {
      expired: { sentAt: "2026-11-26T23:59:59Z" },
      recent: { sentAt: "2026-11-27T23:30:00Z" },
    },
    failed: {
      expired: { failedAt: "2026-11-26T23:59:59Z" },
    },
    duplicates: {},
    sapReceiptSnapshots: {
      "2026-11-26": { old: {} },
      "2026-11-28": { today: {} },
    },
  };

  const deleted = pruneInvoiceState(state, {
    expirationTime,
    todayKey: "2026-11-28",
    getTimestamp,
  });

  assert.equal(deleted, 4);
  assert.deepEqual(
    state.queue.map((item) => item.id),
    ["active", "recent"]
  );
  assert.deepEqual(Object.keys(state.sent), ["recent"]);
  assert.deepEqual(Object.keys(state.failed), []);
  assert.deepEqual(Object.keys(state.sapReceiptSnapshots), ["2026-11-28"]);
});

test("expires completed manual records while retaining queued work", () => {
  const state = {
    queue: [
      { status: "FAILED", updatedAt: "2026-11-26T23:59:59Z" },
      { status: "QUEUED", updatedAt: "2026-11-20T00:00:00Z" },
    ],
    progress: {
      status: "COMPLETED",
      completedAt: "2026-11-26T23:59:59Z",
    },
  };

  const result = pruneManualReconciliationState(state, {
    expirationTime,
    getTimestamp,
  });

  assert.deepEqual(result, {
    removedQueueRecords: 1,
    progressExpired: true,
  });
  assert.equal(state.queue.length, 1);
  assert.equal(state.queue[0].status, "QUEUED");
  assert.equal(state.progress, null);
});
