import assert from "node:assert/strict";
import test from "node:test";
import { createCboStorage } from "./cboStorage.js";

const env = {
  CBO_BASE_URL:
    "https://cbo.example/sap/opu/odata/sap/YY1_SAP_INEBURA_API_CDS/",
  CBO_ENTITY_SET: "YY1_SAP_INEBURA_API",
  CBO_USERNAME: "BTP_INTEGRATION",
  CBO_PASSWORD: "M85X#ol7iSjJ=Gsxk~@VNfpG%chX-w&823G{-G>h" ,
  CBO_RETENTION_DAYS: "30",
};

function createHttpClient({ pages = [], existing = null } = {}) {
  const calls = [];
  let pageIndex = 0;
  const client = {
    get: async (url, config = {}) => {
      calls.push({ method: "GET", url, config });
      if (config.headers?.["X-CSRF-Token"] === "Fetch") {
        return {
          data: {},
          headers: {
            "x-csrf-token": "test-csrf-token",
            "set-cookie": ["SAP_SESSIONID=test; Path=/; HttpOnly"],
          },
        };
      }

      if (new URL(url).pathname.endsWith("/YY1_SAP_INEBURA_API")) {
        const page = pages[pageIndex] || {
          d: { results: existing ? [existing] : [] },
        };
        pageIndex += 1;
        return { data: page, headers: {} };
      }

      throw new Error(`Unexpected mock GET URL: ${url}`);
    },
    post: async (url, body, config = {}) => {
      calls.push({ method: "POST", url, body, config });
      return { data: { d: { SAP_UUID: "mock-uuid" } }, headers: {} };
    },
  };
  return { client, calls };
}

function createStorage(options) {
  return createCboStorage({
    env,
    httpClient: options.client,
  });
}

test("upsert uses the OData V2 function import with fetched CSRF token and cookies", async () => {
  const { client, calls } = createHttpClient();
  const storage = createStorage({ client });
  const failedAt = "2026-11-28T00:00:00.000Z";

  await storage.upsertTrackingRecord({
    InvoiceKey: "1000|DOC|O'Brien",
    ProcessingStatus: "FAILED",
    FailedAt: failedAt,
    RetryCount: 0,
    RetryBlocked: false,
  });

  const post = calls.find((call) => call.method === "POST");
  assert.ok(post);
  assert.equal(
    new URL(post.url).pathname.endsWith(
      "/YY1_SAP_INEBURA_APISap_upsert"
    ),
    true
  );
  assert.equal(post.body, null);
  assert.equal(post.config.headers["X-CSRF-Token"], "test-csrf-token");
  assert.equal(post.config.headers.Cookie, "SAP_SESSIONID=test");
  assert.equal(post.config.auth.username, env.CBO_USERNAME);
  assert.equal(
    new URL(post.url).searchParams.get("InvoiceKey"),
    "'1000|DOC|O''Brien'"
  );
  assert.equal(
    new URL(post.url).searchParams.get("FailedAt"),
    "datetimeoffset'2026-11-28T00:00:00.000Z'"
  );
});

test("queued and processing records are rejected by CBO storage", async () => {
  const { client, calls } = createHttpClient();
  const storage = createStorage({ client });

  await assert.rejects(
    storage.upsertTrackingRecord({
      InvoiceKey: "1000|DOC|QUEUED",
      ProcessingStatus: "QUEUED",
      QueuedAt: "2026-11-28T00:00:00.000Z",
    }),
    /allows only final statuses/
  );
  assert.equal(calls.filter((call) => call.method === "POST").length, 0);
});

test("upsert does not create a duplicate InvoiceKey", async () => {
  const { client, calls } = createHttpClient({
    existing: {
      InvoiceKey: "1000|DOC|123",
      FailedAt: "/Date(1795824000000)/",
      ProcessingStatus: "FAILED",
    },
  });
  const storage = createStorage({ client });

  const result = await storage.upsertTrackingRecord({
    InvoiceKey: "1000|DOC|123",
    ProcessingStatus: "FAILED",
    FailedAt: "2026-11-28T00:00:00.000Z",
  });

  assert.deepEqual(result, { updated: true });
  assert.equal(calls.filter((call) => call.method === "POST").length, 1);
});

