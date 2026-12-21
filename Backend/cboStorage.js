// import axios from "axios";

// const EXPECTED_ENTITY_SET = "YY1_SAP_INEBURA_API";
// const CBO_TRACKING_START = Date.parse("2026-11-27T18:30:00.000Z");
// const PAGE_SIZE = 500;
// const TRACKING_STATUSES = new Set([
//   "SENT",
//   "FAILED",
//   "DUPLICATE",
// ]);

// const parameterTypes = {
//   AccountingDocument: "string",
//   CompanyCode: "string",
//   FiscalYear: "string",
//   DocumentType: "string",
//   Customer: "string",
//   ProfitCenter: "string",
//   IneburaClient: "string",
//   InvoiceNumber: "string",
//   InvoiceDate: "datetime",
//   InvoiceAmount_V: "decimal3",
//   InvoiceAmount_C: "string",
//   ProcessingStatus: "string",
//   RetryCount: "decimal2",
//   QueuedAt: "datetimeoffset",
//   ProcessAfter: "datetimeoffset",
//   SentAt: "datetimeoffset",
//   LastError: "string",
//   PDFReference: "string",
//   INEBURAResponse: "string",
//   InvoiceKey: "string",
//   SAP_Description: "string",
//   LockToken: "string",
//   LockOwner: "string",
//   FailedAt: "datetimeoffset",
//   LockExpiresAt: "datetimeoffset",
//   DuplicateAt: "datetimeoffset",
//   ProcessingDataJSON: "string",
//   LastAttemptAt: "datetimeoffset",
//   NextRetryAt: "datetimeoffset",
//   ProcessingStartedAt: "datetimeoffset",
//   LastUpdatedAt: "datetimeoffset",
//   INEBURAInvoiceID: "string",
//   ErrorType: "string",
//   RetryBlocked: "boolean",
// };

// const maxLengths = {
//   AccountingDocument: 20,
//   CompanyCode: 20,
//   FiscalYear: 20,
//   DocumentType: 20,
//   Customer: 20,
//   ProfitCenter: 20,
//   IneburaClient: 20,
//   InvoiceNumber: 20,
//   InvoiceAmount_C: 5,
//   ProcessingStatus: 20,
//   LastError: 500,
//   PDFReference: 500,
//   INEBURAResponse: 500,
//   InvoiceKey: 100,
//   SAP_Description: 80,
//   LockToken: 20,
//   LockOwner: 20,
//   ProcessingDataJSON: 500,
//   INEBURAInvoiceID: 20,
//   ErrorType: 20,
// };

// function getHeader(headers, name) {
//   return headers?.[name.toLowerCase()] ?? headers?.[name];
// }

// function parseODataDate(value) {
//   if (typeof value !== "string") {
//     return Number.isFinite(value) ? Number(value) : NaN;
//   }
//   const match = /^\/Date\((-?\d+)(?:[+-]\d+)?\)\/$/.exec(value);
//   return match ? Number(match[1]) : Date.parse(value);
// }

// function escapeStringLiteral(value) {
//   return `'${String(value).replace(/'/g, "''")}'`;
// }

// function toODataLiteral(type, value) {
//   if (value === null) {
//     return "null";
//   }
//   if (value === undefined) {
//     return undefined;
//   }
//   if (type === "string") {
//     return escapeStringLiteral(value);
//   }
//   if (type === "boolean") {
//     if (typeof value !== "boolean") {
//       throw new TypeError("Expected a boolean OData parameter.");
//     }
//     return value ? "true" : "false";
//   }
//   if (type === "decimal2" || type === "decimal3") {
//     const number = Number(value);
//     if (!Number.isFinite(number)) {
//       throw new TypeError("Expected a finite decimal OData parameter.");
//     }
//     const scale = type === "decimal2" ? 2 : 3;
//     return `${number.toFixed(scale)}M`;
//   }
//   if (type === "datetime" || type === "datetimeoffset") {
//     const parsed = parseODataDate(value);
//     if (!Number.isFinite(parsed)) {
//       throw new TypeError(`Invalid ${type} OData parameter.`);
//     }
//     const date = new Date(parsed).toISOString();
//     if (type === "datetime") {
//       return `datetime'${date.slice(0, 19)}'`;
//     }
//     return `datetimeoffset'${date}'`;
//   }
//   throw new TypeError(`Unsupported OData parameter type "${type}".`);
// }

// function getResults(data) {
//   const entity = data?.d;
//   if (entity && Array.isArray(entity.results)) {
//     return entity.results;
//   }
//   if (Array.isArray(entity)) {
//     return entity;
//   }
//   throw new Error("CBO returned an unexpected OData V2 collection response.");
// }

// function getCookieHeader(setCookie) {
//   if (!Array.isArray(setCookie)) {
//     return "";
//   }
//   return setCookie
//     .map((cookie) => String(cookie).split(";", 1)[0])
//     .filter(Boolean)
//     .join("; ");
// }

// function isCsrfRejection(error) {
//   const header = String(getHeader(error.response?.headers, "x-csrf-token") || "")
//     .toLowerCase();
//   const body = typeof error.response?.data === "string"
//     ? error.response.data
//     : JSON.stringify(error.response?.data || {});
//   return header === "required" || /csrf token validation failed/i.test(body);
// }

// function ensureWithinCutover(record) {
//   const queuedAt = parseODataDate(record?.QueuedAt);

//   return (
//     Number.isFinite(queuedAt) &&
//     queuedAt >= CBO_TRACKING_START
//   );
// }

// export function createCboStorage({
//   env = process.env,
//   httpClient = axios,
//   allowInsecureForTests = false,
// } = {}) {
//   const baseUrl = env.CBO_BASE_URL;
//   const entitySetPath = env.CBO_ENTITY_SET;
//   const username = env.CBO_USERNAME;
//   const password = env.CBO_PASSWORD;
//   const retentionDays = Number(env.CBO_RETENTION_DAYS || 30);

//   if (!baseUrl || !entitySetPath || !username || !password) {
//     throw new Error(
//       "CBO configuration is incomplete. Set CBO_BASE_URL, CBO_ENTITY_SET, CBO_USERNAME, and CBO_PASSWORD."
//     );
//   }
//   if (!Number.isInteger(retentionDays) || retentionDays < 1) {
//     throw new Error("CBO_RETENTION_DAYS must be a positive integer.");
//   }

//   const base = new URL(baseUrl);
//   if (base.protocol !== "https:" && !allowInsecureForTests) {
//     throw new Error("CBO_BASE_URL must use HTTPS.");
//   }

//   const entitySetUrl = new URL(entitySetPath, base);
//   if (entitySetUrl.origin !== base.origin) {
//     throw new Error("CBO_ENTITY_SET must use the CBO_BASE_URL origin.");
//   }
//   if (decodeURIComponent(entitySetUrl.pathname.split("/").filter(Boolean).pop() || "") !== EXPECTED_ENTITY_SET) {
//     throw new Error(`CBO_ENTITY_SET must end with ${EXPECTED_ENTITY_SET}.`);
//   }

//   const serviceRoot = new URL(".", entitySetUrl);

//   const auth = { username, password };
//   let csrfToken = "";
//   let cookieHeader = "";
//   const invoiceKeyLocks = new Map();

//   async function withInvoiceKeyLock(invoiceKey, operation) {
//     const normalizedKey = String(invoiceKey || "");
//     const previous = invoiceKeyLocks.get(normalizedKey) || Promise.resolve();
//     let release;
//     const current = new Promise((resolve) => {
//       release = resolve;
//     });
//     const queued = previous.catch(() => undefined).then(() => current);
//     invoiceKeyLocks.set(normalizedKey, queued);
//     await previous.catch(() => undefined);
//     try {
//       return await operation();
//     } finally {
//       release();
//       if (invoiceKeyLocks.get(normalizedKey) === queued) {
//         invoiceKeyLocks.delete(normalizedKey);
//       }
//     }
//   }

//   async function getCsrfToken(forceRefresh = false) {
//     if (!forceRefresh && csrfToken) {
//       return csrfToken;
//     }
//     const response = await httpClient.get(serviceRoot.toString(), {
//       auth,
//       timeout: 20000,
//       maxRedirects: 0,
//       headers: {
//         Accept: "application/atomsvc+xml, application/xml;q=0.9",
//         "X-CSRF-Token": "Fetch",
//         DataServiceVersion: "2.0",
//         MaxDataServiceVersion: "2.0",
//       },
//     });
//     const receivedToken = getHeader(response.headers, "x-csrf-token");
//     if (
//       typeof receivedToken !== "string" ||
//       !receivedToken ||
//       receivedToken.toLowerCase() === "required"
//     ) {
//       throw new Error("CBO did not return an X-CSRF-Token on token fetch.");
//     }
//     csrfToken = receivedToken;
//     cookieHeader = getCookieHeader(getHeader(response.headers, "set-cookie"));
//     return csrfToken;
//   }

//   async function get(url, params) {
//     return httpClient.get(url, {
//       auth,
//       timeout: 20000,
//       maxRedirects: 0,
//       headers: {
//         Accept: "application/json",
//         DataServiceVersion: "2.0",
//         MaxDataServiceVersion: "2.0",
//       },
//       params,
//     });
//   }

//   async function* readRecords({ pageSize = PAGE_SIZE, query = {} } = {}) {
//     if (!Number.isInteger(pageSize) || pageSize < 1) {
//       throw new Error("CBO pageSize must be a positive integer.");
//     }
//     let nextUrl = entitySetUrl.toString();
//     let firstPage = true;
//     while (nextUrl) {
//       const response = await get(
//         nextUrl,
//         firstPage
//           ? { ...query, $top: pageSize, $format: "json" }
//           : undefined
//       );
//       const results = getResults(response.data);
//       for (const record of results) {
//         yield record;
//       }

//       const nextLink = response.data?.d?.__next;
//       if (!nextLink) {
//         break;
//       }
//       const resolvedNext = new URL(nextLink, serviceRoot);
//       if (resolvedNext.origin !== base.origin) {
//         throw new Error("CBO returned a pagination link outside its service origin.");
//       }
//       nextUrl = resolvedNext.toString();
//       firstPage = false;
//     }
//   }