test("status helpers update an existing post-cutover CBO record", async () => {
  const { client, calls } = createHttpClient({
    existing: {
      InvoiceKey: "1000|DOC|123",
      QueuedAt: "/Date(1795824000000)/",
      ProcessingStatus: "QUEUED",
    },
  });
  const storage = createStorage({ client });
  const sentAt = "2026-11-29T00:00:00.000Z";

  assert.equal(
    await storage.markSent("1000|DOC|123", { SentAt: sentAt }),
    true
  );
  const post = calls.find((call) => call.method === "POST");
  assert.equal(
    new URL(post.url).searchParams.get("ProcessingStatus"),
    "'SENT'"
  );
  assert.equal(new URL(post.url).searchParams.get("SentAt"), `datetimeoffset'${sentAt}'`);
  await assert.rejects(
    storage.updateStatus("1000|DOC|123", "UNKNOWN"),
    /Unsupported CBO processing status/
  );
});

test("retry information preserves FAILED status and updates the same record", async () => {
  const { client, calls } = createHttpClient({
    existing: {
      InvoiceKey: "1000|DOC|123",
      FailedAt: "/Date(1795824000000)/",
      ProcessingStatus: "FAILED",
      RetryCount: 1,
    },
  });
  const storage = createStorage({ client });

  assert.equal(
    await storage.updateRetryInformation("1000|DOC|123", {
      RetryCount: 2,
      LastError: "Retry in progress",
      LastAttemptAt: "2026-11-29T00:00:00.000Z",
      NextRetryAt: "2026-11-29T00:05:00.000Z",
    }),
    true
  );

  const post = calls.find((call) => call.method === "POST");
  assert.equal(
    new URL(post.url).searchParams.get("ProcessingStatus"),
    "'FAILED'"
  );
  assert.equal(new URL(post.url).searchParams.get("RetryCount"), "2.00M");
});

test("FAILED to SENT updates the existing key", async () => {
  const { client, calls } = createHttpClient({
    existing: {
      InvoiceKey: "1000|DOC|123",
      FailedAt: "/Date(1795824000000)/",
      ProcessingStatus: "FAILED",
    },
  });
  const storage = createStorage({ client });

  assert.equal(
    await storage.markSent("1000|DOC|123", {
      SentAt: "2026-11-29T00:00:00.000Z",
    }),
    true
  );

  const post = calls.find((call) => call.method === "POST");
  assert.equal(
    new URL(post.url).searchParams.get("ProcessingStatus"),
    "'SENT'"
  );
  assert.equal(calls.filter((call) => call.method === "POST").length, 1);
});

test("FAILED to DUPLICATE updates the existing key", async () => {
  const { client, calls } = createHttpClient({
    existing: {
      InvoiceKey: "1000|DOC|123",
      FailedAt: "/Date(1795824000000)/",
      ProcessingStatus: "FAILED",
    },
  });
  const storage = createStorage({ client });

  assert.equal(
    await storage.markDuplicate("1000|DOC|123", {
      DuplicateAt: "2026-11-29T00:00:00.000Z",
    }),
    true
  );

  const post = calls.find((call) => call.method === "POST");
  assert.equal(
    new URL(post.url).searchParams.get("ProcessingStatus"),
    "'DUPLICATE'"
  );
  assert.equal(calls.filter((call) => call.method === "POST").length, 1);
});

test("concurrent updates serialize and keep one InvoiceKey", async () => {
  const calls = [];
  const records = new Map();
  const client = {
    get: async (url, config = {}) => {
      calls.push({ method: "GET", url, config });
      if (config.headers?.["X-CSRF-Token"] === "Fetch") {
        return {
          data: {},
          headers: {
            "x-csrf-token": "test-csrf-token",
            "set-cookie": ["SAP_SESSIONID=test; Path=/; HttpOnly"],
          },
        };
      }
      const key = new URL(url).searchParams.get("$filter")?.match(/InvoiceKey eq '([^']+)'/)?.[1];
      const record = key ? records.get(key) : null;
      return {
        data: { d: { results: record ? [record] : [] } },
        headers: {},
      };
    },
    post: async (url) => {
      calls.push({ method: "POST", url });
      const postedKey = new URL(url).searchParams.get("InvoiceKey")?.replace(/^'|'$/g, "");
      if (!postedKey) throw new Error("InvoiceKey missing");
      records.set(postedKey, {
        InvoiceKey: postedKey,
        ProcessingStatus: new URL(url).searchParams.get("ProcessingStatus")?.replace(/^'|'$/g, ""),
        FailedAt: new URL(url).searchParams.get("FailedAt"),
        SentAt: new URL(url).searchParams.get("SentAt"),
        QueuedAt: "2026-11-28T00:00:00.000Z",
      });
      return { data: { d: { SAP_UUID: "mock-uuid" } }, headers: {} };
    },
  };
  const storage = createCboStorage({ env, httpClient: client });

  await Promise.all([
    storage.markFailed("1000|DOC|CONCURRENT", {
      FailedAt: "2026-11-28T00:00:00.000Z",
    }),
    storage.markSent("1000|DOC|CONCURRENT", {
      SentAt: "2026-11-29T00:00:00.000Z",
    }),
  ]);

  assert.equal(records.size, 1);
  assert.equal(
    records.get("1000|DOC|CONCURRENT")?.ProcessingStatus,
    "SENT"
  );
  assert.equal(calls.filter((call) => call.method === "POST").length, 2);
});