//   async function findByInvoiceKey(invoiceKey) {
//     const normalizedKey = String(invoiceKey || "");
//     if (!normalizedKey || normalizedKey.length > maxLengths.InvoiceKey) {
//       throw new Error("A valid CBO InvoiceKey is required.");
//     }
//     const matches = [];
//     for await (const record of readRecords({
//       pageSize: 2,
//       query: {
//         $filter: `InvoiceKey eq ${escapeStringLiteral(normalizedKey)}`,
//       },
//     })) {
//       matches.push(record);
//       if (matches.length > 1) {
//         throw new Error("CBO contains more than one record for this InvoiceKey.");
//       }
//     }
//     return matches[0] || null;
//   }




// function buildEntityUrl(sapUuid) {
//   const uuid = String(sapUuid || "");

//   if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(uuid)) {
//     throw new Error("A valid SAP_UUID is required for CBO update.");
//   }

//   return `${entitySetUrl.toString().replace(/\/$/, "")}(guid'${uuid}')`;
// }

// function buildWritablePayload(record = {}) {
//   const payload = {};

//   for (const [name, type] of Object.entries(parameterTypes)) {
//     const value = record[name];

//     if (value === undefined) continue;

//     if (
//       maxLengths[name] &&
//       value !== null &&
//       String(value).length > maxLengths[name]
//     ) {
//       throw new Error(`CBO field ${name} exceeds its metadata MaxLength.`);
//     }

//     if (value === null) {
//       payload[name] = null;
//       continue;
//     }

//     if (type === "datetime" || type === "datetimeoffset") {
//       const milliseconds = parseODataDate(value);

//       if (!Number.isFinite(milliseconds)) {
//         throw new TypeError(`Invalid CBO date field ${name}.`);
//       }

//       payload[name] = `/Date(${milliseconds})/`;
//       continue;
//     }

//     if (type === "decimal2" || type === "decimal3") {
//       const number = Number(value);

//       if (!Number.isFinite(number)) {
//         throw new TypeError(`Invalid CBO decimal field ${name}.`);
//       }

//       payload[name] = number.toFixed(type === "decimal2" ? 2 : 3);
//       continue;
//     }

//     toODataLiteral(type, value);
//     payload[name] = value;
//   }

//   return payload;
// }

// async function writeEntity(method, url, record) {
//   if (method !== "POST" && method !== "PATCH") {
//     throw new Error(`Unsupported CBO write method: ${method}`);
//   }

//   const payload = buildWritablePayload(record);
//   const token = await getCsrfToken();

//   const headers = {
//     Accept: "application/json",
//     "Content-Type": "application/json",
//     DataServiceVersion: "2.0",
//     MaxDataServiceVersion: "2.0",
//     "X-CSRF-Token": token,
//   };

//   if (cookieHeader) headers.Cookie = cookieHeader;

//   const send = () => {
//     const config = {
//       auth,
//       timeout: 20000,
//       maxRedirects: 0,
//       headers,
//     };

//     return method === "POST"
//       ? httpClient.post(entitySetUrl.toString(), payload, config)
//       : httpClient.patch(url, payload, config);
//   };

//   try {
//     return await send();
//   } catch (error) {
//     if (!isCsrfRejection(error)) throw error;

//     const refreshedToken = await getCsrfToken(true);
//     headers["X-CSRF-Token"] = refreshedToken;

//     if (cookieHeader) {
//       headers.Cookie = cookieHeader;
//     } else {
//       delete headers.Cookie;
//     }

//     return send();
//   }
// }


// //delete 
// async function deleteEntity(url) {
//   const token = await getCsrfToken();

//   const headers = {
//     Accept: "application/json",
//     DataServiceVersion: "2.0",
//     MaxDataServiceVersion: "2.0",
//     "X-CSRF-Token": token,
//   };

//   if (cookieHeader) headers.Cookie = cookieHeader;

//   const send = () =>
//     httpClient.delete(url, {
//       auth,
//       timeout: 20000,
//       maxRedirects: 0,
//       headers,
//     });

//   try {
//     return await send();
//   } catch (error) {
//     if (!isCsrfRejection(error)) throw error;

//     const refreshedToken = await getCsrfToken(true);
//     headers["X-CSRF-Token"] = refreshedToken;

//     if (cookieHeader) {
//       headers.Cookie = cookieHeader;
//     } else {
//       delete headers.Cookie;
//     }

//     return send();
//   }
// }




//   async function upsertTrackingRecord(record) {
//     if (!record?.InvoiceKey) {
//       throw new Error("CBO upsert requires InvoiceKey.");
//     }
//     const status = String(record.ProcessingStatus || "").toUpperCase();
//     if (!TRACKING_STATUSES.has(status)) {
//       throw new Error("CBO create/upsert allows only final statuses: SENT, FAILED, DUPLICATE.");
//     }
//     return withInvoiceKeyLock(record.InvoiceKey, async () => {
//     if (!ensureWithinCutover(record)) {
//       throw new Error("CBO create/upsert rejected: QueuedAt predates 28 November 2026.");
//     }

//     const existing = await findByInvoiceKey(record.InvoiceKey);
//     if (existing && !ensureWithinCutover(existing)) {
//       return { skipped: "PRE_CUTOVER_RECORD" };
//     }
//     //const merged = existing ? { ...existing, ...record } : record;
//    if (existing) {
//   await writeEntity(
//     "PATCH",
//     buildEntityUrl(existing.SAP_UUID),
//     record
//   );
// } else {
//   await writeEntity(
//     "POST",
//     entitySetUrl.toString(),
//     record
//   );
// }
//     return { updated: Boolean(existing) };
//     });
//   }

//   async function updateTrackingRecord(invoiceKey, changes) {
//     return withInvoiceKeyLock(invoiceKey, async () => {
//       const existing = await findByInvoiceKey(invoiceKey);
//       if (!existing || !ensureWithinCutover(existing)) {
//         return false;
//       }
//       await writeEntity(
//   "PATCH",
//   buildEntityUrl(existing.SAP_UUID),
//   { ...changes, InvoiceKey: invoiceKey }
// );
//       return true;
//     });
//   }

//   async function updateStatus(invoiceKey, status, changes = {}) {
//     const normalizedStatus = String(status || "").toUpperCase();
//     if (!TRACKING_STATUSES.has(normalizedStatus)) {
//       throw new Error(`Unsupported CBO processing status "${status}".`);
//     }
//     const record = {
//       ...changes,
//       ProcessingStatus: normalizedStatus,
//       LastUpdatedAt: changes.LastUpdatedAt || new Date().toISOString(),
//     };
//     const updated = await updateTrackingRecord(invoiceKey, record);
//     if (updated) {
//       return true;
//     }
//     await upsertTrackingRecord({
//       InvoiceKey: invoiceKey,
//       ...record,
//     });
//     return true;
//   }

// // 

//   async function markSent(invoiceKey, changes = {}) {
//     if (!Object.keys(changes).length) {
//       return false;
//     }

//     return updateStatus(invoiceKey, "SENT", {
//       ...changes,
//       SentAt: changes.SentAt || new Date().toISOString(),
//       FailedAt: null,
//       DuplicateAt: null,
//     });
//   }

//   async function markFailed(invoiceKey, changes = {}) {
//     if (!Object.keys(changes).length) {
//       return false;
//     }

//     return updateStatus(invoiceKey, "FAILED", {
//       ...changes,
//       FailedAt: changes.FailedAt || new Date().toISOString(),
//       SentAt: null,
//       DuplicateAt: null,
//     });
//   }

//   async function markDuplicate(invoiceKey, changes = {}) {
//     if (!Object.keys(changes).length) {
//       return false;
//     }

//     return updateStatus(invoiceKey, "DUPLICATE", {
//       ...changes,
//       DuplicateAt: changes.DuplicateAt || new Date().toISOString(),
//       SentAt: null,
//       FailedAt: null,
//     });
//   }


//   // 


//   async function updateRetryInformation(invoiceKey, changes = {}) {
//     return withInvoiceKeyLock(invoiceKey, async () => {
//       const existing = await findByInvoiceKey(invoiceKey);
//       if (!existing || !ensureWithinCutover(existing)) {
//         return false;
//       }
//       const status = String(existing.ProcessingStatus || "").toUpperCase();
//       if (!["SENT", "FAILED", "DUPLICATE"].includes(status)) {
//         return false;
//       }
//      await writeEntity(
//   "PATCH",
//   buildEntityUrl(existing.SAP_UUID),
//   {
//     ...changes,
//     InvoiceKey: invoiceKey,
//     ProcessingStatus: status,
//     LastUpdatedAt: changes.LastUpdatedAt || new Date().toISOString(),
//   }
// );
//       return true;
//     });
//   }

//   async function findExpiredRecords({
//     now = Date.now(),
//     protectedInvoiceKeys = new Set(),
//   } = {}) {
//     const expiration = now - retentionDays * 24 * 60 * 60 * 1000;
//     const cutoffLiteral = `datetimeoffset'${new Date(expiration).toISOString()}'`;
//     const candidates = [];
//     const filter =
//       `(ProcessingStatus eq 'SENT' and SentAt lt ${cutoffLiteral}) or ` +
//       `(ProcessingStatus eq 'FAILED' and FailedAt lt ${cutoffLiteral}) or ` +
//       `(ProcessingStatus eq 'DUPLICATE' and DuplicateAt lt ${cutoffLiteral})`;

//     for await (const record of readRecords({
//       query: { $filter: filter },
//     })) {
//       const status = String(record.ProcessingStatus || "").toUpperCase();
//       const terminalField = {
//         SENT: "SentAt",
//         FAILED: "FailedAt",
//         DUPLICATE: "DuplicateAt",
//       }[status];
//       const timestamp = terminalField
//         ? parseODataDate(record[terminalField])
//         : NaN;
//      if (
//   !terminalField ||
//   !Number.isFinite(timestamp) ||
//   timestamp > expiration ||
//   !ensureWithinCutover(record) ||
//   String(record.RetryBlocked).toLowerCase() === "true" ||
//   protectedInvoiceKeys.has(String(record.InvoiceKey || ""))
// ) {
//   continue;
// }
//       candidates.push(record);
//     }
//     return candidates;
//   }