test("pre-cutover invoices are never created or updated", async () => {
  const beforeCutover = "2026-11-27T18:29:59.999Z";
  const { client, calls } = createHttpClient({
    existing: {
      InvoiceKey: "1000|OLD|123",
      QueuedAt: beforeCutover,
      ProcessingStatus: "FAILED",
    },
  });
  const storage = createStorage({ client });

  await assert.rejects(
    storage.createTrackingRecord({
      InvoiceKey: "1000|NEW|123",
      FailedAt: beforeCutover,
      ProcessingStatus: "FAILED",
    }),
    /predates 28 November 2026/
  );
  assert.equal(await storage.markSent("1000|OLD|123"), false);
  assert.equal(calls.filter((call) => call.method === "POST").length, 0);
});

test("retention returns only old terminal records and protects retry and active records", async () => {
  const now = Date.parse("2027-01-15T00:00:00.000Z");
  const expiredAt = new Date(now - 31 * 24 * 60 * 60 * 1000).toISOString();
  const currentAt = new Date(now - 2 * 24 * 60 * 60 * 1000).toISOString();
  const records = [
    { InvoiceKey: "sent-old", ProcessingStatus: "SENT", SentAt: expiredAt },
    { InvoiceKey: "failed-old", ProcessingStatus: "FAILED", FailedAt: expiredAt },
    {
      InvoiceKey: "duplicate-old",
      ProcessingStatus: "DUPLICATE",
      DuplicateAt: expiredAt,
    },
    { InvoiceKey: "queued-old", ProcessingStatus: "QUEUED", QueuedAt: expiredAt },
    {
      InvoiceKey: "processing-old",
      ProcessingStatus: "PROCESSING",
      ProcessingStartedAt: expiredAt,
    },
    { InvoiceKey: "sent-current", ProcessingStatus: "SENT", SentAt: currentAt },
    {
      InvoiceKey: "failed-blocked",
      ProcessingStatus: "FAILED",
      FailedAt: expiredAt,
      RetryBlocked: true,
    },
    { InvoiceKey: "failed-retry", ProcessingStatus: "FAILED", FailedAt: expiredAt },
  ];
  const { client, calls } = createHttpClient({
    pages: [{ d: { results: records } }],
  });
  const storage = createStorage({ client });

  const candidates = await storage.findExpiredRecords({
    now,
    protectedInvoiceKeys: new Set(["failed-retry"]),
  });

  assert.deepEqual(
    candidates.map((record) => record.InvoiceKey).sort(),
    ["duplicate-old", "failed-old", "sent-old"]
  );
  assert.equal(calls.some((call) => call.method === "DELETE"), false);
  assert.equal(storage.deleteRecord, undefined);
  assert.equal(storage.purgeExpired, undefined);
});

test("readRecords follows same-origin OData V2 next links", async () => {
  const { client, calls } = createHttpClient({
    pages: [
      {
        d: {
          results: [{ InvoiceKey: "page-one" }],
          __next:
            "https://cbo.example/sap/opu/odata/sap/YY1_SAP_INEBURA_API_CDS/YY1_SAP_INEBURA_API?$skiptoken=next",
        },
      },
      { d: { results: [{ InvoiceKey: "page-two" }] } },
    ],
  });
  const storage = createStorage({ client });
  const records = [];

  for await (const record of storage.readRecords({ pageSize: 1 })) {
    records.push(record.InvoiceKey);
  }

  assert.deepEqual(records, ["page-one", "page-two"]);
  assert.equal(calls.filter((call) => call.method === "GET").length, 2);
});