//   async function deleteExpiredRecords(options = {}) {
//   const candidates = await findExpiredRecords(options);

//   let deleted = 0;

//   for (const record of candidates) {
//     if (!record.SAP_UUID) {
//       continue;
//     }

//     await deleteEntity(buildEntityUrl(record.SAP_UUID));
//     deleted += 1;
//   }

//   return {
//     checked: candidates.length,
//     deleted,
//   };
// }


//   return {
//   createTrackingRecord: upsertTrackingRecord,
//   findByInvoiceKey,
//   readRecords,
//   findExpiredRecords,
//   deleteExpiredRecords,
//   upsertTrackingRecord,
//   updateTrackingRecord,
//   updateStatus,
//   markSent,
//   markFailed,
//   markDuplicate,
//   updateRetryInformation,
// };
// }





// 

import axios from "axios";

const EXPECTED_ENTITY_SET = "YY1_SAP_INEBURA_API";
const CBO_TRACKING_START = Date.parse("2026-11-27T18:30:00.000Z");
const PAGE_SIZE = 500;
const TRACKING_STATUSES = new Set([
  "SENT",
  "FAILED",
  "DUPLICATE",
]);

const parameterTypes = {
  AccountingDocument: "string",
  CompanyCode: "string",
  FiscalYear: "string",
  DocumentType: "string",
  Customer: "string",
  ProfitCenter: "string",
  IneburaClient: "string",
  InvoiceNumber: "string",
  InvoiceDate: "datetime",
  InvoiceAmount_V: "decimal3",
  InvoiceAmount_C: "string",
  ProcessingStatus: "string",
  RetryCount: "decimal2",
  QueuedAt: "datetimeoffset",
  ProcessAfter: "datetimeoffset",
  SentAt: "datetimeoffset",
  LastError: "string",
  PDFReference: "string",
  INEBURAResponse: "string",
  InvoiceKey: "string",
  SAP_Description: "string",
  LockToken: "string",
  LockOwner: "string",
  FailedAt: "datetimeoffset",
  LockExpiresAt: "datetimeoffset",
  DuplicateAt: "datetimeoffset",
  ProcessingDataJSON: "string",
  LastAttemptAt: "datetimeoffset",
  NextRetryAt: "datetimeoffset",
  ProcessingStartedAt: "datetimeoffset",
  LastUpdatedAt: "datetimeoffset",
  INEBURAInvoiceID: "string",
  ErrorType: "string",
  RetryBlocked: "boolean",
};

const maxLengths = {
  AccountingDocument: 20,
  CompanyCode: 20,
  FiscalYear: 20,
  DocumentType: 20,
  Customer: 20,
  ProfitCenter: 20,
  IneburaClient: 20,
  InvoiceNumber: 20,
  InvoiceAmount_C: 5,
  ProcessingStatus: 20,
  LastError: 500,
  PDFReference: 500,
  INEBURAResponse: 500,
  InvoiceKey: 100,
  SAP_Description: 80,
  LockToken: 20,
  LockOwner: 20,
  ProcessingDataJSON: 500,
  INEBURAInvoiceID: 20,
  ErrorType: 20,
};

function getHeader(headers, name) {
  return headers?.[name.toLowerCase()] ?? headers?.[name];
}

function parseODataDate(value) {
  if (typeof value !== "string") {
    return Number.isFinite(value) ? Number(value) : NaN;
  }
  const match = /^\/Date\((-?\d+)(?:[+-]\d+)?\)\/$/.exec(value);
  return match ? Number(match[1]) : Date.parse(value);
}

function escapeStringLiteral(value) {
  return `'${String(value).replace(/'/g, "''")}'`;
}

function toODataLiteral(type, value) {
  if (value === null) {
    return "null";
  }
  if (value === undefined) {
    return undefined;
  }
  if (type === "string") {
    return escapeStringLiteral(value);
  }
  if (type === "boolean") {
    if (typeof value !== "boolean") {
      throw new TypeError("Expected a boolean OData parameter.");
    }
    return value ? "true" : "false";
  }
  if (type === "decimal2" || type === "decimal3") {
    const number = Number(value);
    if (!Number.isFinite(number)) {
      throw new TypeError("Expected a finite decimal OData parameter.");
    }
    const scale = type === "decimal2" ? 2 : 3;
    return `${number.toFixed(scale)}M`;
  }
  if (type === "datetime" || type === "datetimeoffset") {
    const parsed = parseODataDate(value);
    if (!Number.isFinite(parsed)) {
      throw new TypeError(`Invalid ${type} OData parameter.`);
    }
    const date = new Date(parsed).toISOString();
    if (type === "datetime") {
      return `datetime'${date.slice(0, 19)}'`;
    }
    return `datetimeoffset'${date}'`;
  }
  throw new TypeError(`Unsupported OData parameter type "${type}".`);
}

function getResults(data) {
  const entity = data?.d;
  if (entity && Array.isArray(entity.results)) {
    return entity.results;
  }
  if (Array.isArray(entity)) {
    return entity;
  }
  throw new Error("CBO returned an unexpected OData V2 collection response.");
}

function getCookieHeader(setCookie) {
  if (!Array.isArray(setCookie)) {
    return "";
  }
  return setCookie
    .map((cookie) => String(cookie).split(";", 1)[0])
    .filter(Boolean)
    .join("; ");
}

function isCsrfRejection(error) {
  const header = String(getHeader(error.response?.headers, "x-csrf-token") || "")
    .toLowerCase();
  const body = typeof error.response?.data === "string"
    ? error.response.data
    : JSON.stringify(error.response?.data || {});
  return header === "required" || /csrf token validation failed/i.test(body);
}

function ensureWithinCutover(record) {
  const queuedAt = parseODataDate(record?.QueuedAt);

  return (
    Number.isFinite(queuedAt) &&
    queuedAt >= CBO_TRACKING_START
  );
}

export function createCboStorage({
  env = process.env,
  httpClient = axios,
  allowInsecureForTests = false,
} = {}) {
  const baseUrl = env.CBO_BASE_URL;
  const entitySetPath = env.CBO_ENTITY_SET;
  const username = env.CBO_USERNAME;
  const password = env.CBO_PASSWORD;
  const retentionDays = Number(env.CBO_RETENTION_DAYS || 30);

  if (!baseUrl || !entitySetPath || !username || !password) {
    throw new Error(
      "CBO configuration is incomplete. Set CBO_BASE_URL, CBO_ENTITY_SET, CBO_USERNAME, and CBO_PASSWORD."
    );
  }
  if (!Number.isInteger(retentionDays) || retentionDays < 1) {
    throw new Error("CBO_RETENTION_DAYS must be a positive integer.");
  }

  const base = new URL(baseUrl);
  if (base.protocol !== "https:" && !allowInsecureForTests) {
    throw new Error("CBO_BASE_URL must use HTTPS.");
  }

  const entitySetUrl = new URL(entitySetPath, base);
  if (entitySetUrl.origin !== base.origin) {
    throw new Error("CBO_ENTITY_SET must use the CBO_BASE_URL origin.");
  }
  if (decodeURIComponent(entitySetUrl.pathname.split("/").filter(Boolean).pop() || "") !== EXPECTED_ENTITY_SET) {
    throw new Error(`CBO_ENTITY_SET must end with ${EXPECTED_ENTITY_SET}.`);
  }

  const serviceRoot = new URL(".", entitySetUrl);

  const auth = { username, password };
  let csrfToken = "";
  let cookieHeader = "";
  const invoiceKeyLocks = new Map();

  async function withInvoiceKeyLock(invoiceKey, operation) {
    const normalizedKey = String(invoiceKey || "");
    const previous = invoiceKeyLocks.get(normalizedKey) || Promise.resolve();
    let release;
    const current = new Promise((resolve) => {
      release = resolve;
    });
    const queued = previous.catch(() => undefined).then(() => current);
    invoiceKeyLocks.set(normalizedKey, queued);
    await previous.catch(() => undefined);
    try {
      return await operation();
    } finally {
      release();
      if (invoiceKeyLocks.get(normalizedKey) === queued) {
        invoiceKeyLocks.delete(normalizedKey);
      }
    }
  }

  async function getCsrfToken(forceRefresh = false) {
    if (!forceRefresh && csrfToken) {
      return csrfToken;
    }
    const response = await httpClient.get(serviceRoot.toString(), {
      auth,
      timeout: 20000,
      maxRedirects: 0,
      headers: {
        Accept: "application/atomsvc+xml, application/xml;q=0.9",
        "X-CSRF-Token": "Fetch",
        DataServiceVersion: "2.0",
        MaxDataServiceVersion: "2.0",
      },
    });
    const receivedToken = getHeader(response.headers, "x-csrf-token");
    if (
      typeof receivedToken !== "string" ||
      !receivedToken ||
      receivedToken.toLowerCase() === "required"
    ) {
      throw new Error("CBO did not return an X-CSRF-Token on token fetch.");
    }
    csrfToken = receivedToken;
    cookieHeader = getCookieHeader(getHeader(response.headers, "set-cookie"));
    return csrfToken;
  }

  async function get(url, params) {
    return httpClient.get(url, {
      auth,
      timeout: 20000,
      maxRedirects: 0,
      headers: {
        Accept: "application/json",
        DataServiceVersion: "2.0",
        MaxDataServiceVersion: "2.0",
      },
      params,
    });
  }

  async function* readRecords({ pageSize = PAGE_SIZE, query = {} } = {}) {
    if (!Number.isInteger(pageSize) || pageSize < 1) {
      throw new Error("CBO pageSize must be a positive integer.");
    }
    let nextUrl = entitySetUrl.toString();
    let firstPage = true;
    while (nextUrl) {
      const response = await get(
        nextUrl,
        firstPage
          ? { ...query, $top: pageSize, $format: "json" }
          : undefined
      );
      const results = getResults(response.data);
      for (const record of results) {
        yield record;
      }

      const nextLink = response.data?.d?.__next;
      if (!nextLink) {
        break;
      }
      const resolvedNext = new URL(nextLink, serviceRoot);
      if (resolvedNext.origin !== base.origin) {
        throw new Error("CBO returned a pagination link outside its service origin.");
      }
      nextUrl = resolvedNext.toString();
      firstPage = false;
    }
  }

  async function findByInvoiceKey(invoiceKey) {
    const normalizedKey = String(invoiceKey || "");
    if (!normalizedKey || normalizedKey.length > maxLengths.InvoiceKey) {
      throw new Error("A valid CBO InvoiceKey is required.");
    }
    const matches = [];
    for await (const record of readRecords({
      pageSize: 2,
      query: {
        $filter: `InvoiceKey eq ${escapeStringLiteral(normalizedKey)}`,
      },
    })) {
      matches.push(record);
      if (matches.length > 1) {
        throw new Error("CBO contains more than one record for this InvoiceKey.");
      }
    }
    return matches[0] || null;
  }




function buildEntityUrl(sapUuid) {
  const uuid = String(sapUuid || "");

  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(uuid)) {
    throw new Error("A valid SAP_UUID is required for CBO update.");
  }

  return `${entitySetUrl.toString().replace(/\/$/, "")}(guid'${uuid}')`;
}

function buildWritablePayload(record = {}) {
  const payload = {};

  for (const [name, type] of Object.entries(parameterTypes)) {
    const value = record[name];

    if (value === undefined) continue;

    if (
      maxLengths[name] &&
      value !== null &&
      String(value).length > maxLengths[name]
    ) {
      throw new Error(`CBO field ${name} exceeds its metadata MaxLength.`);
    }

    if (value === null) {
      payload[name] = null;
      continue;
    }

    if (type === "datetime" || type === "datetimeoffset") {
      const milliseconds = parseODataDate(value);

      if (!Number.isFinite(milliseconds)) {
        throw new TypeError(`Invalid CBO date field ${name}.`);
      }

      payload[name] = `/Date(${milliseconds})/`;
      continue;
    }

    if (type === "decimal2" || type === "decimal3") {
      const number = Number(value);

      if (!Number.isFinite(number)) {
        throw new TypeError(`Invalid CBO decimal field ${name}.`);
      }

      payload[name] = number.toFixed(type === "decimal2" ? 2 : 3);
      continue;
    }

    toODataLiteral(type, value);
    payload[name] = value;
  }

  return payload;
}

async function writeEntity(method, url, record) {
  if (method !== "POST" && method !== "PATCH") {
    throw new Error(`Unsupported CBO write method: ${method}`);
  }

  const payload = buildWritablePayload(record);
  const token = await getCsrfToken();

  const headers = {
    Accept: "application/json",
    "Content-Type": "application/json",
    DataServiceVersion: "2.0",
    MaxDataServiceVersion: "2.0",
    "X-CSRF-Token": token,
  };

  if (cookieHeader) headers.Cookie = cookieHeader;

  const send = () => {
    const config = {
      auth,
      timeout: 20000,
      maxRedirects: 0,
      headers,
    };

    return method === "POST"
      ? httpClient.post(entitySetUrl.toString(), payload, config)
      : httpClient.patch(url, payload, config);
  };

  try {
    return await send();
  } catch (error) {
    if (!isCsrfRejection(error)) throw error;

    const refreshedToken = await getCsrfToken(true);
    headers["X-CSRF-Token"] = refreshedToken;

    if (cookieHeader) {
      headers.Cookie = cookieHeader;
    } else {
      delete headers.Cookie;
    }

    return send();
  }
}


//delete 
async function deleteEntity(url) {
  const token = await getCsrfToken();

  const headers = {
    Accept: "application/json",
    DataServiceVersion: "2.0",
    MaxDataServiceVersion: "2.0",
    "X-CSRF-Token": token,
  };

  if (cookieHeader) headers.Cookie = cookieHeader;

  const send = () =>
    httpClient.delete(url, {
      auth,
      timeout: 20000,
      maxRedirects: 0,
      headers,
    });

  try {
    return await send();
  } catch (error) {
    if (!isCsrfRejection(error)) throw error;

    const refreshedToken = await getCsrfToken(true);
    headers["X-CSRF-Token"] = refreshedToken;

    if (cookieHeader) {
      headers.Cookie = cookieHeader;
    } else {
      delete headers.Cookie;
    }

    return send();
  }
}




  async function upsertTrackingRecord(record) {
    if (!record?.InvoiceKey) {
      throw new Error("CBO upsert requires InvoiceKey.");
    }
    const status = String(record.ProcessingStatus || "").toUpperCase();
    if (!TRACKING_STATUSES.has(status)) {
      throw new Error("CBO create/upsert allows only final statuses: SENT, FAILED, DUPLICATE.");
    }
    return withInvoiceKeyLock(record.InvoiceKey, async () => {
    if (!ensureWithinCutover(record)) {
      throw new Error("CBO create/upsert rejected: QueuedAt predates 28 November 2026.");
    }

    const existing = await findByInvoiceKey(record.InvoiceKey);
    if (existing && !ensureWithinCutover(existing)) {
      return { skipped: "PRE_CUTOVER_RECORD" };
    }
    //const merged = existing ? { ...existing, ...record } : record;
   if (existing) {
  await writeEntity(
    "PATCH",
    buildEntityUrl(existing.SAP_UUID),
    record
  );
} else {
  await writeEntity(
    "POST",
    entitySetUrl.toString(),
    record
  );
}
    return { updated: Boolean(existing) };
    });
  }

  async function updateTrackingRecord(invoiceKey, changes) {
    return withInvoiceKeyLock(invoiceKey, async () => {
      const existing = await findByInvoiceKey(invoiceKey);
      if (!existing || !ensureWithinCutover(existing)) {
        return false;
      }
      await writeEntity(
  "PATCH",
  buildEntityUrl(existing.SAP_UUID),
  { ...changes, InvoiceKey: invoiceKey }
);
      return true;
    });
  }

  async function updateStatus(invoiceKey, status, changes = {}) {
    const normalizedStatus = String(status || "").toUpperCase();
    if (!TRACKING_STATUSES.has(normalizedStatus)) {
      throw new Error(`Unsupported CBO processing status "${status}".`);
    }
    const record = {
      ...changes,
      ProcessingStatus: normalizedStatus,
      LastUpdatedAt: changes.LastUpdatedAt || new Date().toISOString(),
    };
    const updated = await updateTrackingRecord(invoiceKey, record);
    if (updated) {
      return true;
    }
    await upsertTrackingRecord({
      InvoiceKey: invoiceKey,
      ...record,
    });
    return true;
  }

// 

  async function markSent(invoiceKey, changes = {}) {
    if (!Object.keys(changes).length) {
      return false;
    }

    return updateStatus(invoiceKey, "SENT", {
      ...changes,
      SentAt: changes.SentAt || new Date().toISOString(),
      FailedAt: null,
      DuplicateAt: null,
    });
  }

  async function markFailed(invoiceKey, changes = {}) {
    if (!Object.keys(changes).length) {
      return false;
    }

    return updateStatus(invoiceKey, "FAILED", {
      ...changes,
      FailedAt: changes.FailedAt || new Date().toISOString(),
      SentAt: null,
      DuplicateAt: null,
    });
  }

  async function markDuplicate(invoiceKey, changes = {}) {
    if (!Object.keys(changes).length) {
      return false;
    }

    return updateStatus(invoiceKey, "DUPLICATE", {
      ...changes,
      DuplicateAt: changes.DuplicateAt || new Date().toISOString(),
      SentAt: null,
      FailedAt: null,
    });
  }


  // 


  async function updateRetryInformation(invoiceKey, changes = {}) {
    return withInvoiceKeyLock(invoiceKey, async () => {
      const existing = await findByInvoiceKey(invoiceKey);
      if (!existing || !ensureWithinCutover(existing)) {
        return false;
      }
      const status = String(existing.ProcessingStatus || "").toUpperCase();
      if (!["SENT", "FAILED", "DUPLICATE"].includes(status)) {
        return false;
      }
     await writeEntity(
  "PATCH",
  buildEntityUrl(existing.SAP_UUID),
  {
    ...changes,
    InvoiceKey: invoiceKey,
    ProcessingStatus: status,
    LastUpdatedAt: changes.LastUpdatedAt || new Date().toISOString(),
  }
);
      return true;
    });
  }

  async function findExpiredRecords({
    now = Date.now(),
    protectedInvoiceKeys = new Set(),
  } = {}) {
    const expiration = now - retentionDays * 24 * 60 * 60 * 1000;
    const cutoffLiteral = `datetimeoffset'${new Date(expiration).toISOString()}'`;
    const candidates = [];
    const filter =
      `(ProcessingStatus eq 'SENT' and SentAt lt ${cutoffLiteral}) or ` +
      `(ProcessingStatus eq 'FAILED' and FailedAt lt ${cutoffLiteral}) or ` +
      `(ProcessingStatus eq 'DUPLICATE' and DuplicateAt lt ${cutoffLiteral})`;

    for await (const record of readRecords({
      query: { $filter: filter },
    })) {
      const status = String(record.ProcessingStatus || "").toUpperCase();
      const terminalField = {
        SENT: "SentAt",
        FAILED: "FailedAt",
        DUPLICATE: "DuplicateAt",
      }[status];
      const timestamp = terminalField
        ? parseODataDate(record[terminalField])
        : NaN;
     if (
  !terminalField ||
  !Number.isFinite(timestamp) ||
  timestamp > expiration ||
  !ensureWithinCutover(record) ||
  String(record.RetryBlocked).toLowerCase() === "true" ||
  protectedInvoiceKeys.has(String(record.InvoiceKey || ""))
) {
  continue;
}
      candidates.push(record);
    }
    return candidates;
  }


  async function deleteExpiredRecords(options = {}) {
  const candidates = await findExpiredRecords(options);

  let deleted = 0;

  for (const record of candidates) {
    if (!record.SAP_UUID) {
      continue;
    }

    await deleteEntity(buildEntityUrl(record.SAP_UUID));
    deleted += 1;
  }

  return {
    checked: candidates.length,
    deleted,
  };
}


  return {
  createTrackingRecord: upsertTrackingRecord,
  findByInvoiceKey,
  readRecords,
  findExpiredRecords,
  deleteExpiredRecords,
  upsertTrackingRecord,
  updateTrackingRecord,
  updateStatus,
  markSent,
  markFailed,
  markDuplicate,
  updateRetryInformation,
};
}
