



// // new one  missing invoice send atuo ( 12 am,12pm)






// import path from "path";
// import { fileURLToPath } from "url";
// import dotenv from "dotenv";
// import express from "express";
// import cors from "cors";
// import axios from "axios";
// import fs from "fs";
// import FormData from "form-data";
// import { createCboStorage } from "./cboStorage.js";

// const app = express();

// const INVOICE_DOCUMENT_TYPES = new Set(["RV", "DR", "DZ", "DG"]);

// const __filename = fileURLToPath(import.meta.url);
// const __dirname = path.dirname(__filename);




// dotenv.config({
//   path: path.join(__dirname, ".env"),
// });


// const cboStorage = createCboStorage();


// function toCboText(value, maxLength = 500) {
//   if (value === undefined || value === null || value === "") {
//     return undefined;
//   }

//   return String(value).slice(0, maxLength);
// }

// function toCboJson(value, maxLength = 500) {
//   if (value === undefined || value === null || value === "") {
//     return undefined;
//   }

//   let result;

//   try {
//     result = typeof value === "string"
//       ? value
//       : JSON.stringify(value);
//   } catch {
//     result = String(value);
//   }

//   return result.slice(0, maxLength);
// }

// async function syncInvoiceFinalStatusToCbo(status, item, history = {}) {
//   try {
//     if (String(process.env.CBO_WRITES_ENABLED).toLowerCase() !== "true") {
//       return false;
//     }

//    const invoiceKey = history.key || item?.key;

// if (!invoiceKey) {
//   log("CBO sync skipped: InvoiceKey is missing.");
//   return false;
// }
//     // Preserve the original queue timestamp.
//     // Do not generate a new timestamp for old invoices.
//     if (!item.queuedAt) {
//       log("CBO sync skipped: queuedAt is missing for", item.key);
//       return false;
//     }

//     const normalizedStatus = String(status || "").toUpperCase();

//     if (!["SENT", "FAILED", "DUPLICATE"].includes(normalizedStatus)) {
//       log("CBO sync skipped: unsupported final status", normalizedStatus);
//       return false;
//     }

//     const finalAt =
//       normalizedStatus === "SENT"
//         ? history.sentAt || new Date().toISOString()
//         : normalizedStatus === "FAILED"
//           ? history.failedAt || new Date().toISOString()
//           : history.duplicateAt || new Date().toISOString();

//     const changes = {
//       InvoiceKey: toCboText(invoiceKey, 100),
//       QueuedAt: item.queuedAt,
//       ProcessAfter: item.processAfter || undefined,

//       AccountingDocument: toCboText(
//         history.accountingDoc || item.accountingDoc,
//         20
//       ),

//       CompanyCode: toCboText(item.companyCode, 20),

//       DocumentType: toCboText(
//         history.accountingDocumentType ||
//         item.accountingDocumentType,
//         20
//       ),

//       Customer: toCboText(
//         history.customerCode || item.customerCode,
//         20
//       ),

//       ProfitCenter: toCboText(
//         history.profitCenter || item.profitCenter,
//         20
//       ),

//       IneburaClient: toCboText(
//         history.client || item.client,
//         20
//       ),

//       InvoiceNumber: toCboText(
//         history.invoiceNo ||
//         history.preparedInvoiceNo ||
//         item.invoiceNo ||
//         item.preparedInvoiceNo,
//         20
//       ),

//       ProcessingStatus: normalizedStatus,

//       RetryCount: Number(
//         history.retryCount ?? item.retryCount ?? 0
//       ),

//       LastAttemptAt:
//         history.lastRetryDate ||
//         history.lastAttemptAt ||
//         finalAt,

//       LastUpdatedAt: new Date().toISOString(),

//      LastError:
//   normalizedStatus === "SENT"
//     ? null
//     : toCboText(
//         history.lastRetryError ||
//         history.error ||
//         item.lastRetryError ||
//         item.error,
//         500
//       ),

//      INEBURAResponse: toCboJson(
//   history.ineburaResponse ||
//   history.response?.ineburaResponse ||
//   item.response?.ineburaResponse,
//   500
// ),

//       RetryBlocked: Boolean(
//         history.retryBlocked || item.retryBlocked
//       ),
//     };

//     if (normalizedStatus === "SENT") {
//       changes.SentAt = finalAt;
//     } else if (normalizedStatus === "FAILED") {
//       changes.FailedAt = finalAt;
//     } else {
//       changes.DuplicateAt = finalAt;
//     }

//     // Remove undefined fields so they are not sent to SAP.
//     for (const field of Object.keys(changes)) {
//       if (changes[field] === undefined) {
//         delete changes[field];
//       }
//     }

//     if (normalizedStatus === "SENT") {
//       await cboStorage.markSent(invoiceKey, changes);
//     } else if (normalizedStatus === "FAILED") {
//      await cboStorage.markFailed(invoiceKey, changes);
//     } else {
//      await cboStorage.markDuplicate(invoiceKey, changes);
//     }

//     log(`CBO final status updated: ${item.key} - ${normalizedStatus}`);
//     return true;
//   } catch (error) {
//     // CBO failure must not change the actual INEBURA processing result.
//     log(`CBO final status update failed for ${item?.key}:`, error.message);
//     return false;
//   }
// }


// /* =========================================================
//    SERVER CONFIGURATION
// ========================================================= */

// const PORT = Number(process.env.PORT || 5000);
// const configuredDelayMinutes = Number(
//   process.env.DELAY_MINUTES || 45
// );
// const delayMinutes =
//   Number.isFinite(configuredDelayMinutes) &&
//   configuredDelayMinutes > 0
//     ? configuredDelayMinutes
//     : 10;
// const configuredPreparationDelayMinutes = Number(
//   process.env.PREPARATION_DELAY_MINUTES || 30
// );
// const preparationDelayMinutes =
//   Number.isFinite(configuredPreparationDelayMinutes) &&
//   configuredPreparationDelayMinutes >= 0 &&
//   configuredPreparationDelayMinutes < delayMinutes
//     ? configuredPreparationDelayMinutes
//     : Math.max(0, delayMinutes - 15);
// const configuredProcessCheckSeconds = Number(
//   process.env.PROCESS_CHECK_SECONDS || 1
// );
// const processCheckSeconds =
//   Number.isFinite(configuredProcessCheckSeconds) &&
//   configuredProcessCheckSeconds > 0
//     ? configuredProcessCheckSeconds
//     : 1;

// app.use(
//   cors({
//     origin: "*",
//     credentials: false,
//   })
// );

// app.use(express.json({ limit: "50mb" }));

// /* =========================================================
//    FILE-BASED STATE
// ========================================================= */

// const DATA_DIR = path.join(__dirname, "data");
// const STATE_FILE = path.join(DATA_DIR, "state.json");
// const MANUAL_RECONCILIATION_FILE = path.join(
//   DATA_DIR,
//   "manual-reconciliation.json"
// );
// const PDF_DIR = path.join(DATA_DIR, "prepared-pdfs");

// const MISSING_INVOICE_JOB_FILE = path.join(
//   DATA_DIR,
//   "missing-invoice-job.json"
// );

// fs.mkdirSync(DATA_DIR, { recursive: true });
// fs.mkdirSync(PDF_DIR, { recursive: true });

// // Missing invoice job state is stored separately from the main state file.

// const DEFAULT_MISSING_INVOICE_JOB_STATE = {
//   initialScanCompleted: false,
//   lastSuccessfulFullDate: null,
//   lastRecoveryAt: null,
//   invoiceResults: {},
//   midnightRun: {
//     status: "NOT_RUN",
//     startedAt: null,
//     completedAt: null,
//     error: null,
//   },
//   noonRun: {
//     status: "NOT_RUN",
//     startedAt: null,
//     completedAt: null,
//     error: null,
//   },
//   recoveryRun: {
//     status: "NOT_RUN",
//     startedAt: null,
//     completedAt: null,
//     error: null,
//   },
// };

// function loadMissingInvoiceJobState() {
//   try {
//     if (!fs.existsSync(MISSING_INVOICE_JOB_FILE)) {
//       return structuredClone(
//         DEFAULT_MISSING_INVOICE_JOB_STATE
//       );
//     }

//     const savedState = JSON.parse(
//       fs.readFileSync(MISSING_INVOICE_JOB_FILE, "utf8")
//     );
//     return {
//       ...structuredClone(DEFAULT_MISSING_INVOICE_JOB_STATE),
//       ...savedState,
//       invoiceResults:
//         savedState.invoiceResults &&
//         typeof savedState.invoiceResults === "object" &&
//         !Array.isArray(savedState.invoiceResults)
//           ? savedState.invoiceResults
//           : {},
//       midnightRun: {
//         ...DEFAULT_MISSING_INVOICE_JOB_STATE.midnightRun,
//         ...savedState.midnightRun,
//       },
//       noonRun: {
//         ...DEFAULT_MISSING_INVOICE_JOB_STATE.noonRun,
//         ...savedState.noonRun,
//       },
//       recoveryRun: {
//         ...DEFAULT_MISSING_INVOICE_JOB_STATE.recoveryRun,
//         ...savedState.recoveryRun,
//       },
//     };
//   } catch (error) {
//     log(
//       "[MISSING] Job state read error:",
//       error.message
//     );

//     throw error;
//   }
// }

// let missingInvoiceJobState =
//   loadMissingInvoiceJobState();

// function saveMissingInvoiceJobState() {
//   const tempFile =
//     `${MISSING_INVOICE_JOB_FILE}.tmp`;

//   fs.writeFileSync(
//     tempFile,
//     JSON.stringify(missingInvoiceJobState, null, 2)
//   );

//   fs.renameSync(
//     tempFile,
//     MISSING_INVOICE_JOB_FILE
//   );
// }


// const emptyState = {
//   queue: [],
//   sent: {},
//   failed: {},
//   duplicates: {},
//   lastSyncAt: null,
//   lastSyncResult: null,
// };

// function getAccountingDocumentType(row) {
//   return normalize(row?.AccountingDocumentType).toUpperCase();
// }

// function getItemAccountingDocumentType(item) {
//   const payload = Array.isArray(item.preparedPayload)
//     ? item.preparedPayload[0]
//     : item.preparedPayload;

//   return normalize(
//     item.preparedAccountingDocumentType ||
//       item.accountingDocumentType ||
//       payload?.["Document Type"]
//   ).toUpperCase();
// }

// function getIneburaRejection(result) {
//   if (!result || typeof result !== "object") {
//     return "";
//   }

//   const rejectedCount = Number(result.rejected || 0);
//   const rejectedInvoices = Array.isArray(result.invoices)
//     ? result.invoices.filter(
//         (invoice) =>
//           String(invoice.status || "").toUpperCase() ===
//           "REJECTED"
//       )
//     : [];

//   if (
//     result.success !== false &&
//     rejectedCount === 0 &&
//     rejectedInvoices.length === 0
//   ) {
//     return "";
//   }

//   const rejectionDetails = rejectedInvoices
//     .map(
//       (invoice) =>
//         `${invoice.invoiceNo || invoice.index || "Invoice"}: ${invoice.reason || "Rejected"}`
//     )
//     .join("; ");

//   return (
//     `INEBURA rejected invoice${rejectedCount === 1 ? "" : "s"}` +
//     (rejectionDetails
//       ? `: ${rejectionDetails}`
//       : result.message
//         ? `: ${result.message}`
//         : "")
//   );
// }

// function isIneburaDuplicateRejection(message) {
//   return /deduplication check on client and invoice no|invoice already exists in authorized invoices/i
//     .test(message);
// }

// function moveDuplicateFailureToHistory(key, item) {
//   if (!isIneburaDuplicateRejection(item.error || "")) {
//     return false;
//   }

//   if (state.sent[key]) {
//     delete state.failed[key];
//     delete state.duplicates[key];
//     const sentQueueItem = state.queue.find(
//       (candidate) => candidate.key === key
//     );
//     if (sentQueueItem) {
//       sentQueueItem.status = "SENT";
//       sentQueueItem.error = null;
//       sentQueueItem.duplicateAt = null;
//       sentQueueItem.updatedAt = new Date().toISOString();
//     }
//     return true;
//   }

//   const duplicateAt =
//     item.failedAt || new Date().toISOString();
//   state.duplicates[key] = {
//     ...item,
//     status: "DUPLICATE",
//     duplicateAt,
//   };

//   const queueItem = state.queue.find(
//     (candidate) => candidate.key === key
//   );
//   if (queueItem) {
//     queueItem.status = "DUPLICATE";
//     queueItem.error = item.error;
//     queueItem.duplicateAt = duplicateAt;
//     queueItem.updatedAt = duplicateAt;
//   }

//   delete state.failed[key];
//   return true;
// }

// function loadState() {
//   try {
//     if (!fs.existsSync(STATE_FILE)) {
//       fs.writeFileSync(
//         STATE_FILE,
//         JSON.stringify(emptyState, null, 2)
//       );

//       return structuredClone(emptyState);
//     }

//     return JSON.parse(
//       fs.readFileSync(STATE_FILE, "utf8")
//     );
//   } catch (error) {
//     console.error(
//       "State load error:",
//       error.message
//     );

//     return structuredClone(emptyState);
//   }
// }

// let state = loadState();
// state.duplicates ||= {};

// let correctedRejectedSentRecords = false;
// let adjustedQueueDeadlines = false;
// let skippedOlderQueueItems = false;
// let migratedQueuePostingDates = false;
// let clearedStaleFailureRecords = false;
// let migratedDuplicateFailures = false;
// let migratedFailedHistoryFields = false;
// let migratedQueueFailures = false;
// let recoveredProcessingItems = false;
// let resetEarlyPreparations = false;
// let resetPostalCodeCityPreparations = false;
// let skippedPreviousDayQueueItems = 0;

// for (const [key, item] of Object.entries(state.failed)) {
//   migratedDuplicateFailures =
//     moveDuplicateFailureToHistory(key, item) ||
//     migratedDuplicateFailures;
// }

// for (const [key, item] of Object.entries(state.failed)) {
//   const history = createFailedInvoiceHistory(
//     { ...item, key: item.key || key },
//     item.error || item.errorMessage || "",
//     item.failedAt || item.lastRetryDate || new Date().toISOString()
//   );
//   if (
//     item.sapCreatedDate === undefined ||
//     item.customerCode === undefined ||
//     item.client === undefined ||
//     item.retryCount === undefined ||
//     item.lastRetryDate === undefined ||
//     item.lastRetryStatus === undefined ||
//     item.lastRetryError === undefined ||
//     item.errorMessage === undefined ||
//     item.invoiceNumber === undefined ||
//     item.accountingDocument === undefined
//   ) {
//     state.failed[key] = history;
//     migratedFailedHistoryFields = true;
//   }
// }

// for (const item of state.queue) {
//   const key = item.key;
//   if (
//     String(item.status || "").toUpperCase() !== "FAILED" ||
//     !key ||
//     state.failed[key] ||
//     state.sent[key] ||
//     state.duplicates[key]
//   ) {
//     continue;
//   }

//   state.failed[key] = createFailedInvoiceHistory(
//     item,
//     item.error || item.preparationError || "Invoice failed without an error message.",
//     item.failedAt || item.updatedAt || new Date().toISOString()
//   );
//   migratedQueueFailures = true;
// }

// for (const item of state.queue) {
//   if (item.status === "PROCESSING") {
//     item.status = "QUEUED";
//     item.updatedAt = new Date().toISOString();
//     recoveredProcessingItems = true;
//   }

//   const preparedInvoice = Array.isArray(item.preparedPayload)
//     ? item.preparedPayload[0]
//     : item.preparedPayload;
//   if (
//   item.status === "QUEUED" &&
//   item.preparationStatus === "READY" &&
//   preparedInvoice
// ) {
//   item.preparationStatus = "WAITING";
//   item.preparationError = null;
//   item.preparedAt = null;
//   item.preparedPayload = null;
//   item.preparedBillingDocument = null;
//   item.preparedBillingDocumentCandidates = null;
//   item.preparedAccountingDocumentType = null;
//   item.preparedCreationDate = null;
//   item.preparedPostingDate = null;
//   item.preparedInvoiceNo = null;
//   item.preparedAccountingDoc = null;
//   item.preparedKey = null;
//   item.preparedPdfPath = null;

//   resetPostalCodeCityPreparations = true;
// }

//   const preparationQueuedAt = new Date(item.queuedAt).getTime();
//   const preparedAt = new Date(item.preparedAt).getTime();
//   const preparationStartsAt =
//     preparationQueuedAt + preparationDelayMinutes * 60 * 1000;
//   if (
//     item.status === "QUEUED" &&
//     item.preparationStatus === "READY" &&
//     Number.isFinite(preparationQueuedAt) &&
//     (!Number.isFinite(preparedAt) || preparedAt < preparationStartsAt)
//   ) {
//     item.preparationStatus = "WAITING";
//     item.preparationError = null;
//     item.preparedAt = null;
//     item.preparedPayload = null;
//     item.preparedBillingDocument = null;
//     item.preparedBillingDocumentCandidates = null;
//     item.preparedAccountingDocumentType = null;
//     item.preparedCreationDate = null;
//     item.preparedPostingDate = null;
//     item.preparedInvoiceNo = null;
//     item.preparedAccountingDoc = null;
//     item.preparedKey = null;
//     item.preparedPdfPath = null;
//     resetEarlyPreparations = true;
//   }


//   const storedPostingDate = getItemPostingDate(item);

//   if (
//     storedPostingDate &&
//     !item.preparedPostingDate &&
//     !item.sapPostingDate
//   ) {
//     item.preparedPostingDate = storedPostingDate;
//     migratedQueuePostingDates = true;
//   }

//   if (
//     ["QUEUED", "PROCESSING"].includes(item.status) &&
//     !storedPostingDate
//   ) {
//     item.status = "SKIPPED";
//     item.error =
//       "Not processed: SAP posting date is missing from the queued invoice.";
//     item.updatedAt = new Date().toISOString();
//     skippedOlderQueueItems = true;
//     continue;
//   }

//   const storedEligibilityDate = getItemEligibilityDate(item);

// if (
//   ["QUEUED", "PROCESSING"].includes(item.status) &&
//   !storedEligibilityDate
// ) {
//   item.status = "SKIPPED";
//   item.error =
//     "Not processed: SAP eligibility date is missing from the queued invoice.";
//   item.updatedAt = new Date().toISOString();
//   skippedOlderQueueItems = true;
//   continue;
// }



//   if (
//     ["QUEUED", "PROCESSING"].includes(item.status) &&
//     skipPreviousDayQueueItem(item)
//   ) {
//     skippedPreviousDayQueueItems += 1;
//     continue;
//   }

//   if (
//     item.status !== "QUEUED" ||
//     !item.queuedAt ||
//     !item.processAfter
//   ) {
//     continue;
//   }

//   const queuedAt = new Date(item.queuedAt).getTime();
//   const currentDeadline =
//     new Date(item.processAfter).getTime();
//   const configuredDeadline =
//     queuedAt + delayMinutes * 60 * 1000;

//   if (
//     Number.isFinite(queuedAt) &&
//     Number.isFinite(currentDeadline) &&
//     configuredDeadline !== currentDeadline
//   ) {
//     item.processAfter =
//       new Date(configuredDeadline).toISOString();
//     adjustedQueueDeadlines = true;
//   }
// }

// for (const [key, sentRecord] of Object.entries(state.sent)) {
//   const rejection =
//     getIneburaRejection(sentRecord.ineburaResponse);

//   if (!rejection) {
//     continue;
//   }

//   delete state.sent[key];
//   correctedRejectedSentRecords = true;

//   for (const item of state.queue) {
//     if (item.key === key && item.status === "SENT") {
//       item.status = "FAILED";
//       item.error = rejection;
//       item.failedAt = new Date().toISOString();
//       item.updatedAt = item.failedAt;
//       state.failed[key] = createFailedInvoiceHistory(
//         item,
//         rejection,
//         item.failedAt
//       );
//     }
//   }
// }

// for (const key of Object.keys(state.failed)) {
//   if (state.sent[key]) {
//     delete state.failed[key];
//     clearedStaleFailureRecords = true;
//   }
// }

// let syncRunning = false;
// let processRunning = false;
// let failedRetryRunning = false;
// let failedRetryProgress = null;
// let activeSendCount = 0;
// let lastPreparationAt = 0;
// const preparingQueueIds = new Set();
// const activeInvoiceLocks = new Set();

// function acquireInvoiceLock(key) {
//   const invoiceKey = String(key || "").trim();
//   if (!invoiceKey || activeInvoiceLocks.has(invoiceKey)) {
//     return false;
//   }

//   activeInvoiceLocks.add(invoiceKey);
//   return true;
// }

// function releaseInvoiceLock(key) {
//   activeInvoiceLocks.delete(String(key || "").trim());
// }

// function saveState() {
//   const tempFile = `${STATE_FILE}.tmp`;

//   fs.writeFileSync(
//     tempFile,
//     JSON.stringify(state, null, 2)
//   );

//   fs.renameSync(tempFile, STATE_FILE);
// }

// function loadManualReconciliation() {
//   try {
//     if (!fs.existsSync(MANUAL_RECONCILIATION_FILE)) {
//       return { queue: [], progress: null };
//     }

//     const saved = JSON.parse(
//       fs.readFileSync(MANUAL_RECONCILIATION_FILE, "utf8")
//     );
//     return {
//       queue: Array.isArray(saved.queue) ? saved.queue : [],
//       progress: saved.progress || null,
//     };
//   } catch (error) {
//     console.error("Manual reconciliation state load error:", error.message);
//     throw error;
//   }
// }

// let manualReconciliation = loadManualReconciliation();
// let manualRecoveryNeeded = false;
// let interruptedManualItems = 0;

// for (const item of manualReconciliation.queue) {
//   if (item.status === "PROCESSING" || item.status === "QUEUED") {
//     item.status = "FAILED";
//     item.error = "Manual reconciliation was interrupted by a server restart.";
//     item.updatedAt = new Date().toISOString();
//     interruptedManualItems += 1;
//     manualRecoveryNeeded = true;
//   }
// }
// if (manualReconciliation.progress?.status === "RUNNING") {
//   manualReconciliation.progress.status = "FAILED";
//   manualReconciliation.progress.failed =
//     (Number(manualReconciliation.progress.failed) || 0) +
//     interruptedManualItems;
//   manualReconciliation.progress.processed = Math.min(
//     manualReconciliation.progress.total,
//     (Number(manualReconciliation.progress.processed) || 0) +
//       interruptedManualItems
//   );
//   manualReconciliation.progress.processing = 0;
//   manualReconciliation.progress.currentInvoice = "";
//   manualReconciliation.progress.completedAt = new Date().toISOString();
//   manualReconciliation.progress.latestErrors = [
//     ...(manualReconciliation.progress.latestErrors || []),
//     {
//       error: "Manual reconciliation was interrupted by a server restart.",
//       status: "FAILED",
//     },
//   ].slice(-10);
//   manualRecoveryNeeded = true;
// }

// function saveManualReconciliation() {
//   const tempFile = `${MANUAL_RECONCILIATION_FILE}.tmp`;
//   fs.writeFileSync(tempFile, JSON.stringify(manualReconciliation, null, 2));
//   fs.renameSync(tempFile, MANUAL_RECONCILIATION_FILE);
// }

// if (manualRecoveryNeeded) {
//   saveManualReconciliation();
// }

// // // Keep completed invoice records and unused PDFs for 1 day (24 hours).
// const INVOICE_RETENTION_MS = 1 * 24 * 60 * 60 * 1000;

// // Run cleanup every hour.
// // const PDF_CLEANUP_INTERVAL_MS = 60 * 60 * 1000;

// // ===== CBO 30-DAY CLEANUP HELPER =====
// async function cleanupCboRecords() {
//   try {
//     const result = await cboStorage.deleteExpiredRecords();
//     log(`[CBO cleanup] checked ${result.checked} records, deleted ${result.deleted}`);
//   } catch (err) {
//     log('[CBO cleanup] FAILED:', err.message);
//   }
// }
// // ===== END CBO HELPER =====


// function getInvoiceRetentionTimestamp(item) {
//   const retentionDate =
//     item.sentAt ||
//     item.failedAt ||
//     item.duplicateAt ||
//     item.updatedAt ||
//     item.queuedAt ||
//     item.preparedAt ||
//     item.sapCreationDate ||
//     item.preparedCreationDate;

//   const parsedDate = parseDate(retentionDate);
//   return parsedDate ? parsedDate.getTime() : null;
// }

// function cleanupExpiredInvoiceData() {
//   const expirationTime = Date.now() - INVOICE_RETENTION_MS;
//   let deletedRecords = 0;

//   state.queue = state.queue.filter((item) => {
//     if (["QUEUED", "PROCESSING"].includes(item.status)) {
//       return true;
//     }

//     const timestamp = getInvoiceRetentionTimestamp(item);
//     if (timestamp === null || timestamp > expirationTime) {
//       return true;
//     }

//     deletedRecords += 1;
//     return false;
//   });

//   // Clean SENT, FAILED and DUPLICATE invoice history after 24 hours.
// for (const records of [
//   state.sent,
//   state.failed,
//   state.duplicates,
// ]) {
//   for (const [key, item] of Object.entries(records)) {
//     const timestamp = getInvoiceRetentionTimestamp(item);

//     if (timestamp !== null && timestamp <= expirationTime) {
//       delete records[key];
//       deletedRecords += 1;
//     }
//   }
// }

//   if (deletedRecords > 0) {
//     saveState();
//     log(
//      `Invoice retention cleanup deleted ${deletedRecords} invoice record(s) older than 1 day.`
//     );
//   }
// }

// function cleanupExpiredPreparedPdfs() {
//   const expirationTime = Date.now() - INVOICE_RETENTION_MS;
//   const activePdfPaths = new Set(
//     state.queue
//       .filter((item) =>
//         ["QUEUED", "PROCESSING"].includes(item.status)
//       )
//       .map((item) =>
//         item.preparedPdfPath
//           ? path.resolve(item.preparedPdfPath)
//           : ""
//       )
//       .filter(Boolean)
//   );
//   let deletedCount = 0;

//   for (const entry of fs.readdirSync(PDF_DIR, { withFileTypes: true })) {
//     if (!entry.isFile() || path.extname(entry.name).toLowerCase() !== ".pdf") {
//       continue;
//     }

//     const pdfPath = path.join(PDF_DIR, entry.name);
//     if (activePdfPaths.has(path.resolve(pdfPath))) {
//       continue;
//     }

//     const stats = fs.statSync(pdfPath);
//     if (stats.mtimeMs > expirationTime) {
//       continue;
//     }

//     fs.unlinkSync(pdfPath);
//     deletedCount += 1;
//   }

//   if (deletedCount > 0) {
//     log(
//      `PDF retention cleanup deleted ${deletedCount} prepared PDF(s) older than 1 day.`
//     );
//   }
// }

// if (
//   correctedRejectedSentRecords ||
//   adjustedQueueDeadlines ||
//   skippedOlderQueueItems ||
//   migratedQueuePostingDates ||
//   clearedStaleFailureRecords ||
//   migratedDuplicateFailures ||
//   migratedFailedHistoryFields ||
//   migratedQueueFailures ||
//   recoveredProcessingItems ||
//   resetEarlyPreparations ||
//   resetPostalCodeCityPreparations ||
//   skippedPreviousDayQueueItems
// ) {
//   saveState();
//   if (correctedRejectedSentRecords) {
//     console.warn(
//       "Moved previously rejected INEBURA invoices from SENT to FAILED."
//     );
//   }
//   if (adjustedQueueDeadlines) {
//     console.log(
//       `Updated queued invoice deadlines to the configured ${delayMinutes}-minute delay.`
//     );
//   }
//   if (skippedOlderQueueItems) {
//     console.log(
//       "Skipped queued invoices with no saved SAP posting date."
//     );
//   }
//   if (migratedQueuePostingDates) {
//     console.log(
//       "Recovered missing queued SAP posting dates from validated invoice payloads."
//     );
//   }
//   if (clearedStaleFailureRecords) {
//     console.log(
//       "Cleared failed records for invoices already accepted by INEBURA."
//     );
//   }
//   if (migratedDuplicateFailures) {
//     console.log(
//       "Moved INEBURA duplicate rejections from Failed to Already Exists."
//     );
//   }
//   if (recoveredProcessingItems) {
//     console.warn(
//       "Requeued invoices left in PROCESSING when the backend stopped; INEBURA duplicate checks will prevent a second invoice from being created."
//     );
//   }
//   if (resetEarlyPreparations) {
//     console.log(
//       `Reset invoice checks completed before the ${preparationDelayMinutes}-minute check window.`
//     );
//   }
//   if (resetPostalCodeCityPreparations) {
//     console.log(
//       "Reset queued invoice payloads that used the postal code in the City field; they will be prepared again with the SAP city name."
//     );
//   }
//   if (skippedPreviousDayQueueItems) {
//     console.log(
//       `Skipped ${skippedPreviousDayQueueItems} unresolved invoice(s) with a prior-day SAP Posting Date; carry-forward is disabled.`
//     );
//   }
// }

// /* =========================================================
//    LOGGING
// ========================================================= */

// function log(...args) {
//   console.log(
//     new Date().toISOString(),
//     ...args
//   );
// }

// /* =========================================================
//    ENVIRONMENT HELPERS
// ========================================================= */

// function required(name) {
//   if (!process.env[name]) {
//     throw new Error(
//       `Missing environment variable: ${name}`
//     );
//   }

//   return process.env[name];
// }

// /* =========================================================
//    GENERAL HELPERS
// ========================================================= */

// function normalize(value) {
//   if (
//     value === null ||
//     value === undefined
//   ) {
//     return "";
//   }

//   return String(value).trim();
// }



// function parseDate(value) {
//   if (!value) {
//     return null;
//   }

//   const dateOnlyMatch = String(value).match(
//     /^(\d{2})[-/](\d{2})[-/](\d{4})$/
//   );

//   if (dateOnlyMatch) {
//     const day = Number(dateOnlyMatch[1]);
//     const month = Number(dateOnlyMatch[2]);
//     const year = Number(dateOnlyMatch[3]);
//     const date = new Date(Date.UTC(year, month - 1, day));

//     if (
//       date.getUTCFullYear() !== year ||
//       date.getUTCMonth() !== month - 1 ||
//       date.getUTCDate() !== day
//     ) {
//       return null;
//     }

//     return date;
//   }

//   // SAP OData V2 date format:
//   // /Date(1791244800000)/
//   const sapDateMatch = String(value).match(
//     /^\/Date\((\d+)(?:[+-]\d+)?\)\/$/
//   );

//   if (sapDateMatch) {
//     const date = new Date(Number(sapDateMatch[1]));

//     if (!Number.isNaN(date.getTime())) {
//       return date;
//     }

//     return null;
//   }
//   // Normal JavaScript/ISO date
//   const date = new Date(value);
//   if (Number.isNaN(date.getTime())) {
//     return null;
//   }
//   return date;
// }

// function formatDDMMYYYY(value) {
//   const date = parseDate(value);

//   if (!date) {
//     return "";
//   }

//   return (
//     `${String(date.getDate()).padStart(2, "0")}-` +
//     `${String(date.getMonth() + 1).padStart(2, "0")}-` +
//     `${date.getFullYear()}`
//   );
// }

// function formatInvoiceDueDate(value) {
//   const slashDateMatch = normalize(value).match(
//     /^(\d{2})\/(\d{2})\/(\d{4})$/
//   );

//   if (slashDateMatch) {
//     const [, day, month, year] = slashDateMatch;
//     const date = new Date(
//       Number(year),
//       Number(month) - 1,
//       Number(day)
//     );

//     if (
//       date.getFullYear() === Number(year) &&
//       date.getMonth() === Number(month) - 1 &&
//       date.getDate() === Number(day)
//     ) {
//       return `${day}-${month}-${year}`;
//     }

//     return "";
//   }

//   return formatDDMMYYYY(value);
// }

// function formatMonthYear(value) {
//   const date = parseDate(value);

//   if (!date) {
//     return "";
//   }

//   return date.toLocaleString(
//     "en-US",
//     {
//       month: "long",
//       year: "numeric",
//     }
//   );
// }

// function getTodaySAPKeyDate() {
//   const parts = new Intl.DateTimeFormat("en-CA", {
//     timeZone: "Asia/Kolkata",
//     year: "numeric",
//     month: "2-digit",
//     day: "2-digit",
//   }).formatToParts(new Date());

//   const values = {};

//   for (const part of parts) {
//     if (part.type !== "literal") {
//       values[part.type] = part.value;
//     }
//   }

//   return `${values.year}-${values.month}-${values.day}`;
// }

// // function isTodayInvoice(row) {
// //   return isTodayRecord(
// //     row.PostingDate || row["Posting Date"]
// //   );
// // }


// function getInvoiceEligibilityDate(row) {
//   const documentType = getAccountingDocumentType(row);

//   if (documentType === "DZ" || documentType === "DG") {
//     return row.AccountingDocumentCreationDate || "";
//   }

//   return row.PostingDate || row["Posting Date"] || "";
// }

// function isTodayInvoice(row) {
//   return isTodayRecord(getInvoiceEligibilityDate(row));
// }

// // KEEP this existing function
// function getItemPostingDate(item) {
//   if (item.preparedPostingDate || item.sapPostingDate) {
//     return item.preparedPostingDate || item.sapPostingDate;
//   }

//   const payload = Array.isArray(item.preparedPayload)
//     ? item.preparedPayload[0]
//     : item.preparedPayload;

//   return payload?.["Posting Date"] || "";
// }

// function getItemEligibilityDate(item) {
//   const documentType = getItemAccountingDocumentType(item);

//   if (documentType === "DZ" || documentType === "DG") {
//     return item.preparedCreationDate || item.sapCreationDate || "";
//   }

//   return (
//     item.preparedPostingDate ||
//     item.sapPostingDate ||
//     getItemPostingDate(item)
//   );
// }

// function skipPreviousDayQueueItem(
//   item,
//   eligibilityDate = getItemEligibilityDate(item)
// ) {
//   if (!eligibilityDate || isTodayRecord(eligibilityDate)) {
//     return false;
//   }

//   const documentType = getItemAccountingDocumentType(item);
//   const dateLabel =
//     documentType === "DZ" || documentType === "DG"
//       ? "Creation Date"
//       : "Posting Date";

//   const skippedAt = new Date().toISOString();

//   item.status = "SKIPPED";
//   item.error =
//     `Not processed: SAP ${dateLabel} ${formatDDMMYYYY(eligibilityDate) || eligibilityDate} ` +
//     `is not today (${getTodaySAPKeyDate()}); carry-forward is disabled.`;

//   item.skippedAt = skippedAt;
//   item.updatedAt = skippedAt;

//   return true;
// }




// function isTodayRecord(dateValue) {
//   if (!dateValue) {
//     return false;
//   }

//   const date = parseDate(dateValue);

//   if (!date || Number.isNaN(date.getTime())) {
//     return false;
//   }


//   const parts = new Intl.DateTimeFormat("en-CA", {
//     timeZone: "Asia/Kolkata",
//     year: "numeric",
//     month: "2-digit",
//     day: "2-digit",
//   }).formatToParts(date);

//   const values = {};

//   for (const part of parts) {
//     if (part.type !== "literal") {
//       values[part.type] = part.value;
//     }
//   }

//   const recordDate =
//     `${values.year}-${values.month}-${values.day}`;

//   return recordDate === getTodaySAPKeyDate();
// }

// function getIndiaDateKey(dateValue) {
//   const date = parseDate(dateValue);
//   if (!date || Number.isNaN(date.getTime())) {
//     return "";
//   }

//   const parts = new Intl.DateTimeFormat("en-CA", {
//     timeZone: "Asia/Kolkata",
//     year: "numeric",
//     month: "2-digit",
//     day: "2-digit",
//   }).formatToParts(date);
//   const values = {};

//   for (const part of parts) {
//     if (part.type !== "literal") {
//       values[part.type] = part.value;
//     }
//   }

//   return `${values.year}-${values.month}-${values.day}`;
// }

// function getInvoiceCreationDate(item) {
//   return (
//     item.sapCreationDate ||
//     item.preparedCreationDate ||
//     ""
//   );
// }

// function getFailedInvoiceDateRange(now = new Date()) {
//   const endDate = getIndiaDateKey(now);
//   const end = new Date(`${endDate}T00:00:00.000Z`);
//   end.setUTCDate(1);
//   end.setUTCMonth(end.getUTCMonth() - 1);
//   return {
//     startDate: end.toISOString().slice(0, 10),
//     endDate,
//   };
// }

// function getFailedInvoiceHistoryDate(item) {
//   const createdDate =
//     item.sapCreatedDate ||
//     getInvoiceCreationDate(item) ||
//     item.failedAt;
//   return getIndiaDateKey(createdDate);
// }

// function isWithinFailedInvoiceRetryRange(item, range = getFailedInvoiceDateRange()) {
//   const relevantDates = [
//     getFailedInvoiceHistoryDate(item),
//     getIndiaDateKey(item.failedAt),
//     getIndiaDateKey(item.lastRetryDate),
//   ].filter(Boolean);

//   return relevantDates.some(
//     (date) => date >= range.startDate && date <= range.endDate
//   );
// }

// function buildDailyInvoiceReport(dateKey) {
//   const records = new Map();
//   const allItems = [
//     ...state.queue,
//     ...Object.values(state.failed),
//     ...Object.values(state.sent),
//   ];

//   for (const item of allItems) {
//    const postingDate = getItemPostingDate(item);

// if (getIndiaDateKey(postingDate) !== dateKey) {
//   continue;
// }

//     const key =
//       item.key ||
//       `${item.companyCode || ""}|${item.accountingDoc || ""}|${item.invoiceNo || ""}`;
//     if (!key) {
//       continue;
//     }

//     const previous = records.get(key) || {};
//     records.set(key, {
//       ...previous,
//       key,
//       invoiceNo:
//         item.preparedInvoiceNo || item.invoiceNo || previous.invoiceNo || "",
//       accountingDoc:
//         item.preparedAccountingDoc || item.accountingDoc || previous.accountingDoc || "",
//       accountingDocumentType:
//         item.preparedAccountingDocumentType ||
//         item.accountingDocumentType ||
//         getItemAccountingDocumentType(item) ||
//         previous.accountingDocumentType ||
//         "",
//       signedPdfSent:
//         item.signedPdfSent ??
//         previous.signedPdfSent ??
//         null,
//       pdfSource:
//         item.pdfSource ||
//         previous.pdfSource ||
//         "",
//       creationDate: getInvoiceCreationDate(item),
//       status:
//         previous.status === "SENT"
//           ? "SENT"
//           : item.status || previous.status || "DISCOVERED",
//       error: item.error || item.preparationError || previous.error || "",
//       failedAt: item.failedAt || previous.failedAt || "",
//       sentAt: item.sentAt || previous.sentAt || "",
//     });
//   }

//   for (const [key, item] of Object.entries(state.failed)) {
//     if (getIndiaDateKey(getInvoiceCreationDate(item)) !== dateKey) {
//       continue;
//     }

//     const previous = records.get(key) || {};
//     if (previous.status === "SENT") {
//       continue;
//     }

//     records.set(key, {
//       ...previous,
//       key,
//       invoiceNo: item.preparedInvoiceNo || item.invoiceNo || previous.invoiceNo || "",
//       accountingDoc: item.preparedAccountingDoc || item.accountingDoc || previous.accountingDoc || "",
//       accountingDocumentType:
//         item.preparedAccountingDocumentType ||
//         item.accountingDocumentType ||
//         getItemAccountingDocumentType(item) ||
//         previous.accountingDocumentType ||
//         "",
//       creationDate: getInvoiceCreationDate(item),
//       status: "FAILED",
//       error: item.error || item.preparationError || "Invoice failed without an error message.",
//       failedAt: item.failedAt || "",
//     });
//   }

//   for (const [key, item] of Object.entries(state.sent)) {
//     if (getIndiaDateKey(getInvoiceCreationDate(item)) !== dateKey) {
//       continue;
//     }

//     const previous = records.get(key) || {};
//     records.set(key, {
//       ...previous,
//       key,
//       invoiceNo: item.invoiceNo || previous.invoiceNo || "",
//       invoiceNumber: item.invoiceNo || previous.invoiceNumber || "",
//       accountingDoc: item.accountingDoc || previous.accountingDoc || "",
//       accountingDocument:
//         item.accountingDoc || previous.accountingDocument || "",
//       accountingDocumentType:
//         item.accountingDocumentType ||
//         previous.accountingDocumentType ||
//         "",
//       signedPdfSent:
//         item.signedPdfSent ??
//         previous.signedPdfSent ??
//         null,
//       pdfSource:
//         item.pdfSource ||
//         previous.pdfSource ||
//         "",
//       creationDate: getInvoiceCreationDate(item),
//       status: "SENT",
//       error: "",
//       sentAt: item.sentAt || previous.sentAt || "",
//     });
//   }

//   const invoices = [...records.values()].sort((a, b) =>
//     String(a.invoiceNo).localeCompare(String(b.invoiceNo))
//   );

//   return {
//     date: dateKey,
//     source: "Integration-tracked SAP invoices",
//     created: invoices.length,
//     sent: invoices.filter((item) => item.status === "SENT").length,
//     failed: invoices.filter((item) => item.status === "FAILED").length,
//     queued: invoices.filter((item) => item.status === "QUEUED").length,
//     other: invoices.filter(
//       (item) =>
//         !["SENT", "FAILED", "QUEUED", "PROCESSING", "READY"].includes(item.status)
//     ).length,
//     invoices,
//   };
// }

// /* =========================================================
//    PROFIT CENTER CONFIGURATION
// ========================================================= */

// function parseAllowedProfitCenters() {
    
//   return (
//     process.env.ALLOWED_PROFIT_CENTERS || ""
//   )
//     .split(",")
//     .map((value) => value.trim())
//     .filter(Boolean);
// }

// function isAllowedProfitCenter(
//   profitCenter
// ) {
//   const allowed =
//     parseAllowedProfitCenters();

//   /*
//     If no profit centers are configured,
//     allow everything.
//   */

//   if (!allowed.length) {
//     return true;
//   }

//   return allowed.includes(
//     profitCenter
//   );
// }

// /* =========================================================
//    SAP AXIOS CLIENT
// ========================================================= */

// function getSAPClient(documentType = "RV") {
//   const useDZCredentials = ["DZ", "DG"].includes(
//     String(documentType).toUpperCase()
//   );

//   const baseURL = required("SAP_BASE_URL").replace(/\/+$/, "");

//   const username = required(
//     useDZCredentials ? "SAP_DZ_USERNAME" : "SAP_USERNAME"
//   );

//   const password = required(
//     useDZCredentials ? "SAP_DZ_PASSWORD" : "SAP_PASSWORD"
//   );

//   return axios.create({
//     baseURL,
//     timeout: Number(process.env.SAP_TIMEOUT_MS || 60000),
//     auth: { username, password },
//     headers: { Accept: "application/json" },
//   });
// }


// /* =========================================================
//    ODATA RESULT HANDLER
// ========================================================= */

// function getResultRows(payload) {
//   /*
//     OData V2
//   */

//   if (
//     payload?.d?.results
//   ) {
//     return payload.d.results;
//   }

//   /*
//     OData V4
//   */

//   if (
//     Array.isArray(payload?.value)
//   ) {
//     return payload.value;
//   }

//   /*
//     Direct array
//   */

//   if (Array.isArray(payload)) {
//     return payload;
//   }

//   return [];
// }

// /* =========================================================
//    SAP FIELD HELPERS
// ========================================================= */

// function getAccountingDoc(row) {
//   return normalize(
//     row.AccountingDocument ||
//       row.AccountingDocumentNumber ||
//       row.AccountingDocNumber ||
//       row.AccountingDocumentNo ||
//       row.JournalEntry ||
//       row.JournalEntryNumber
//   );
// }

// function getCompanyCode(row) {
//   return normalize(
//     row.CompanyCode ||
//       row.Company_Code ||
//       row.Companycode
//   );
// }

// function filterIntegrationCompanyCode(rows) {
//   return rows.filter((row) => getCompanyCode(row) === "1000");
// }

// function getProfitCenter(row) {
//   return normalize(
//     row.SPROFIT_CENTRE ||
//       row.ProfitCenter ||
//       row.Profit_Center ||
//       row.Profitcentre ||
//       row.ProfitCentre
//   );
// }


// // function getSAPCity(row) {
// //   return normalize(row.CityName);
// // }

// function getSAPCity(row) {
//   const preferredCity = normalize(row.YY1_City_PTD);

//   if (preferredCity && preferredCity.toUpperCase() !== "MULTIPLE") {
//     return preferredCity;
//   }

//   return normalize(row.CityName);
// }


// function getClientFromProfitCenter(profitCenter) {
//   const clientByProfitCenter = {
//     IFMSSAAAAA: "IFM",
//     IFMCHAAAAA: "IFM",
//     IFMPCAAAAA: "IFM",
//     IFMHSAAAAA: "IFM",
//     IFSCSAAAAA: "Food",
//     IFMCCAAAAA: "IFM",
//     IFSCSAAAFH: "Archer",
//     IFSICAAAAA: "Food",
//     IFMSSAAAFM: "Archer",
//     IFMHEAAAAA: "IFM",
//     IAMMETAAAA: "Hofincons",
//     IAMGOVAAAA: "Hofincons",
//     IAMINDAAAA: "Hofincons",
//     IAMSMIAAAA: "Hofincons",
//     IAMWDIAAAA: "Hofincons",
//     IAMCPWAAAA: "Hofincons",
//     IAMPWRAAAA: "Hofincons",
//     IAMPANAAAA: "Hofincons",
//     IAMOAGAAAA: "Hofincons",
//     IAMDAMAAAA: "Hofincons",
//     IAMPHAAAAA: "Hofincons",
//     IAMREPAAAA: "Hofincons",
//     IAMUTPAAAA: "Hofincons",
//   };

//   return clientByProfitCenter[
//     normalize(profitCenter).toUpperCase()
//   ] || "";
// }

// function getInvoiceNumber(row) {
//   const documentType = getAccountingDocumentType(row);

//   if (documentType === "DZ") {
//     return getAccountingDoc(row);
//   }

//   if (["RV", "DG"].includes(documentType)) {
//     return normalize(row.DocumentReferenceID);
//   }

//   // Preserve existing DR logic
//   return normalize(
//     row.InvoiceNumber ||
//     row.InvoiceNo ||
//     row.BillingDocument ||
//     row.ODN ||
//     row.DocumentReferenceID
//   );
// }


// //
// function getBillingDocumentCandidates(row) {
//   const documentType = getAccountingDocumentType(row);

//   // RV: AssignmentReference only
//   if (documentType === "RV") {
//     const ref = normalize(row.AssignmentReference);
//     return ref ? [ref] : [];
//   }

//   // DG: ReferenceDocument only
//   if (documentType === "DG") {
//     const ref = normalize(row.ReferenceDocument);
//     return ref ? [ref] : [];
//   }

//   // DR, DZ and other types: preserve OLD candidate logic
//   const candidates = [
//     row.BillingDocument,
//     row.BillingDocumentNumber,
//     row.BillingDocumentNo,
//     row.AssignmentReference,
//     getInvoiceNumber(row),
//   ];

//   return [...new Set(
//     candidates.map(normalize).filter(Boolean)
//   )];
// }


// /* =========================================================
//    UNIQUE INVOICE KEY
// ========================================================= */

// function makeInvoiceKey(row) {
//   const companyCode =
//     getCompanyCode(row);

//   const accountingDoc =
//     getAccountingDoc(row);

//   const invoiceNo =
//     getInvoiceNumber(row);

//   return (
//     `${companyCode}|` +
//     `${accountingDoc}|` +
//     `${invoiceNo}`
//   );
// }





// /* =========================================================
//    SAP AR AGING API
// ========================================================= */


// function getDetailedSAPApiError(apiName, error) {
//   const status = error.response?.status;
//   const responseData = error.response?.data;
//   const requestUrl = error.config?.url || "";

//   let responseText = "";

//   if (responseData) {
//     responseText =
//       typeof responseData === "string"
//         ? responseData
//         : JSON.stringify(responseData, null, 2);
//   }

//   return [
//     `${apiName} FAILED`,
//     status ? `HTTP Status: ${status}` : "",
//     requestUrl ? `URL: ${requestUrl}` : "",
//     responseText
//       ? `SAP Response: ${responseText}`
//       : `Error: ${error.message}`,
//   ]
//     .filter(Boolean)
//     .join(" | ");
// }

// function logSAPApiError(apiName, error) {
//   const detailedError = getDetailedSAPApiError(apiName, error);

//   console.error("❌", detailedError);

//   return detailedError;
// }




// async function fetchAgingRows() {
//   const client = getSAPClient();

//   const basePath = required(
//     "SAP_AR_AGING_PATH"
//   ).replace(/\/+$/, "");

//   const keyDate = getTodaySAPKeyDate();

//   const endpoint =
//     `${basePath}(P_KeyDate=datetime'${keyDate}T00:00:00')/Results`;

//   const top =
//     process.env.SAP_AR_AGING_TOP || "1000";

//   log(
//     "Fetching SAP AR Aging:",
//     endpoint
//   );

//  let response;

// try {
//   response = await client.get(endpoint, {
//     params: {
//       $top: top,
//       $orderby: "AccountingDocumentCreationDate desc,AccountingDocument desc",
//       $format: "json",
//     },
//   });
// } catch (error) {
//   const detailedError = logSAPApiError(
//     "RV/DR AR AGING API",
//     error
//   );

//   throw new Error(detailedError);
// }
//   return filterIntegrationCompanyCode(
//     getResultRows(response.data)
//   );
// }

// async function fetchHistoricalAgingRows(keyDate) {
//   const client = getSAPClient();
//   const basePath = required("SAP_AR_AGING_PATH").replace(/\/+$/, "");
//   const endpoint =
//     `${basePath}(P_KeyDate=datetime'${keyDate}T00:00:00')/Results`;
//   const top = process.env.SAP_AR_AGING_TOP || "1000";

//   log("Fetching SAP AR Aging for manual reconciliation:", endpoint);

//   const response = await client.get(endpoint, {
//     params: {
//       $top: top,
//       $orderby: "AccountingDocumentCreationDate desc,AccountingDocument desc",
//       $format: "json",
//     },
//   });

//   return filterIntegrationCompanyCode(getResultRows(response.data));
// }

// // DZ invoices are not included in the AR Aging response, so we need to fetch them separately

// async function fetchDZAgingRows() {
//   const client = getSAPClient("DZ");

//   const basePath = required("SAP_DZ_API_PATH").replace(/\/+$/, "");

//   const keyDate = getTodaySAPKeyDate();

// const endpoint = basePath;

//   const top = process.env.SAP_DZ_API_TOP || "5000";

//   log("Fetching SAP DZ API:", endpoint);

//   let response;

// try {
//  const nextDate = new Date(
//   new Date(`${keyDate}T00:00:00Z`).getTime() + 86400000
// ).toISOString().slice(0, 10);

// const dzFilter =
//   `AccountingDocumentType eq 'DZ' and ` +
//   `AccountingDocumentCreationDate ge datetime'${keyDate}T00:00:00' and ` +
//   `AccountingDocumentCreationDate lt datetime'${nextDate}T00:00:00'`;

// response = await client.get(endpoint, {
//   params: {
//     $top: top,
//     $filter: dzFilter,
//     $format: "json",
//   },
// });
// } catch (error) {
//   const detailedError = logSAPApiError(
//     "DZ FBL5N API",
//     error
//   );

//   throw new Error(detailedError);
// }

//  const rawDZRows = getResultRows(response.data);

//  const dzTodayRows = rawDZRows.filter((row) =>
//   isTodayRecord(row.AccountingDocumentCreationDate)
// );

// console.log("DZ records for today:", dzTodayRows.length);

// console.log(
//   "Today's DZ invoices:",
//   dzTodayRows.map((row) => ({
//     AccountingDocument: row.AccountingDocument,
//     AccountingDocumentType: row.AccountingDocumentType,
//     PostingDate: row.PostingDate,
//     Customer: row.Customer,
//     ProfitCenter: row.ProfitCenter,
//     SpecialGLCode: row.SpecialGLCode,
//   }))
// );



// console.log("========== DZ API DEBUG ==========");
// console.log("Total DZ API records:", rawDZRows.length);

// if (rawDZRows.length > 0) {
//   console.log(
//     "DZ API FIELD NAMES:",
//     Object.keys(rawDZRows[0])
//   );

//   console.log(
//     "DZ API FIRST RECORD:",
//     JSON.stringify(rawDZRows[0], null, 2)
//   );
// }

// const filteredDZRows = filterIntegrationCompanyCode(rawDZRows);

// console.log("DZ records after company code filter:", filteredDZRows.length);

// console.log(
//   "DZ document type values:",
//   [...new Set(rawDZRows.map(row => JSON.stringify({
//     AccountingDocumentType: row.AccountingDocumentType,
//     JournalEntryType: row.JournalEntryType
//   })))]
// );

// console.log("==================================");

// return filteredDZRows;
// }



// async function fetchHistoricalDZAgingRows(fromDate, toDate) {
//   const client = getSAPClient("DZ");

//   const basePath = required("SAP_DZ_API_PATH").replace(/\/+$/, "");
//   const top = process.env.SAP_DZ_API_TOP || "5000";

//   // Include the complete selected date range.
//   const nextDate = new Date(
//     new Date(`${toDate}T00:00:00Z`).getTime() + 86400000
//   ).toISOString().slice(0, 10);

// const dzFilter =
//   `AccountingDocumentType eq 'DZ' and ` +
//   `AccountingDocumentCreationDate ge datetime'${fromDate}T00:00:00' and ` +
//   `AccountingDocumentCreationDate lt datetime'${nextDate}T00:00:00'`;


//   log("Fetching historical DZ invoices:", {
//     fromDate,
//     toDate,
//     endpoint: basePath,
//     filter: dzFilter,
//   });

//   try {
//     const response = await client.get(basePath, {
//       params: {
//         $top: top,
//         $filter: dzFilter,
//         $format: "json",
//       },
//     });

//     const rows = filterIntegrationCompanyCode(
//       getResultRows(response.data)
//     );

//     console.log("HISTORICAL DZ RESULT:", {
//       totalRows: rows.length,
//       fromDate,
//       toDate,
//       documentTypes: [
//         ...new Set(rows.map(getAccountingDocumentType)),
//       ],
//       accountingDocuments: rows.map(
//         row => row.AccountingDocument
//       ),
//     });

//     return rows;
//   } catch (error) {
//     logSAPApiError("Historical DZ API", error);
//     throw error;
//   }
// }


// // 

// // DG invoices: same DZ API URL and DZ credentials, with DG document filter.
// async function fetchDGAgingRows() {
//   const client = getSAPClient("DG");
//   const endpoint = required("SAP_DZ_API_PATH").replace(/\/+$/, "");
//   const keyDate = getTodaySAPKeyDate();

//   const nextDate = new Date(
//     new Date(`${keyDate}T00:00:00Z`).getTime() + 86400000
//   ).toISOString().slice(0, 10);

// const dgFilter =
//   `AccountingDocumentType eq 'DG' and ` +
//   `AccountingDocumentCreationDate ge datetime'${keyDate}T00:00:00' and ` +
//   `AccountingDocumentCreationDate lt datetime'${nextDate}T00:00:00'`;

//   log("Fetching SAP DG API using DZ endpoint:", endpoint);

//   try {
//     const response = await client.get(endpoint, {
//       params: {
//         $top: process.env.SAP_DZ_API_TOP || "5000",
//         $filter: dgFilter,
//         $format: "json",
//       },
//     });

//     const rows = filterIntegrationCompanyCode(
//       getResultRows(response.data)
//     );

//     log("DG records fetched:", rows.length);
//     return rows.filter(
//       row => getAccountingDocumentType(row) === "DG"
//     );
//   } catch (error) {
//     logSAPApiError("DG API (DZ endpoint)", error);
//     throw error;
//   }
// }

// async function fetchHistoricalDGAgingRows(fromDate, toDate) {
//   const client = getSAPClient("DG");
//   const endpoint = required("SAP_DZ_API_PATH").replace(/\/+$/, "");
//   const top = process.env.SAP_DZ_API_TOP || "5000";

//   const nextDate = new Date(
//     new Date(`${toDate}T00:00:00Z`).getTime() + 86400000
//   ).toISOString().slice(0, 10);

//   const dgFilter =
//   `AccountingDocumentType eq 'DG' and ` +
//   `AccountingDocumentCreationDate ge datetime'${fromDate}T00:00:00' and ` +
//   `AccountingDocumentCreationDate lt datetime'${nextDate}T00:00:00'`;

//   log("Fetching historical DG invoices:", {
//     fromDate,
//     toDate,
//     endpoint,
//     filter: dgFilter,
//   });

//   try {
//     const response = await client.get(endpoint, {
//       params: {
//         $top: top,
//         $filter: dgFilter,
//         $format: "json",
//       },
//     });

//     return filterIntegrationCompanyCode(
//       getResultRows(response.data)
//     ).filter(
//       row => getAccountingDocumentType(row) === "DG"
//     );
//   } catch (error) {
//     logSAPApiError("Historical DG API (DZ endpoint)", error);
//     throw error;
//   }
// }



// //

// // Fetch RV + DR from existing AR Aging API
// // Fetch DZ from the new FBL5N API

// async function fetchAllSAPRows() {
//   const [rvDrRows, dzRows, dgRows] = await Promise.all([
//     fetchAgingRows(),
//     fetchDZAgingRows(),
//     fetchDGAgingRows(),
//   ]);

//   const filteredRVDR = rvDrRows.filter(row => {
//     const type = getAccountingDocumentType(row);
//     return type === "RV" || type === "DR";
//   });

//   const filteredDZ = dzRows.filter(
//     row => getAccountingDocumentType(row) === "DZ"
//   );

//   const filteredDG = dgRows.filter(
//     row => getAccountingDocumentType(row) === "DG"
//   );

//   return [
//     ...filteredRVDR,
//     ...filteredDZ,
//     ...filteredDG,
//   ];
// }



// // 


// function validateFourReferenceMatch(sapRow, queueItem) {
//   const documentType = getAccountingDocumentType(sapRow);

//   const references = [
//     {
//       name: "DocumentReferenceID",
//       sap: normalize(sapRow?.DocumentReferenceID),
//       queue: normalize(queueItem?.documentReferenceID),
//     },
//     {
//       name: "AccountingDocument",
//       sap: getAccountingDoc(sapRow),
//       queue: normalize(queueItem?.accountingDoc),
//     },
//     {
//       name: "AccountingDocumentType",
//       sap: documentType,
//       queue: normalize(queueItem?.accountingDocumentType).toUpperCase(),
//     },
//   ];

//   if (documentType === "RV") {
//     references.push({
//       name: "AssignmentReference",
//       sap: normalize(sapRow?.AssignmentReference),
//       queue: normalize(queueItem?.assignmentReference),
//     });
//   } else if (documentType === "DG") {
//     references.push({
//       name: "ReferenceDocument",
//       sap: normalize(sapRow?.ReferenceDocument),
//       queue: normalize(queueItem?.referenceDocument),
//     });
//   } else {
//     throw new Error(
//       `Unsupported document type for four-reference validation: ${documentType}`
//     );
//   }

//   const missing = references.filter(
//     ref => !ref.sap || !ref.queue
//   );

//   if (missing.length > 0) {
//     throw new Error(
//       `Four-reference validation failed: Missing ${missing.map(ref => ref.name).join(", ")}.`
//     );
//   }

//   const mismatches = references.filter(
//     ref => ref.sap !== ref.queue
//   );

//   if (mismatches.length > 0) {
//     throw new Error(
//       `Four-reference validation failed: ${mismatches.map(ref =>
//         `${ref.name} (SAP=${ref.sap}, Queue=${ref.queue})`
//       ).join("; ")}`
//     );
//   }

//   log("FOUR-REFERENCE VALIDATION SUCCESS:", {
//     DocumentReferenceID: references[0].sap,
//     AccountingDocument: references[1].sap,
//     AccountingDocumentType: references[2].sap,
//     TypeSpecificReference: references[3].sap,
//   });

//   return true;
// }

// /* =========================================================
//    FIND LATEST SAP RECORD
// ========================================================= */


// async function fetchLatestInvoiceFromSAP(
//   queueItem,
//   agingRowsPromise
// ) {
//   const rows = await (
//     agingRowsPromise || fetchAllSAPRows()
//   );

//   const queueDocumentType = normalize(
//     queueItem.accountingDocumentType
//   ).toUpperCase();

//   let eligibleRows = rows;

//   // RV and DG must be searched only in their own API results.
//   // fetchAllSAPRows() already keeps RV and DG records separate
//   // before combining the results.
//   if (["RV", "DG"].includes(queueDocumentType)) {
//     eligibleRows = rows.filter(
//       row =>
//         getAccountingDocumentType(row) === queueDocumentType
//     );
//   }

//   let match;

//   if (["RV", "DG"].includes(queueDocumentType)) {
//     match = eligibleRows.find(row => {
//       try {
//         validateFourReferenceMatch(row, queueItem);
//         return true;
//       } catch {
//         return false;
//       }
//     });
//   } else {
//     match = eligibleRows.find(row => {
//       return (
//         makeInvoiceKey(row) === queueItem.key ||
//         (
//           getCompanyCode(row) === queueItem.companyCode &&
//           getAccountingDoc(row) === queueItem.accountingDoc
//         )
//       );
//     });
//   }

//   if (!match) {
//     throw new Error(
//       `Invoice ${queueItem.key} was not found with all required references in the latest SAP response.`
//     );
//   }

//   // Validate again to make sure the selected record is exact.
//   if (["RV", "DG"].includes(queueDocumentType)) {
//     validateFourReferenceMatch(match, queueItem);
//   }

//   return match;
// }


// /* =========================================================
//    SAP SIGNED GOS ATTACHMENT
// ========================================================= */



// async function fetchBillingPdf(
//   billingDocument,
//   documentType = "RV"
// ) {
//   const client = getSAPClient(documentType);

//   const quoteODataValue = (value) =>
//     `'${String(value).replace(/'/g, "''")}'`;

//   // STEP 1: Retrieve attachment metadata dynamically
//   const metadataPath =
//     "/sap/opu/odata/sap/API_CV_ATTACHMENT_SRV/GetAllOriginals";

//   const metadataUrl =
//     `${metadataPath}?BusinessObjectTypeName=${quoteODataValue("VBRK")}` +
//     `&LinkedSAPObjectKey=${quoteODataValue(billingDocument)}` +
//     `&$format=json`;

//   log("========== GOS METADATA LOOKUP ==========");
//   log("Document Type:", documentType);
//   log("Billing Document:", billingDocument);
//   log("Metadata URL:", metadataUrl);

//   const metadataResponse = await client.get(metadataUrl, {
//     headers: {
//       Accept: "application/json"
//     }
//   });

//   const attachments =
//     metadataResponse.data?.d?.results || [];

//   log("Attachments Found:", attachments.length);

//   // STEP 2: Select only PDF attachment linked to this billing document
//   const pdfAttachments = attachments.filter((item) =>
//     item.LinkedSAPObjectKey === billingDocument &&

//     item.BusinessObjectTypeName === "VBRK" &&
//     item.MimeType?.toLowerCase() === "application/pdf" &&
//     item.DocumentInfoRecordDocType === "GOS"
//   );

//   if (pdfAttachments.length === 0) {
//     throw new Error(
//       `No PDF GOS attachment found for billing document ${billingDocument}`
//     );
//   }

 

//   const attachment = pdfAttachments[0];

//   log("Selected Attachment:", attachment.FileName);
//   log("Document Number:", attachment.DocumentInfoRecordDocNumber);
//   log("Logical Document:", attachment.LogicalDocument);
//   log("Archive Document ID:", attachment.ArchiveDocumentID);

//   // STEP 3: Build the actual attachment content URL
//   const pdfPath =
//     "/sap/opu/odata/sap/API_CV_ATTACHMENT_SRV/AttachmentContentSet";

//   const attachmentKey = [
//     `DocumentInfoRecordDocType=${quoteODataValue(attachment.DocumentInfoRecordDocType)}`,
//     `DocumentInfoRecordDocNumber=${quoteODataValue(attachment.DocumentInfoRecordDocNumber)}`,
//     `DocumentInfoRecordDocVersion=${quoteODataValue(attachment.DocumentInfoRecordDocVersion || "")}`,
//     `DocumentInfoRecordDocPart=${quoteODataValue(attachment.DocumentInfoRecordDocPart || "")}`,
//     `LogicalDocument=${quoteODataValue(attachment.LogicalDocument)}`,
//     `ArchiveDocumentID=${quoteODataValue(attachment.ArchiveDocumentID)}`,
//     `LinkedSAPObjectKey=${quoteODataValue(attachment.LinkedSAPObjectKey)}`,
//     `BusinessObjectTypeName=${quoteODataValue(attachment.BusinessObjectTypeName)}`
//   ].join(",");

//   const attachmentUrl =
//     `${pdfPath}(${attachmentKey})/$value`;

//   // STEP 4: Download correct PDF
//   const response = await client.get(attachmentUrl, {
//     responseType: "arraybuffer",
//     headers: {
//       Accept: "application/pdf"
//     }
//   });

//   const buffer = Buffer.isBuffer(response.data)
//     ? response.data
//     : Buffer.from(response.data);

//   if (!buffer.length) {
//     throw new Error(
//       `Empty PDF received for ${billingDocument}`
//     );
//   }

//   if (buffer.subarray(0, 4).toString("ascii") !== "%PDF") {
//     throw new Error(
//       `Invalid PDF received for ${billingDocument}`
//     );
//   }

//   log("Downloaded PDF:", attachment.FileName);
//   log("Downloaded PDF Size:", buffer.length);
//   log("PDF Header:", buffer.subarray(0, 4).toString("ascii"));
//   log("========== GOS PDF FETCH SUCCESS ==========");

//   return buffer;
// }


// // DG logic 

// async function verifyPdfIdentity(
//   pdfBuffer,
//   expectedInvoiceNo,
//   billingDocument
// ) {
//   if (!Buffer.isBuffer(pdfBuffer) || !pdfBuffer.length) {
//     throw new Error("PDF is empty. Identity verification blocked.");
//   }

//   if (pdfBuffer.subarray(0, 4).toString("ascii") !== "%PDF") {
//     throw new Error("Invalid PDF header.");
//   }

//   const pdfjsLib = await import("pdfjs-dist/legacy/build/pdf.mjs");

//   const pdf = await pdfjsLib.getDocument({
//     data: new Uint8Array(pdfBuffer),
//   }).promise;

//   let extractedText = "";

//   for (let pageNo = 1; pageNo <= pdf.numPages; pageNo++) {
//     const page = await pdf.getPage(pageNo);
//     const content = await page.getTextContent();

//     extractedText += content.items
//       .map(item => item.str || "")
//       .join(" ");
//   }

//   const normalizedPdfText = extractedText
//     .replace(/\s+/g, "")
//     .toUpperCase();
//     log("========== PDF IDENTITY DEBUG ==========");
// log("Expected Invoice:", expectedInvoiceNo);
// log("Billing Document:", billingDocument);
// log("PDF Page Count:", pdf.numPages);
// log("Extracted PDF Text Length:", extractedText.length);
// log("Extracted PDF Text Preview:", extractedText.substring(0, 2000));
// log("Invoice Found:", normalizedPdfText.includes(
//   String(expectedInvoiceNo || "")
//     .replace(/\s+/g, "")
//     .toUpperCase()
// ));
// log("========================================");

//   const normalizedInvoiceNo = String(expectedInvoiceNo || "")
//     .replace(/\s+/g, "")
//     .toUpperCase();

//   if (!normalizedInvoiceNo) {
//     throw new Error("Expected invoice number is missing.");
//   }

//   if (!normalizedPdfText.includes(normalizedInvoiceNo)) {
//     throw new Error(
//       `PDF IDENTITY MISMATCH: Expected invoice ${expectedInvoiceNo}, billing document ${billingDocument}.`
//     );
//   }

//   log("PDF IDENTITY VERIFIED:", {
//     invoiceNo: expectedInvoiceNo,
//     billingDocument,
//   });

//   return true;
// }



// // DG CREDIT NOTE PDF — SAP GetPDF API
// async function fetchDGBillingPdf(billingDocument) {
//   if (!billingDocument) {
//     throw new Error("DG billing document reference is missing.");
//   }

//   const client = getSAPClient("DZ");

//   const endpoint =
//     "/sap/opu/odata/sap/API_BILLING_DOCUMENT_SRV/GetPDF";

//   let response;

//   try {
//     response = await client.get(endpoint, {
//       params: {
//         BillingDocument: billingDocument,
//       },
//       headers: {
//         Accept: "application/xml, application/json",
//       },
//     });
//   } catch (error) {
//     throw new Error(
//       `DG GetPDF API failed: ${
//         error.response?.status || ""
//       } ${error.message}`
//     );
//   }

//   // SAP response can be XML or JSON.
//   let base64 = "";

//   if (typeof response.data === "string") {
//     const match = response.data.match(
//       /<[^>]*BillingDocumentBinary[^>]*>([\s\S]*?)<\/[^>]*BillingDocumentBinary>/
//     );

//     base64 = match?.[1]?.trim() || "";
//   } else {
//     base64 =
//       response.data?.d?.BillingDocumentBinary ||
//       response.data?.BillingDocumentBinary ||
//       response.data?.d?.GetPDF?.BillingDocumentBinary ||
//       "";
//   }

//   if (!base64) {
//     throw new Error(
//       `SAP GetPDF returned no BillingDocumentBinary for ${billingDocument}.`
//     );
//   }

//   // Remove whitespace from Base64 response.
//   base64 = base64.replace(/\s/g, "");

//   const pdfBuffer = Buffer.from(base64, "base64");

//   if (
//     !pdfBuffer.length ||
//     pdfBuffer.subarray(0, 4).toString("ascii") !== "%PDF"
//   ) {
//     throw new Error(
//       `SAP GetPDF returned an invalid PDF for ${billingDocument}.`
//     );
//   }

//   log(
//     `DG PDF successfully fetched from SAP GetPDF: ${billingDocument}`
//   );

//   return pdfBuffer;
// }





// function isBillingPdfNotFound(error) {
//   return /HTTP 404/i
//     .test(error.message);
// }

// async function findBillingDocumentByAccountingDocument(
//   accountingDocument
// ) {
//   const accountingDocumentNumber = normalize(accountingDocument);
//   if (!accountingDocumentNumber) {
//     return "";
//   }

//   const client = getSAPClient();
//   const lookupPath =
//     process.env.SAP_BILLING_DOCUMENT_PATH ||
//     "/sap/opu/odata/sap/API_BILLING_DOCUMENT_SRV/A_BillingDocument";
//   const escapedAccountingDocument =
//     accountingDocumentNumber.replace(/'/g, "''");
//   const response = await client.get(lookupPath, {
//     params: {
//       $filter: `AccountingDocument eq '${escapedAccountingDocument}'`,
//       $select: "BillingDocument,AccountingDocument",
//       $top: 2,
//       $format: "json",
//     },
//   });
//   const documents = getResultRows(response.data).filter(
//     (document) =>
//       normalize(document.AccountingDocument) === accountingDocumentNumber &&
//       normalize(document.BillingDocument)
//   );

//   if (documents.length > 1) {
//     throw new Error(
//       `SAP returned multiple billing documents for accounting document ${accountingDocumentNumber}; cannot safely select a PDF.`
//     );
//   }

//   return normalize(documents[0]?.BillingDocument);
// }




// async function fetchBillingPdfFromCandidates(
//   candidates,
//   accountingDocument,
//   documentType = "RV",
//   expectedInvoiceNo
// ) {
//   const uniqueCandidates = [...new Set(
//     candidates.map(normalize).filter(Boolean)
//   )];

//   let lastNotFoundError = null;

//   for (const billingDocument of uniqueCandidates) {
//     try {
//       // return {
//       //   billingDocument,
//       //   pdfBuffer: await fetchBillingPdf(
//       //     billingDocument,
//       //     documentType
//       //   ),
//       // };

//       const pdfBuffer = await fetchBillingPdf(
//   billingDocument,
//   documentType
// );

// log("========== GOS PDF FETCH CHECK ==========");
// log("Document Type:", documentType);
// log("Accounting Document:", accountingDocument);
// log("Billing Candidate:", billingDocument);
// log("Downloaded PDF Size:", pdfBuffer.length);
// log("PDF Header:", pdfBuffer.subarray(0, 4).toString("ascii"));
// log("Expected Invoice:", expectedInvoiceNo);

// await verifyPdfIdentity(
//   pdfBuffer,
//   expectedInvoiceNo,
//   billingDocument
// );

// log("GOS PDF IDENTITY PASSED:", billingDocument);
// log("========================================");
// return {
//   billingDocument,
//   pdfBuffer,
// };
//         } catch (error) {
//       const isPdfIdentityMismatch =
//         error.message?.includes("PDF IDENTITY MISMATCH");

//       const isPdfNotFound =
//         isBillingPdfNotFound(error);

//       // Stop for unexpected technical errors.
//       if (!isPdfNotFound && !isPdfIdentityMismatch) {
//         throw error;
//       }

//       lastNotFoundError = error;

//       if (isPdfIdentityMismatch) {
//         log(
//           `PDF candidate rejected: ${billingDocument}. Invoice identity mismatch. Trying next candidate.`
//         );
//       } else {
//         log(
//           `SAP signed GOS attachment not found for candidate "${billingDocument}"; trying next candidate.`
//         );
//       }
//     }
//   }

//   // DG uses its own reference candidates.
//   // Do not use the existing RV accounting-document fallback for DG.
//   if (["DR", "DZ"].includes(documentType)) {
//     const accountingBillingDocument =
//       await findBillingDocumentByAccountingDocument(accountingDocument);

//     if (
//       accountingBillingDocument &&
//       !uniqueCandidates.includes(accountingBillingDocument)
//     ) {
//       try {
//         // return {
//         //   billingDocument: accountingBillingDocument,
//         //   pdfBuffer: await fetchBillingPdf(
//         //     accountingBillingDocument,
//         //     documentType
//         //   ),
//         // };

//         const pdfBuffer = await fetchBillingPdf(
//   accountingBillingDocument,
//   documentType
// );

// await verifyPdfIdentity(
//   pdfBuffer,
//   expectedInvoiceNo,
//   accountingBillingDocument
// );

// return {
//   billingDocument: accountingBillingDocument,
//   pdfBuffer,
// };
//            } catch (error) {
//         const isPdfIdentityMismatch =
//           error.message?.includes("PDF IDENTITY MISMATCH");

//         const isPdfNotFound =
//           isBillingPdfNotFound(error);

//         if (!isPdfNotFound && !isPdfIdentityMismatch) {
//           throw error;
//         }

//         lastNotFoundError = error;

//         log(
//           `RV fallback PDF rejected: ${accountingBillingDocument}. ${error.message}`
//         );
//       }
//     }
//   }

//   if (lastNotFoundError) {
//     throw new Error(
//       `No SAP signed GOS attachment found for billing references (${uniqueCandidates.join(", ") || "none"}) or the billing document linked to accounting document ${normalize(accountingDocument) || "unknown"}. Last SAP response: ${lastNotFoundError.message}`
//     );
//   }

//   return {
//     billingDocument: "",
//     pdfBuffer: null,
//   };
// }



// /* =========================================================
//    GENERIC FIELD PICKER
// ========================================================= */

// function pick(
//   row,
//   aliases
// ) {
//   for (
//     const name of aliases
//   ) {
//     if (
//       row[name] !== undefined &&
//       row[name] !== null &&
//       String(row[name]).trim() !== ""
//     ) {
//       return row[name];
//     }
//   }

//   return "";
// }

// function getSAPAmount(...values) {
//   for (const value of values) {
//     if (
//       value === undefined ||
//       value === null ||
//       String(value).trim() === ""
//     ) {
//       continue;
//     }

//     const amount = Number(value);
//     if (Number.isFinite(amount) && amount !== 0) {
//       return amount;
//     }
//   }

//   return 0;
// }

// /* =========================================================
//    BUILD INEBURA PAYLOAD
// ========================================================= */



// function buildIneburaPayload(row) {
//   const documentType = getAccountingDocumentType(row);
// //   


//     // DZ: Map SAP Special G/L Code to INEBURA collection type
//   const dzCollectionType =
//     documentType === "DZ"
//       ? (
//           String(row.SpecialGLCode || "").trim().toUpperCase() === "A"
//             ? "Advance"
//             : "On Account"
//         )
//       : "";
      

//     //DZ PAYment method mapping
    
//  // DZ: Route On Account / Advance to Credit Upload
// // Invoice-linked DZ payments continue to Payment Receipts.
// if (documentType === "DZ") {
//   const paymentDate = row.PostingDate || row.DocumentDate;

//   const documentItemText = String(
//     row.DocumentItemText || ""
//   ).trim().toUpperCase();

//   // Existing classification rule:
//   // SpecialGLCode A = Advance; otherwise On Account.
//   const dzCollectionType =
//     String(row.SpecialGLCode || "").trim().toUpperCase() === "A"
//       ? "Advance"
//       : "On Account";

//   const client = getClientFromProfitCenter(
//     getProfitCenter(row)
//   ) || "";

//   // On Account / Advance → Credit Upload
//   if (["On Account", "Advance"].includes(dzCollectionType)) {
//     return [{
//       "Customer Code": row.Customer || "",
//       "Customer Name": row.CustomerName || "",
//       "Document Number": getAccountingDoc(row),
//       "Document Type": dzCollectionType,
//       "Doc Date": paymentDate
//         ? formatDDMMYYYY(paymentDate)
//         : "",
//       "Document Value": Math.abs(
//         Number(row.AmountInCompanyCodeCurrency || 0)
//       ).toFixed(2),
//       "Original Invoice No": "",
//       "Client": client
//     }];
//   }

//   // Invoice-linked DZ → Payment Receipt
//   return [{
//     clientCode: client,
//     customerCode: row.Customer || "",
//     customerName: row.CustomerName || "",
//     invoiceNo: getInvoiceNumber(row) || "",
//     amount: Math.abs(
//       Number(row.AmountInCompanyCodeCurrency || 0)
//     ),
//     tdsDeducted: 0,
//     instrumentMode:
//       documentItemText === "INEFT" ? "NEFT" : "",
//     instrumentRefNo: row.DocumentReferenceID || "",
//     instrumentDate: paymentDate
//       ? formatDDMMYYYY(paymentDate)
//       : "",
//     bank: ""
//   }];
// }
// //   


//     // DG ONLY: Build INEBURA Credit Note payload
//   if (documentType === "DG") {
//     const documentDate =
//       row.DocumentDate ||
//       row.PostingDate;

//     const invoiceDueDate =
//       row.Netduedate_N ||
//       row.NetDueDate ||
//       row.Net_Due_Date;

//     const amount = Math.abs(
//       Number(row.AmountInCompanyCodeCurrency || 0)
//     );

//     return [
//       {
//         "Customer Code": row.Customer || "",
//         "Customer Name": row.CustomerName || "",

//         // Use SAP city, or Bangalore if SAP city is blank
//     "City": getSAPCity(row) || "Bangalore",

//        "Invoice No":
//   documentType === "DZ"
//     ? getAccountingDoc(row)
//     : row.DocumentReferenceID || "",

//         "Invoice Date": formatDDMMYYYY(documentDate),

//         "Invoice Due Date": formatInvoiceDueDate(invoiceDueDate),

//         "Invoice Value": amount,

//         "Profit Center": getProfitCenter(row),

//         "Business Unit":
//           row.WBSElementExternalID_1 || "",

//         "Document Number": getAccountingDoc(row),

//         "Document Type": "CN",

//         "Reference": row.DocumentReferenceID || "",

//         "Description": row.WBSDescription_1 || "",

//         "Client": getClientFromProfitCenter(
//           getProfitCenter(row)
//         ),

//         "documentDate": formatDDMMYYYY(documentDate),

//         "amount": amount
//       }
//     ];
//   }

//   // DZ uses SAP Posting Date; RV and DR remain unchanged.
//   const invoiceDate =
//     documentType === "DZ"
//       ? row.PostingDate || row["Posting Date"]
//       : row.BillingDocumentDate;

//   // DZ defaults to Bangalore when SAP City is blank.
//   const city =
//     documentType === "DZ"
//       ? getSAPCity(row) || "Bangalore"
//       : getSAPCity(row);

//   const poDate = row.YY1_Customer_PO_Date_BDH_1;
//   const poStart = row.YY1_ServicePeriodStart_BDH;
//   const poEnd = row.YY1_ServicePeriodTo_BDH;


//   // Debug city mapping
//   console.log("CITY DEBUG:", {
//     accountingDocument: row.AccountingDocument,
//     invoiceNumber: row.DocumentReferenceID,
//     YY1_City_PTD: row.YY1_City_PTD,
//     CityName: row.CityName,
//     finalCity: getSAPCity(row)
//   });

//     // DZ final field verification
//   console.log("DZ FINAL FIELD CHECK:", {
//     documentType,
//     postingDate: row.PostingDate,
//     invoiceDate: formatDDMMYYYY(invoiceDate),
//     city,
//   });


//   return [
//     {
//       // Customer details
//       "Customer Code":
//         row.Customer || "",

//       "Customer Name":
//         row.CustomerName || "",

//       // Updated: Ship-to address
//      "Ship To Address":
//         row.customer_shipto_address || "",

//       // Updated: Material group
//       "Equipment Name":
//         row.MaterialGroupName || "",

//       "Document Number":
//         getAccountingDoc(row),

//      "Invoice No":
//   documentType === "DZ"
//     ? getAccountingDoc(row)
//     : row.DocumentReferenceID || "",

//       "Invoice Date":
//         formatDDMMYYYY(invoiceDate),

//       "Invoice Due Date":
//   documentType === "DZ"
//     ? formatInvoiceDueDate(
//         row.NetDueDate ||
//         row.Net_Due_Date_N3 ||
//         row.PostingDate ||
//         row["Posting Date"]
//       )
//     : formatInvoiceDueDate(row.Net_Due_Date_N3),

//       // Renamed from Base Value Local
//       "Base Value":
//         Number(row.AmountInCompanyCodeCurrency) || 0,

//       // Renamed from GST
//       "Tax Value":
//         Number(row.TotalTaxAmount) || 0,

//       "Invoice Value":
//         getSAPAmount(
//           row.INVOICE_VALUE,
//           row.AmountInCompanyCodeCurrency,
//           row.TotalNotOvrdAmtInDspCrcy
//         ),

      


//       "Total Outstanding":
//         Number(
//           row.TotalNotOvrdAmtInDspCrcy ??
//           row.AmountInCompanyCodeCurrency ??
//           0
//         ),

//       "Document Type":
//         row.AccountingDocumentType || "",

//           "Document Type":
//   row.AccountingDocumentType || "",

//       // Replaces Service Month
//       "Service Period Start Date":
//         poStart ? formatDDMMYYYY(poStart) : "",

//       "Service Period End Date":
//         poEnd ? formatDDMMYYYY(poEnd) : "",

//       "PO No":
//         row.PurchaseOrderByCustomer_2 || "",

//       "PO Date":
//         poDate ? formatDDMMYYYY(poDate) : "",

//       // Renamed from WBS
//       "Business Unit":
//         row.WBS_ELEMENT_NEW || "",

//       "Profit Center":
//         row.SPROFIT_CENTRE || "",

//       // Retained city and client mapping
//       "City":
//   city,

//       "Client":
//         getClientFromProfitCenter(getProfitCenter(row))
//     }
//   ];
// }


// /* =========================================================
//    REQUIRED FIELD VALIDATION
// ========================================================= */

// function validatePayload(payload) {
//   const row = payload[0];


//   // DZ On Account / Advance Credit Upload validation
// if (
//   ["On Account", "Advance"].includes(row["Document Type"]) &&
//   row["Document Number"]
// ) {
//   const requiredCreditFields = [
//     "Customer Code",
//     "Customer Name",
//     "Document Number",
//     "Document Type",
//     "Doc Date",
//     "Document Value",
//     "Client"
//   ];

//   return requiredCreditFields.filter(
//     field =>
//       row[field] === undefined ||
//       row[field] === null ||
//       String(row[field]).trim() === ""
//   );
// }

//   // DZ Payment Receipt validation
//   if (
//     Object.prototype.hasOwnProperty.call(
//       row,
//       "clientCode"
//     )
//   ) {
//     const requiredReceiptFields = [
//       "clientCode",
//       "customerCode",
//       "customerName",
//       "invoiceNo",
//       "amount",
//       "instrumentDate"
//     ];

//     return requiredReceiptFields.filter(
//       field =>
//         row[field] === undefined ||
//         row[field] === null ||
//         String(row[field]).trim() === ""
//     );
//   }

//   // Existing RV, DR and DG validation — unchanged
//   const requiredFields = (
//     process.env.INEBURA_REQUIRED_FIELDS ||
//     [
//       "Customer Code",
//       "Customer Name",
//       "Document Number",
//       "Invoice No",
//       "Invoice Value"
//     ].join(",")
//   )
//     .split(",")
//     .map(x => x.trim())
//     .filter(Boolean);

//   return requiredFields.filter(
//     field =>
//       row[field] === undefined ||
//       row[field] === null ||
//       String(row[field]).trim() === ""
//   );
// }


// function getIneburaTokenForClient(clientName) {
//   const client =
//     normalize(clientName).toUpperCase();
//   const tokenEnvironmentVariable = {
//     IFM: "INEBURA_TOKEN_IFM",
//     FOOD: "INEBURA_TOKEN_FOOD",
//     ARCHER: "INEBURA_TOKEN_ARCHER",
//     HOFINCONS: "INEBURA_TOKEN_HOFINCONS",
//   }[client];

//   if (!tokenEnvironmentVariable) {
//     throw new Error(
//       `No INEBURA token mapping for client "${client || "unknown"}".`
//     );
//   }

//   return required(tokenEnvironmentVariable);
// }

// /* =========================================================
//    SEND INVOICE + PDF TO INEBURA
// ========================================================= */

// async function sendIneburaInvoiceWithPdf({
//   payload,
//   pdfBuffer,
//   invoiceNo,
// }) {
//   const baseURL = required(
//     "INEBURA_BASE_URL"
//   ).replace(/\/+$/, "");

//    // DG credit notes use the separate CN endpoint.
//   // RV, DR and DZ continue using the existing invoice endpoint.
//   const payloadRow = Array.isArray(payload)
//     ? payload[0]
//     : payload;


// const isDZPaymentReceipt =
//   Object.prototype.hasOwnProperty.call(
//     payloadRow || {},
//     "clientCode"
//   );

// const isDGCreditNote =
//   payloadRow?.["Document Type"] === "CN";
  
//   const isDZCreditUpload =
//   ["On Account", "Advance"].includes(
//     payloadRow?.["Document Type"]
//   ) &&
//   Boolean(payloadRow?.["Document Number"]);
  

// const endpoint = isDZPaymentReceipt
//   ? "/api/integrations/v1/payment-receipts"
//   : (isDGCreditNote || isDZCreditUpload)
//     ? (
//         process.env.INEBURA_CREDIT_NOTE_PATH ||
//         "/api/integrations/v1/records/CN"
//       )
//     : (
//         process.env.INEBURA_INVOICE_PATH ||
//         "/api/integrations/v1/invoices"
//       );

// const invoiceField =
//   isDZPaymentReceipt
//     ? "receipt"
//     : (isDGCreditNote || isDZCreditUpload)
//       ? (
//           process.env.INEBURA_CREDIT_NOTE_FIELD_NAME ||
//           "record"
//         )
//       : (
//           process.env.INEBURA_INVOICE_FIELD_NAME ||
//           "invoice"
//         );

// const pdfField =
//   (isDGCreditNote || isDZCreditUpload)
//     ? (
//         process.env.INEBURA_CREDIT_NOTE_PDF_FIELD_NAME ||
//         "files"
//       )
//     : (
//         process.env.INEBURA_PDF_FIELD_NAME ||
//         "file"
//       );

// const token = getIneburaTokenForClient(
//   isDZPaymentReceipt
//     ? payloadRow?.clientCode
//     : payloadRow?.Client
// );



//   log(
//     `Sending invoice${pdfBuffer ? " + PDF" : " data only"} to INEBURA:`,
//     invoiceNo
//   );

//   const postInvoice = async (invoicePayload) => {
//     const form = new FormData();

//   form.append(
//   invoiceField,
//   JSON.stringify(
//     isDZPaymentReceipt || isDZCreditUpload
//       ? (
//           Array.isArray(invoicePayload)
//             ? invoicePayload[0]
//             : invoicePayload
//         )
//       : invoicePayload
//   )
// );

//     if (pdfBuffer) {
//       form.append(
//         pdfField,
//         pdfBuffer,
//         {
//           filename:
//             `${invoiceNo || "invoice"}.pdf`,
//           contentType:
//             "application/pdf",
//         }
//       );
//     }

//      console.log("INEBURA CITY BEING SENT:", {
//       invoiceNumber: Array.isArray(invoicePayload)
//         ? invoicePayload[0]?.["Invoice No"]
//         : invoicePayload?.["Invoice No"],
//       city: Array.isArray(invoicePayload)
//         ? invoicePayload[0]?.City
//         : invoicePayload?.City,
//       shipToCity: Array.isArray(invoicePayload)
//         ? invoicePayload[0]?.["Ship To City"]
//         : invoicePayload?.["Ship To City"]
//     });
    

//     console.log(
//   "INEBURA FINAL PAYLOAD:",
//   JSON.stringify(payload, null, 2)
// );


//     let response;
//     try {
//       response = await axios.post(
//         `${baseURL}${endpoint}`,
//         form,
//         {
//         timeout: Number(
//           process.env.INEBURA_TIMEOUT_MS ||
//           60000
//         ),

//         maxContentLength: Infinity,

//         maxBodyLength: Infinity,

//         headers: {
//           ...form.getHeaders(),

//           Accept:
//             "application/json",

//           "X-Integration-Token":
//             token,
//         },
//         }
//       );
//     } catch (error) {
//       error.submissionUncertain =
//         !error.response || Number(error.response.status) >= 500;
//       throw error;
//     }

//     const rejection = getIneburaRejection(response.data);
//     if (rejection) {
//       throw new Error(rejection);
//     }

//     return response.data;
//   };

//   const formatIneburaRequestError = (error) => {
//     if (error.message.startsWith("INEBURA rejected invoice")) {
//       return error;
//     }

//     const status =
//       error.response?.status;

//     const responseData =
//       error.response?.data;

//     const formattedError = new Error(
//       `INEBURA request failed${
//         status ? ` (${status})` : ""
//       }: ${
//         typeof responseData === "string"
//           ? responseData
//           : JSON.stringify(
//               responseData ||
//               error.message
//             )
//       }`
//     );
//     formattedError.submissionUncertain =
//       Boolean(error.submissionUncertain);
//     return formattedError;
//   };

//   try {
//     return await postInvoice(payload);
//   } catch (error) {
//     const invoiceRow = Array.isArray(payload)
//       ? payload[0]
//       : payload;
//     const city = normalize(invoiceRow?.City);
//     if (
//       error.message.startsWith("INEBURA rejected invoice") &&
//       /city.*not defined/i.test(error.message)
//     ) {
//       throw new Error(
//         `${error.message}. City sent: "${city || "blank"}". ` +
//         "Postal Code is sent separately; use a city name recognized by INEBURA."
//       );
//     }

//     throw formatIneburaRequestError(error);
//   }
// }

// function getStoredPayloadRow(item) {
//   return Array.isArray(item.preparedPayload)
//     ? item.preparedPayload[0]
//     : item.preparedPayload;
// }

// function createFailedInvoiceHistory(item, error, failedAt) {
//   const previous = state.failed[item.key] || {};
//   const payloadRow = getStoredPayloadRow(item);

//   return {
//     ...previous,
//     ...item,
//     status: "FAILED",
//     error,
//     failedAt,
//     sapCreatedDate:
//       item.sapCreatedDate ||
//       item.sapCreationDate ||
//       item.preparedCreationDate ||
//       previous.sapCreatedDate ||
//       null,
//     sapPostingDate:
//       item.sapPostingDate ||
//       item.preparedPostingDate ||
//       previous.sapPostingDate ||
//       "",
//     accountingDocumentType:
//       item.accountingDocumentType ||
//       item.preparedAccountingDocumentType ||
//       previous.accountingDocumentType ||
//       "",
//     invoiceNo:
//       item.preparedInvoiceNo || item.invoiceNo || previous.invoiceNo || "",
//     accountingDoc:
//       item.preparedAccountingDoc ||
//       item.accountingDoc ||
//       previous.accountingDoc ||
//       "",
//     customerCode:
//       payloadRow?.["Customer Code"] ||
//       item.customerCode ||
//       previous.customerCode ||
//       "",
//     client:
//       payloadRow?.Client ||
//       item.client ||
//       previous.client ||
//       getClientFromProfitCenter(item.profitCenter),
//     profitCenter: item.profitCenter || previous.profitCenter || "",
//     retryCount: Number(previous.retryCount ?? item.retryCount) || 0,
//     errorMessage: error,
//     lastRetryDate: previous.lastRetryDate || item.lastRetryDate || null,
//     lastRetryStatus: previous.lastRetryStatus || item.lastRetryStatus || "",
//     lastRetryError: previous.lastRetryError || item.lastRetryError || "",
//   };
// }

// // function reconcileFailedQueueItems() {
// //   let migrated = 0;

// //   for (const item of state.queue) {
// //     const key =
// //       item.key ||
// //       `${item.companyCode || ""}|${item.accountingDoc || item.preparedAccountingDoc || ""}|${item.invoiceNo || item.preparedInvoiceNo || ""}`;
// //     if (
// //       String(item.status || "").toUpperCase() !== "FAILED" ||
// //       key === "||" ||
// //       state.failed[key] ||
// //       state.sent[key] ||
// //       state.duplicates[key]
// //     ) {
// //       continue;
// //     }

// //     state.failed[key] = createFailedInvoiceHistory(
// //       { ...item, key },
// //       item.error || item.preparationError || "Invoice failed without an error message.",
// //       item.failedAt || item.updatedAt || new Date().toISOString()
// //     );
// //     migrated += 1;
// //   }

// //   for (const item of manualReconciliation.queue) {
// //     const key = item.key;
// //     if (
// //       String(item.status || "").toUpperCase() !== "FAILED" ||
// //       !key ||
// //       state.failed[key] ||
// //       state.sent[key] ||
// //       state.duplicates[key]
// //     ) {
// //       continue;
// //     }

// //     const error = item.error || "Manual reconciliation failed without an error message.";
// //     const failedAt =
// //       item.failedAt || item.updatedAt || item.createdAt || new Date().toISOString();
// //     state.failed[key] = createFailedInvoiceHistory(
// //       getManualFailedInvoiceRecord(item),
// //       error,
// //       failedAt
// //     );
// //     migrated += 1;
// //   }

// //   if (migrated > 0) {
// //     saveState();
// //     log(`Recovered ${migrated} failed invoice(s) from processing queues into failed history.`);
// //   }

// //   return migrated;
// // }


// function reconcileFailedQueueItems() {
//   let migrated = 0;

//   const remainingQueue = [];

//   for (const item of state.queue) {
//     const key =
//       item.key ||
//       `${item.companyCode || ""}|${item.accountingDoc || item.preparedAccountingDoc || ""}|${item.invoiceNo || item.preparedInvoiceNo || ""}`;

//     const errorMessage =
//       item.error || item.preparationError || "";

//     const isPdfMismatch =
//       /PDF IDENTITY MISMATCH/i.test(errorMessage);

//     const isAlreadyFailed =
//       String(item.status || "").toUpperCase() === "FAILED";

//     if (
//       (isAlreadyFailed || isPdfMismatch) &&
//       key !== "||" &&
//       !state.sent[key] &&
//       !state.duplicates[key]
//     ) {
//       const failedAt =
//         item.failedAt ||
//         item.updatedAt ||
//         new Date().toISOString();

//       item.status = "FAILED";
//       item.preparationStatus = "FAILED";
//       item.error = errorMessage ||
//         "Invoice failed during preparation.";
//       item.preparationError = item.error;
//       item.failedAt = failedAt;
//       item.preparationNextAttemptAt = null;

//       state.failed[key] = createFailedInvoiceHistory(
//         { ...item, key },
//         item.error,
//         failedAt
//       );

//       migrated++;

//       log(
//         "Moved old failed invoice out of active queue:",
//         item.invoiceNo || key
//       );

//       continue;
//     }

//     remainingQueue.push(item);
//   }

//   state.queue = remainingQueue;

//   if (migrated > 0) {
//     saveState();
//     log(
//       `Moved ${migrated} failed invoice(s) from active queue to failed history.`
//     );
//   }

//   return migrated;
// }


// function isInvoiceCreatedPdfFailure(error) {
//   return /(?:invoice|record).{0,80}(?:created|saved|accepted).{0,100}(?:pdf|file).{0,40}(?:fail|error)|(?:pdf|file).{0,80}(?:fail|error).{0,100}(?:invoice|record).{0,40}(?:created|saved|accepted)/i
//     .test(error);
// }

// function updateFailedRetryHistory(item, fields) {
//   const failedAt = item.failedAt || new Date().toISOString();
//   const history = createFailedInvoiceHistory(
//     item,
//     item.error || "",
//     failedAt
//   );
//   state.failed[item.key] = {
//     ...history,
//     ...fields,
//     status: "FAILED",
//   };
//   saveState();
//   return state.failed[item.key];
// }

// async function retryFailedInvoice(key, agingRowsPromise) {
//   if (!state.failed[key]) {
//     return { outcome: "SKIPPED", error: "Failed invoice history record no longer exists." };
//   }
//   if (!acquireInvoiceLock(key)) {
//     return {
//       outcome: "SKIPPED",
//       error: "Invoice is already being processed by another worker.",
//     };
//   }

//   try {
//     return await retryFailedInvoiceWithLock(key, agingRowsPromise);
//   } finally {
//     releaseInvoiceLock(key);
//   }
// }

// async function retryFailedInvoiceWithLock(key, agingRowsPromise) {
//   const item = state.failed[key];
//   if (!item) {
//     return { outcome: "SKIPPED", error: "Failed invoice history record no longer exists." };
//   }

//   if (item.retryBlocked) {
//     return {
//       outcome: "SKIPPED",
//       error: "Retry blocked because INEBURA may have created the invoice but PDF filing failed; manual review is required.",
//     };
//   }

//   if (state.sent[key]) {
//     delete state.failed[key];
//     delete state.duplicates[key];
//     const queued = state.queue.find((candidate) => candidate.key === key);
//     if (queued) {
//       queued.status = "SENT";
//       queued.error = null;
//       queued.updatedAt = new Date().toISOString();
//     }
//     saveState();
//     return { outcome: "SKIPPED", error: "Already marked SENT." };
//   }

//   if (state.duplicates[key]) {
//     return { outcome: "SKIPPED", error: "Already exists in INEBURA." };
//   }

//   const competingQueueItem = state.queue.find(
//     (candidate) =>
//       candidate.key === key &&
//       candidate.id !== item.id &&
//       ["QUEUED", "PROCESSING"].includes(candidate.status)
//   );
//   if (competingQueueItem) {
//     return { outcome: "SKIPPED", error: "Invoice is already active in the queue." };
//   }

//   const retryDate = new Date().toISOString();
//   const retryCount = (Number(item.retryCount) || 0) + 1;
//   updateFailedRetryHistory(item, {
//     retryCount,
//     lastRetryDate: retryDate,
//     lastRetryStatus: "PROCESSING",
//     lastRetryError: "",
//   });

//   const markSkipped = (message) => {
//     item.error = message;
//     item.lastRetryStatus = "SKIPPED";
//     item.lastRetryError = message;
//     item.lastRetryDate = retryDate;
//     item.retryCount = retryCount;
//     state.failed[key] = createFailedInvoiceHistory(
//       item,
//       message,
//       item.failedAt || retryDate
//     );
//     Object.assign(state.failed[key], {
//       lastRetryDate: retryDate,
//       lastRetryStatus: "SKIPPED",
//       lastRetryError: message,
//       retryCount,
//     });
//     saveState();
//     return { outcome: "SKIPPED", error: message };
//   };

//   let latestRow;
//   let documentType;
//   let payload;
//   let pdfBuffer = null;
//   let resolvedBillingDocument = "";

//   try {
   
// latestRow = await fetchLatestInvoiceFromSAP(
//   item,
//   agingRowsPromise
// );

// documentType = getAccountingDocumentType(latestRow);

// if (["RV", "DG"].includes(documentType)) {
//   try {
//     validateFourReferenceMatch(latestRow, item);
//   } catch (error) {
//     return markSkipped(error.message);
//   }
// } else {
//   if (
//     makeInvoiceKey(latestRow) !== key ||
//     getAccountingDoc(latestRow) !== normalize(item.accountingDoc) ||
//     getInvoiceNumber(latestRow) !== normalize(item.invoiceNo)
//   ) {
//     return markSkipped(
//       "Latest SAP Accounting Document or Invoice Number does not match the failed invoice."
//     );
//   }
// }


//     documentType = getAccountingDocumentType(latestRow);
//     if (
//       !["RV", "DZ", "DR","DG"].includes(documentType) ||
//       (documentType === "RV" && !normalize(latestRow.BillingDocumentType))
//     ) {
//       return markSkipped(
//         `Latest SAP document type "${documentType || "missing"}" is not eligible for retry.`
//       );
//     }

//     payload = buildIneburaPayload(latestRow);
//     const missing = validatePayload(payload);
//     if (missing.length) {
//       return markSkipped(
//         `Required INEBURA fields missing: ${missing.join(", ")}`
//       );
//     }
//    if (!(payload[0].clientCode || payload[0].Client)) {
//       return markSkipped(
//         `No INEBURA Client mapping for Profit Center "${getProfitCenter(latestRow)}".`
//       );
//     }
//    if (
//   documentType !== "DZ" &&
//   (
//     normalize(payload[0]["Document Number"]) !== getAccountingDoc(latestRow) ||
//     normalize(payload[0]["Invoice No"]) !== getInvoiceNumber(latestRow)
//   )
// ) {
//       return markSkipped(
//         "Latest SAP payload Accounting Document or Invoice Number does not match."
//       );
//     }

 
// const billingDocumentCandidates =
//   getBillingDocumentCandidates(latestRow);

// // RV and DG both require a signed SAP PDF.
// if (["RV", "DG"].includes(documentType)) {
//   if (billingDocumentCandidates.length === 0) {
//     return markSkipped(
//       `Latest SAP ${documentType} invoice has no billing document reference for PDF retrieval.`
//     );
//   }

//   try {
//     // const pdfResult = await fetchBillingPdfFromCandidates(
//     //   billingDocumentCandidates,
//     //   getAccountingDoc(latestRow),
//     //   documentType
//     // );
//     const pdfResult = await fetchBillingPdfFromCandidates(
//   billingDocumentCandidates,
//   getAccountingDoc(latestRow),
//   documentType,
//   getInvoiceNumber(latestRow)
// );

//     pdfBuffer = pdfResult.pdfBuffer;
//     resolvedBillingDocument = pdfResult.billingDocument;
//   } catch (error) {
//     return markSkipped(
//       `Latest SAP ${documentType} invoice PDF is unavailable: ${error.message}`
//     );
//   }

//   if (!Buffer.isBuffer(pdfBuffer) || pdfBuffer.length === 0) {
//     return markSkipped(
//       `Latest SAP ${documentType} invoice PDF is unavailable.`
//     );
//   }
// }



//     if (pdfBuffer && pdfBuffer.subarray(0, 4).toString("ascii") !== "%PDF") {
//       return markSkipped("Latest SAP invoice attachment is not a valid PDF.");
//     }
//   } catch (error) {
//     return markSkipped(error.message);
//   }

//   if (state.sent[key]) {
//     delete state.failed[key];
//     saveState();
//     return { outcome: "SKIPPED", error: "Already marked SENT." };
//   }

//   try {
//    if (getCompanyCode(latestRow) !== "1000") {
//   return markSkipped(
//     `BLOCKED: Only Company Code 1000 is allowed. Found: ${
//       getCompanyCode(latestRow) || "MISSING"
//     }`
//   );
// }

// const ineburaResponse = await sendIneburaInvoiceWithPdf({
//   payload,
//   pdfBuffer,
//   invoiceNo: getInvoiceNumber(latestRow),
// });

//     const sentAt = new Date().toISOString();
//     state.sent[key] = {
//       key,
//       invoiceNo: getInvoiceNumber(latestRow),
//       accountingDoc: getAccountingDoc(latestRow),
//       sapCreationDate: latestRow.AccountingDocumentCreationDate,
//       sapCreatedDate:
//         item.sapCreatedDate ||
//         item.sapCreationDate ||
//         item.preparedCreationDate ||
//         latestRow.AccountingDocumentCreationDate,
//       sapPostingDate: latestRow.PostingDate,
//       customerCode:
//         payload[0]?.["Customer Code"] ||
//         item.customerCode ||
//         "",
//       client:
//         payload[0]?.Client ||
//         item.client ||
//         getClientFromProfitCenter(item.profitCenter),
//       profitCenter:
//         getProfitCenter(latestRow) ||
//         item.profitCenter ||
//         "",
//       accountingDocumentType: documentType,
//       signedPdfSent: Boolean(pdfBuffer),
//       pdfSource: pdfBuffer ? "SAP_GOS_ATTACHMENT" : "",
//       sentAt,
//       failedAt: item.failedAt || "",
//       retryCount,
//       lastRetryDate: retryDate,
//       lastRetryStatus: "SENT",
//       lastRetryError: "",
//       ineburaResponse,
//     };
//     delete state.duplicates[key];
//     delete state.failed[key];
//     const queued = state.queue.find((candidate) => candidate.key === key);
//     if (queued) {
//       queued.status = "SENT";
//       queued.error = null;
//       queued.failedAt = null;
//       queued.updatedAt = sentAt;
//     }
//     saveState();

// await syncInvoiceFinalStatusToCbo(
//   "SENT",
//   item,
//   state.sent[key]
// );

// return { outcome: "SENT", error: "" };
//   } catch (error) {
//     if (isIneburaDuplicateRejection(error.message)) {
//      moveDuplicateFailureToHistory(key, {
//   ...item,
//   error: error.message,
//   failedAt: item.failedAt || retryDate,
// });

// saveState();

// await syncInvoiceFinalStatusToCbo(
//   "DUPLICATE",
//   item,
//   state.duplicates[key]
// );

// return { outcome: "SKIPPED", error: error.message };
//     }

//     const submissionUncertain = Boolean(error.submissionUncertain);
//     const partialInvoiceCreated = isInvoiceCreatedPdfFailure(error.message);
//     item.error = error.message;
//     item.retryCount = retryCount;
//     item.lastRetryDate = retryDate;
//     item.lastRetryStatus = submissionUncertain
//       ? "SUBMISSION_UNCERTAIN"
//       : partialInvoiceCreated
//         ? "PDF_FILING_FAILED"
//         : "FAILED";
//     item.retryBlocked = submissionUncertain || partialInvoiceCreated;
//     item.lastRetryError = error.message;
//     state.failed[key] = createFailedInvoiceHistory(
//       item,
//       error.message,
//       item.failedAt || retryDate
//     );
//     Object.assign(state.failed[key], {
//       retryCount,
//       lastRetryDate: retryDate,
//       lastRetryStatus: item.lastRetryStatus,
//       lastRetryError: error.message,
//       retryBlocked: item.retryBlocked,
//       preparedBillingDocument: resolvedBillingDocument,
//     });
//     saveState();

// await syncInvoiceFinalStatusToCbo(
//   "FAILED",
//   item,
//   state.failed[key]
// );

// return {
//   outcome: "FAILED",
//   error: error.message,
// };
//   }
// }


// // 

// async function prepareQueueItem(item, agingRowsPromise) {
//   const existingDocumentType = normalize(
//     item.preparedAccountingDocumentType ||
//     item.accountingDocumentType
//   ).toUpperCase();

//   if (item.preparationStatus === "READY") {
//     if (!["RV", "DG"].includes(existingDocumentType)) {
//       return true;
//     }

//     try {
//       validateFourReferenceMatch(
//         item.preparedReferenceSnapshot,
//         item
//       );

//       return true;
//     } catch (error) {
//       log(
//         "Existing READY preparation requires fresh SAP validation:",
//         error.message
//       );

//       item.preparationStatus = "WAITING";
//       item.preparationError = error.message;
//       item.preparedReferenceSnapshot = null;
//       saveState();
//     }
//   }


//   log("Preparing invoice during delay window:", item.invoiceNo || item.key);

//   try {
//     // STEP 1: Get latest SAP AR data
//     const latestRow = await fetchLatestInvoiceFromSAP(
//       item,
//       agingRowsPromise
//     );

//     log("========== QUEUE REFERENCE CHECK ==========");

// log("Queue Invoice:", item.invoiceNo);
// log("Queue Accounting Document:", item.accountingDoc);

// log("SAP AccountingDocument:", latestRow?.AccountingDocument);
// log("SAP DocumentReferenceID:", latestRow?.DocumentReferenceID);
// log("SAP AccountingDocumentType:", latestRow?.AccountingDocumentType);
// log("SAP ReferenceDocument:", latestRow?.ReferenceDocument);

// log("===========================================");


//     if (!isTodayInvoice(latestRow)) {
//      skipPreviousDayQueueItem(
//   item,
//   getInvoiceEligibilityDate(latestRow)
// );
//       saveState();
//       return false;
//     }

//     const documentType =
//       getAccountingDocumentType(latestRow);

//     if (!INVOICE_DOCUMENT_TYPES.has(documentType)) {
//       item.status = "SKIPPED";
//       item.error =
//         `Not processed: SAP document type "${documentType || "missing"}" is not supported.`;
//       item.updatedAt = new Date().toISOString();
//       saveState();
//       return false;
//     }

//     if (
//       documentType === "RV" &&
//       !normalize(latestRow.BillingDocumentType)
//     ) {
//       item.status = "SKIPPED";
//       item.error =
//         "Not processed: RV invoice has no SAP BillingDocumentType.";
//       item.updatedAt = new Date().toISOString();
//       saveState();
//       return false;
//     }

//     item.accountingDocumentType = documentType;
//     item.sapCreationDate =
//       latestRow.AccountingDocumentCreationDate;
//     item.sapPostingDate =
//       latestRow.PostingDate;

//     // STEP 2: Get billing document
//     const billingDocumentCandidates =
//       getBillingDocumentCandidates(latestRow);
//     const billingDocument =
//       billingDocumentCandidates[0] || "";

//     if (!billingDocument && documentType === "RV") {
//       throw new Error(
//         "Billing document / invoice number is missing; cannot fetch PDF."
//       );
//     }

//     // STEP 3: Build payload
//     const payload = buildIneburaPayload(latestRow);

//     // STEP 4: Validate payload
//     const missing = validatePayload(payload);

//     if (missing.length) {
//       const describedMissingFields = missing.map((field) =>
//         field === "City"
//           ? "City (not maintained in SAP)"
//           : field
//       );
//       throw new Error(
//         `Required INEBURA fields missing: ${describedMissingFields.join(", ")}`
//       );
//     }

//     // STEP 5: Client validation
//     if (!(payload[0].clientCode || payload[0].Client)) {
//       throw new Error(
//         `No INEBURA Client mapping for Profit Center "${getProfitCenter(latestRow)}".`
//       );
//     }

//     // STEP 6: Duplicate check
//     const latestKey = makeInvoiceKey(latestRow);

//     if (state.sent[latestKey]) {
//       item.status = "SENT";
//       item.message =
//         "Already sent; duplicate prevented.";
//       item.updatedAt = new Date().toISOString();
//       saveState();
//       return true;
//     }

//     // RV invoices require the signed GOS attachment. DR debit notes include
//     // it when SAP has one; otherwise they are sent as invoice data only.
//     // RV and DG require the signed GOS attachment.
// // DR remains optional, as in the existing implementation.
// let pdfBuffer = null;
// let resolvedBillingDocument = "";

// if (
//   ["RV", "DG"].includes(documentType) &&
//   billingDocumentCandidates.length > 0
// ) {
//   // const pdfResult = await fetchBillingPdfFromCandidates(
//   //   billingDocumentCandidates,
//   //   getAccountingDoc(latestRow),
//   //   documentType
//   // );
//   const pdfResult = await fetchBillingPdfFromCandidates(
//   billingDocumentCandidates,
//   getAccountingDoc(latestRow),
//   documentType,
//   getInvoiceNumber(latestRow)
// );

//   pdfBuffer = pdfResult.pdfBuffer;
//   resolvedBillingDocument = pdfResult.billingDocument;
// }

// if (
//   ["RV", "DG"].includes(documentType) &&
//   !pdfBuffer
// ) {
//   throw new Error(
//     `Signed GOS PDF NOT AVAILABLE for ${billingDocument || item.invoiceNo}.`
//   );
// }


//     if (pdfBuffer) {
//       if (
//         !Buffer.isBuffer(pdfBuffer) ||
//         pdfBuffer.length === 0
//       ) {
//         throw new Error(
//           `Signed GOS PDF NOT AVAILABLE for ${billingDocument}.`
//         );
//       }

//       const pdfHeader = pdfBuffer
//         .subarray(0, 4)
//         .toString("ascii");

//       if (pdfHeader !== "%PDF") {
//         throw new Error(
//           `Invalid PDF received for ${billingDocument}.`
//         );
//       }
//     }

//     // STEP 9: Match SAP invoice and queue invoice
//     const sapInvoiceNo = getInvoiceNumber(latestRow);
//     const queueInvoiceNo = normalize(item.invoiceNo);

//     const invoiceMatch =
//       sapInvoiceNo &&
//       queueInvoiceNo
//         ? sapInvoiceNo === queueInvoiceNo
//         : true;

//     if (!invoiceMatch) {
//       throw new Error(
//         `AR/PDF invoice mismatch. SAP Invoice=${sapInvoiceNo}, Queue Invoice=${queueInvoiceNo}.`
//       );
//     }

//     // STEP 10: Save PDF to disk
//     let pdfPath = null;
//     if (pdfBuffer) {
//       pdfPath = path.join(
//         PDF_DIR,
//         `${item.id}.pdf`
//       );

//       fs.writeFileSync(pdfPath, pdfBuffer);
//     }

//     // STEP 11: Mark preparation complete
//     item.preparationStatus = "READY";
//     item.preparedAt = new Date().toISOString();

//     item.preparedPayload = payload;
//     item.preparedAccountingDocumentType = documentType;

//     if (["RV", "DG"].includes(documentType)) {
//   item.preparedReferenceSnapshot = {
//   DocumentReferenceID:
//     normalize(latestRow.DocumentReferenceID),

//   AccountingDocument:
//     getAccountingDoc(latestRow),

//   AccountingDocumentType:
//     getAccountingDocumentType(latestRow),

//   AssignmentReference:
//     normalize(latestRow.AssignmentReference),

//   ReferenceDocument:
//     normalize(latestRow.ReferenceDocument),
// };
// }


//     item.preparedBillingDocument =
//       resolvedBillingDocument || billingDocument;
//     item.preparedBillingDocumentCandidates =
//       [...new Set([
//         ...billingDocumentCandidates,
//         resolvedBillingDocument,
//       ].filter(Boolean))];
//     item.preparedCreationDate =
//       latestRow.AccountingDocumentCreationDate;
//     item.preparedPostingDate =
//       latestRow.PostingDate;
//     item.preparedInvoiceNo = sapInvoiceNo;
//     item.preparedAccountingDoc =
//       getAccountingDoc(latestRow);
//     item.preparedKey = latestKey;
//     item.preparedPdfPath = pdfPath;

//     item.preparationError = null;
//     item.preparationAttempts = 0;
//     item.preparationNextAttemptAt = null;
//     item.updatedAt = new Date().toISOString();

//     saveState();

//     log(
//       `PREPARED: ${sapInvoiceNo} - AR + signed GOS PDF + MATCH confirmed.`
//     );

//     return true;

  
// } catch (error) {
//   const failedAt = new Date().toISOString();
//   const errorMessage = error?.message || String(error);

//   item.status = "FAILED";
//   item.error = errorMessage;
//   item.failedAt = failedAt;

//   item.preparationStatus = "FAILED";
//   item.preparationError = errorMessage;
//   item.preparationNextAttemptAt = null;

//   // Remove from active queue
//   const queueIndex = state.queue.findIndex(
//     (queuedItem) => queuedItem.id === item.id
//   );

//   if (queueIndex !== -1) {
//     state.queue.splice(queueIndex, 1);
//   }

//   // Add to failed invoices
//   state.failed[item.key] = createFailedInvoiceHistory(
//     item,
//     errorMessage,
//     failedAt
//   );

//   item.updatedAt = failedAt;

//   saveState();

//   try {
//     await syncInvoiceFinalStatusToCbo(
//       "FAILED",
//       item,
//       state.failed[item.key]
//     );
//   } catch (cboError) {
//     log("CBO FAILED status update error:", cboError.message);
//   }

//   log(
//     `INVOICE MOVED TO FAILED: ${item.invoiceNo || item.key}:`,
//     errorMessage
//   );

//   return false;
// }

// }

// /* =========================================================
//    PROCESS ONE QUEUE ITEM
// ========================================================= */

// async function processQueueItem(item) {
//   const lockKey = item.key;
//   if (!acquireInvoiceLock(lockKey)) {
//     item.status = "QUEUED";
//     item.updatedAt = new Date().toISOString();
//     saveState();
//     log(
//       `Skipped queue send because another worker holds the invoice lock: ${item.invoiceNo || lockKey}`
//     );
//     return;
//   }

//   try {
//     await processQueueItemWithLock(item, lockKey);
//   } finally {
//     releaseInvoiceLock(lockKey);
//   }
// }

// async function processQueueItemWithLock(item, lockKey) {
//   const latestKey = item.preparedKey || lockKey;

//   if (state.sent[lockKey] || state.sent[latestKey]) {
//     item.status = "SENT";
//     item.message = "Already sent; duplicate prevented.";
//     item.updatedAt = new Date().toISOString();
//     saveState();
//     return;
//   }

//   if (state.duplicates[lockKey] || state.duplicates[latestKey]) {
//     const duplicate = state.duplicates[lockKey] || state.duplicates[latestKey];
//     item.status = "DUPLICATE";
//     item.error =
//       duplicate.error || "Invoice already exists in INEBURA.";
//     item.updatedAt = new Date().toISOString();
//     saveState();
//     return;
//   }

//   if (skipPreviousDayQueueItem(item)) {
//     saveState();
//     log(
//       `Skipped prior-day invoice; carry-forward is disabled: ${item.invoiceNo || item.key}`
//     );
//     return;
//   }

//   log(
//     "10-minute window completed. Sending prepared invoice:",
//     item.invoiceNo || item.key
//   );

//   // Safety: NEVER send before the delay is complete
//   if (
//     new Date(item.processAfter).getTime() >
//     Date.now()
//   ) {
//     log(
//       `Not ready to send yet: ${item.invoiceNo || item.key}`
//     );
//     item.status = "QUEUED";
//     return;
//   }

//   if (!getItemPostingDate(item)) {
//     throw new Error(
//       `Invoice ${item.invoiceNo || item.key} does not have a saved SAP posting date. Do not send.`
//     );
//   }

//   item.preparedPostingDate = getItemPostingDate(item);

//   // Preparation must already be complete
//   if (
//     item.preparationStatus !== "READY" ||
//     !item.preparedPayload
//   ) {
//     throw new Error(
//       `Invoice ${item.invoiceNo || item.key} was not fully prepared during the 10-minute window. AR/PDF validation is not complete. Do not send.`
//     );
//   }

//   const finalDocumentType = normalize(
//   item.preparedAccountingDocumentType ||
//   item.accountingDocumentType
// ).toUpperCase();

// if (["RV", "DG"].includes(finalDocumentType)) {
//   try {
//     validateFourReferenceMatch(
//       item.preparedReferenceSnapshot,
//       item
//     );

//     log(
//       `FINAL FOUR-REFERENCE CHECK PASSED: ${item.invoiceNo}`
//     );
//   } catch (error) {
//     throw new Error(
//       `BLOCKED BEFORE INEBURA: ${error.message}`
//     );
//   }
// }


//   // Duplicate protection
//   if (state.sent[latestKey]) {
//     item.status = "SENT";
//     item.message =
//       "Already sent; duplicate prevented.";
//     item.updatedAt = new Date().toISOString();

//     saveState();

//     return;
//   }

//   const documentType =
//     item.preparedAccountingDocumentType ||
//     item.accountingDocumentType ||
//     getItemAccountingDocumentType(item);
//  const pdfRequired = ["RV", "DG"].includes(documentType);

//   let pdfBuffer = null;
//   const preparedPdfExists =
//     item.preparedPdfPath &&
//     fs.existsSync(item.preparedPdfPath);

//   if (preparedPdfExists) {
//     pdfBuffer = fs.readFileSync(item.preparedPdfPath);
//  } else if (pdfRequired) {
//     const billingDocumentCandidates =
//       item.preparedBillingDocumentCandidates ||
//       [
//         item.preparedBillingDocument,
//         item.assignmentReference,
//         item.preparedInvoiceNo,
//         item.invoiceNo,
//       ];

//     log(
//       `Prepared PDF is missing on this app instance; recovering it from SAP for ${item.invoiceNo}.`
//     );

//     try {
// //      const pdfResult = await fetchBillingPdfFromCandidates(
// //   billingDocumentCandidates,
// //   item.preparedAccountingDoc || item.accountingDoc,
// //   documentType
// // );

// const pdfResult = await fetchBillingPdfFromCandidates(
//   billingDocumentCandidates,
//   item.preparedAccountingDoc || item.accountingDoc,
//   documentType,
//   item.preparedInvoiceNo || item.invoiceNo
// );


//       pdfBuffer = pdfResult.pdfBuffer;
//       item.preparedBillingDocument =
//         pdfResult.billingDocument || item.preparedBillingDocument;
//     } catch (error) {
//       if (documentType !== "DR" || !isBillingPdfNotFound(error)) {
//         throw new Error(
//           `Prepared PDF is missing and could not be recovered from SAP for ${item.invoiceNo}: ${error.message}`
//         );
//       }

//       log(
//         `No signed GOS attachment maintained for DR debit note ${item.invoiceNo}; sending data only.`
//       );
//     }
//   }


//   // FINAL PDF IDENTITY CHECK BEFORE INEBURA
// if (pdfRequired && pdfBuffer) {
//   await verifyPdfIdentity(
//     pdfBuffer,
//     item.preparedInvoiceNo || item.invoiceNo,
//     item.preparedBillingDocument ||
//       item.billingDocument ||
//       "UNKNOWN"
//   );
// }

//   if (pdfBuffer && !pdfBuffer.length) {
//     throw new Error(
//       `Prepared PDF is empty for ${item.invoiceNo}. Do not send.`
//     );
//   }

//   if (!pdfBuffer && pdfRequired) {
//   throw new Error(
//     `Signed GOS PDF NOT AVAILABLE for ${documentType} invoice ${item.invoiceNo}. Do not send.`
//   );
// }

//   if (pdfBuffer) {
//     const pdfHeader = pdfBuffer
//       .subarray(0, 4)
//       .toString("ascii");

//     if (pdfHeader !== "%PDF") {
//       throw new Error(
//         `Prepared PDF is invalid for ${item.invoiceNo}. Do not send.`
//       );
//     }
//   }

//   if (skipPreviousDayQueueItem(item)) {
//     saveState();
//     log(
//       `Skipped prior-day invoice before INEBURA submission; carry-forward is disabled: ${item.invoiceNo || item.key}`
//     );
//     return;
//   }

//   log(
//     pdfBuffer
//       ? "AR DATA + signed GOS PDF + MATCH already confirmed."
//       : "AR DATA validated; no signed GOS attachment maintained for DR debit note."
//   );

//   log(
//     "10-minute delay completed. Sending to INEBURA:",
//     item.preparedInvoiceNo
//   );
//   const payloadRow = Array.isArray(item.preparedPayload)
//     ? item.preparedPayload[0]
//     : item.preparedPayload;
//   log(
//     `INEBURA city fields for ${item.preparedInvoiceNo}:`,
//     JSON.stringify({
//       city: payloadRow?.City || "",
//       postalCode: payloadRow?.["Postal Code"] || "",
//       shipToCity: payloadRow?.["Ship To City"] || "",
//     })
//   );

//   // One multipart request, with the signed GOS PDF when SAP has one.
//   const ineburaResponse =
//     await sendIneburaInvoiceWithPdf({
//       payload: item.preparedPayload,
//       pdfBuffer,
//       invoiceNo: item.preparedInvoiceNo,
//     });

//   // ONLY after successful INEBURA response
//   state.sent[latestKey] = {
//     key: latestKey,
//     invoiceNo: item.preparedInvoiceNo,
//     accountingDoc:
//       item.preparedAccountingDoc,
//     sapCreationDate:
//       item.preparedCreationDate ||
//       item.sapCreationDate,
//     sapCreatedDate:
//       item.preparedCreationDate ||
//       item.sapCreatedDate ||
//       item.sapCreationDate,
//     sapPostingDate:
//       item.preparedPostingDate ||
//       item.sapPostingDate,
//     customerCode:
//       payloadRow?.["Customer Code"] ||
//       item.customerCode ||
//       "",
//     client:
//       payloadRow?.Client ||
//       item.client ||
//       getClientFromProfitCenter(item.profitCenter),
//     profitCenter:
//       item.profitCenter ||
//       payloadRow?.["Profit Center"] ||
//       "",
//     accountingDocumentType:
//       item.preparedAccountingDocumentType ||
//       item.accountingDocumentType ||
//       getItemAccountingDocumentType(item),
//     signedPdfSent: Boolean(pdfBuffer),
//     pdfSource: pdfBuffer ? "SAP_GOS_ATTACHMENT" : "",
//     sentAt: new Date().toISOString(),
//     failedAt: "",
//     retryCount: 0,
//     lastRetryDate: "",
//     lastRetryStatus: "",
//     lastRetryError: "",
//     ineburaResponse,
//   };
//   delete state.duplicates[latestKey];

//   item.status = "SENT";
//   item.signedPdfSent = Boolean(pdfBuffer);
//   item.pdfSource = pdfBuffer ? "SAP_GOS_ATTACHMENT" : "";
//   item.updatedAt = new Date().toISOString();
//   item.response = {
//     ineburaResponse,
//   };

//   item.error = null;
//   item.failedAt = null;
//   delete state.duplicates[latestKey];
//   delete state.failed[latestKey];

//   saveState();
//   await syncInvoiceFinalStatusToCbo(
//   "SENT",
//   item,
//   state.sent[latestKey]
// );


//   // Remove temporary PDF after successful send
//   try {
//     try {
//       if (
//         item.preparedPdfPath &&
//         fs.existsSync(item.preparedPdfPath)
//       ) {
//         fs.unlinkSync(item.preparedPdfPath);
//       }
//     } catch (cleanupError) {
//       log(
//         "Duplicate invoice PDF cleanup failed:",
//         cleanupError.message
//       );
//     }
//   } catch (cleanupError) {
//     log(
//       "Prepared PDF cleanup failed:",
//       cleanupError.message
//     );
//   }

//   log(
//     `SUCCESS: Invoice ${item.preparedInvoiceNo}${pdfBuffer ? " + signed GOS PDF" : " data only"} sent to INEBURA.`
//   );
// }




// /* =========================================================
//    ADD SAP RECORD TO QUEUE
// ========================================================= */

// function enqueueRow(row) {
//   if (!isTodayInvoice(row)) {
//     return {
//       queued: false,
//       reason: "NOT_TODAY_INVOICE",
//     };
//   }

//   const documentType = getAccountingDocumentType(row);
//   if (!["RV", "DZ", "DR", "DG"].includes(documentType)) {
//     return {
//       queued: false,
//       reason: "UNSUPPORTED_DOCUMENT_TYPE",
//     };
//   }

//   if (
//     documentType === "RV" &&
//     !normalize(row.BillingDocumentType)
//   ) {
//     return {
//       queued: false,
//       reason: "RV_WITHOUT_BILLING_DOCUMENT_TYPE",
//     };
//   }

//   const profitCenter =
//     getProfitCenter(row);

//   /*
//     PROFIT CENTER CHECK
//   */

//   if (
//     !isAllowedProfitCenter(
//       profitCenter
//     )
//   ) {
//     return {
//       queued: false,

//       reason:
//         "PROFIT_CENTER_NOT_ALLOWED",
//     };
//   }

//   /*
//     UNIQUE KEY
//   */

//   const key =
//     makeInvoiceKey(row);

//   /*
//     ALREADY SENT
//   */

//   if (
//     state.sent[key]
//   ) {
//     return {
//       queued: false,

//       reason:
//         "ALREADY_SENT",

//       key,
//     };
//   }

//   if (state.duplicates[key]) {
//     return {
//       queued: false,
//       reason: "ALREADY_EXISTS_IN_INEBURA",
//       key,
//     };
//   }

//   if (state.failed[key]) {
//     return {
//       queued: false,
//       reason: "ALREADY_FAILED",
//       key,
//     };
//   }

//   /*
//     ALREADY IN QUEUE
//   */

//   const alreadyQueued =
//     state.queue.some(
//       (item) =>
//         item.key === key &&
//         [
//           "QUEUED",
//           "PROCESSING",
//         ].includes(
//           item.status
//         )
//     );

//   if (alreadyQueued) {
//     return {
//       queued: false,

//       reason:
//         "ALREADY_QUEUED",

//       key,
//     };
//   }

//   /*
//     CONFIGURED WAITING WINDOW
//   */

//   const queuedAt =
//     new Date();

//   const processAfter =
//     new Date(
//       queuedAt.getTime() +
//         delayMinutes *
//           60 *
//           1000
//     );

//   /*
//     CREATE QUEUE ITEM
//   */

//   const item = {
//     id:
//       `${Date.now()}-${Math.random()
//         .toString(36)
//         .slice(2, 8)}`,

//     key,

//     companyCode:
//       getCompanyCode(row),

//     accountingDoc:
//       getAccountingDoc(row),

//     invoiceNo:
//       getInvoiceNumber(row),

//       documentReferenceID:
//   normalize(row.DocumentReferenceID),

// assignmentReference:
//   normalize(row.AssignmentReference),

// referenceDocument:
//   normalize(row.ReferenceDocument),

//     profitCenter,
//     customerCode: normalize(row.Customer),
//     client: getClientFromProfitCenter(profitCenter),
//     accountingDocumentType: documentType,

//     queuedAt:
//       queuedAt.toISOString(),

//     processAfter:
//       processAfter.toISOString(),

//     status:
//       "QUEUED",

//     attempts: 0,

//     createdFrom:
//       "SAP_AR_AGING",

//     sapCreationDate:
//       row.AccountingDocumentCreationDate,
//     sapPostingDate:
//       row.PostingDate,
//   };

//   state.queue.push(
//     item
//   );

//   saveState();

//   return {
//     queued: true,

//     item,
//   };
// }

// /* =========================================================
//    SAP SYNC
// ========================================================= */

// async function syncSAP() {
//   if (syncRunning) {
//     return {
//       skipped: true,

//       reason:
//         "SYNC_ALREADY_RUNNING",
//     };
//   }

//   syncRunning = true;

//   const started =
//     new Date().toISOString();

//   let rows = [];

//   let queued = 0;
//   let skipped = 0;
//   let rejected = 0;

//   try {
//     /*
//       Fetch SAP AR Aging
//     */

//    rows = await fetchAllSAPRows();

//     log(
//       `SAP returned ${rows.length} records`
//     );

//     /*
//       Check each invoice
//     */

//     for (const row of rows) {

//   // Only process today's invoices.
//   if (!isTodayInvoice(row)) {
//     skipped++;
//     continue;
//   }

//   const result = enqueueRow(row);
//   if (
//   getAccountingDocumentType(row) === "DZ" &&
//   getAccountingDoc(row) === "1426118179"
// ) {
//   console.log("DZ QUEUE DEBUG:", {
//     accountingDocument: getAccountingDoc(row),
//     documentType: getAccountingDocumentType(row),
//     postingDate: row.PostingDate,
//     isToday: isTodayInvoice(row),
//     profitCenter: getProfitCenter(row),
//     isAllowedProfitCenter: isAllowedProfitCenter(
//       getProfitCenter(row)
//     ),
//     invoiceKey: makeInvoiceKey(row),
//     queued: result.queued,
//     reason: result.reason || "QUEUED",
//   });
// }


//   if (result.queued) {
//     queued++;
//   } else if (
//     result.reason === "PROFIT_CENTER_NOT_ALLOWED"
//   ) {
//     rejected++;
//   } else if (
//   result.reason === "UNSUPPORTED_DOCUMENT_TYPE" ||
//   result.reason === "RV_WITHOUT_BILLING_DOCUMENT_TYPE"
//   ) {
//   skipped++;
//   } else {
//     skipped++;
//   }
// }

//     /*
//       Save sync result
//     */

//     state.lastSyncAt =
//       new Date().toISOString();

//     state.lastSyncResult = {
//       started,

//       rows:
//         rows.length,

//       queued,

//       skipped,

//       rejected,
//     };

//     saveState();

//     return (
//       state.lastSyncResult
//     );
//   } finally {
//     syncRunning = false;
//   }
// }

// /* =========================================================
//    PROCESS DUE QUEUE
// ========================================================= */

// async function processDueItems() {
//   if (processRunning) {
//     return;
//   }

//   processRunning = true;

//   try {
//     let skippedPreviousDayItems = 0;
//     for (const item of state.queue) {
//       if (
//         ["QUEUED", "PROCESSING"].includes(item.status) &&
//         skipPreviousDayQueueItem(item)
//       ) {
//         skippedPreviousDayItems += 1;
//       }
//     }

//     if (skippedPreviousDayItems > 0) {
//       saveState();
//       log(
//         `Skipped ${skippedPreviousDayItems} unresolved invoice(s) with a prior-day SAP Posting Date; carry-forward is disabled.`
//       );
//     }

//     const concurrency = Math.max(
//       1,
//       Number(process.env.PROCESS_CONCURRENCY || 10)
//     );

//     const currentTime = Date.now();
//     const due = state.queue
//       .filter(
//         (item) =>
//           item.status === "QUEUED" &&
//             !activeInvoiceLocks.has(String(item.key || "").trim()) &&
//             item.preparationStatus === "READY" &&
//             isTodayRecord(getItemEligibilityDate(item)) &&
// Boolean(getItemEligibilityDate(item)) &&
//             new Date(item.processAfter).getTime() <= currentTime
//       )
//       .sort(
//         (a, b) =>
//           new Date(a.processAfter).getTime() -
//           new Date(b.processAfter).getTime()
//       );

//     const availableSendSlots = Math.max(
//       0,
//       concurrency - activeSendCount
//     );
//     const itemsToProcess = due.slice(
//       0,
//       availableSendSlots
//     );

//     if (itemsToProcess.length > 0) {
//       log(
//         `Found ${due.length} prepared invoice(s) whose ` +
//         `delay is completed.`
//       );

//       for (const item of itemsToProcess) {
//         item.status = "PROCESSING";
//         item.attempts = (item.attempts || 0) + 1;
//         item.updatedAt = new Date().toISOString();
//       }

//       saveState();
//     }

//     async function sendItem(item, workerId) {
//       try {
//         log(
//           `Worker ${workerId} sending invoice: ${
//             item.preparedInvoiceNo ||
//             item.invoiceNo ||
//             item.key
//           }`
//         );

//         try {
//           await processQueueItem(item);
//         } catch (error) {
//           if (isIneburaDuplicateRejection(error.message)) {
//             const duplicateAt = new Date().toISOString();
//             item.status = "DUPLICATE";
//             item.error = error.message;
//             item.duplicateAt = duplicateAt;
//             item.updatedAt = duplicateAt;
//             state.duplicates[item.key] = {
//               ...item,
//               duplicateAt,
//             };
//            delete state.failed[item.key];
// saveState();

// await syncInvoiceFinalStatusToCbo(
//   "DUPLICATE",
//   item,
//   state.duplicates[item.key]
// );

//             if (
//               item.preparedPdfPath &&
//               fs.existsSync(item.preparedPdfPath)
//             ) {
//               fs.unlinkSync(item.preparedPdfPath);
//             }

//             log(
//               "Invoice already exists in INEBURA; moved out of Failed:",
//               item.key,
//               error.message
//             );
//             return;
//           }

//           item.status = "FAILED";
//           item.error = error.message;
//           item.retryBlocked =
//             Boolean(error.submissionUncertain) ||
//             isInvoiceCreatedPdfFailure(error.message);
//           item.updatedAt = new Date().toISOString();

//           const failedAt = new Date().toISOString();
//           item.failedAt = failedAt;
//           state.failed[item.key] = createFailedInvoiceHistory(
//   item,
//   error.message,
//   failedAt
// );

// saveState();

// await syncInvoiceFinalStatusToCbo(
//   "FAILED",
//   item,
//   state.failed[item.key]
// );

//           log(
//             "Queue item failed:",
//             item.key,
//             error.message
//           );
//         }
//       } finally {
//         activeSendCount -= 1;
//       }
//     }

//     activeSendCount += itemsToProcess.length;
//     itemsToProcess.forEach((item, index) => {
//       void sendItem(item, index + 1).catch((error) =>
//         log(
//           `Unexpected send worker error for ${item.invoiceNo || item.key}:`,
//           error.message
//         )
//       );
//     });

//     const preparingItems = state.queue
//       .filter(
//         (item) =>
//           item.status === "QUEUED" &&
//             !preparingQueueIds.has(item.id) &&
//            item.preparationStatus !== "READY" &&
// isTodayRecord(getItemEligibilityDate(item)) &&
//             Number.isFinite(new Date(item.queuedAt).getTime()) &&
//             new Date(item.queuedAt).getTime() +
//               preparationDelayMinutes * 60 * 1000 <= Date.now() &&
//             (
//               !item.preparationNextAttemptAt ||
//               !Number.isFinite(
//                 new Date(item.preparationNextAttemptAt).getTime()
//               ) ||
//               new Date(item.preparationNextAttemptAt).getTime() <= Date.now()
//             )
//       )
//       .sort(
//         (a, b) =>
//           new Date(a.queuedAt).getTime() -
//           new Date(b.queuedAt).getTime()
//       );

//     const canStartPreparation =
//       Date.now() - lastPreparationAt >= 5000;
//     const prepareConcurrency = canStartPreparation
//       ? Math.max(
//           0,
//           concurrency - activeSendCount - preparingQueueIds.size
//         )
//       : 0;
//     const itemsToPrepare = preparingItems.slice(0, prepareConcurrency);
//    const agingRowsPromise = itemsToPrepare.length > 0
//   ? fetchAllSAPRows()
//   : null;

//     async function prepareItem(item, workerId) {
//       try {
//         if (item.status !== "QUEUED") {
//           return;
//         }

//         log(
//           `Worker ${workerId} preparing invoice: ${
//             item.invoiceNo || item.key
//           }`
//         );

//         await prepareQueueItem(item, agingRowsPromise);
//       } catch (error) {
//         log(
//           `Preparation worker error for ${
//             item.invoiceNo || item.key
//           }:`,
//           error.message
//         );
//       } finally {
//         preparingQueueIds.delete(item.id);
//       }
//     }

//     if (itemsToPrepare.length > 0) {
//       lastPreparationAt = Date.now();
//       itemsToPrepare.forEach((item, index) => {
//         preparingQueueIds.add(item.id);
//         void prepareItem(
//           item,
//           activeSendCount + index + 1
//         );
//       });
//     }
//   } finally {
//     processRunning = false;
//   }
// }

// function startFailedInvoiceRetry(source, requestedKeys = null) {
//   if (failedRetryRunning) {
//     return null;
//   }

//   reconcileFailedQueueItems();

//   const invoiceKeys = Object.keys(state.failed).filter(
//   (key) =>
//     (!requestedKeys || requestedKeys.includes(key)) &&
//     !state.sent[key] &&
//     !state.duplicates[key]
// );
//   const startedAt = new Date().toISOString();
//   failedRetryRunning = true;
//   failedRetryProgress = {
//     runId: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
//     source,
//     status: "RUNNING",
//     total: invoiceKeys.length,
//     startDate: null,
// endDate: null,
//     processed: 0,
//     succeeded: 0,
//     failed: 0,
//     skipped: 0,
//     latestErrors: [],
//     startedAt,
//     completedAt: null,
//   };

//   void (async () => {
//     try {
//      const agingRowsPromise = invoiceKeys.length
//   ? fetchAllSAPRows()
//   : Promise.resolve([]);

//       for (const key of invoiceKeys) {
//         try {
//           const result = await retryFailedInvoice(key, agingRowsPromise);
//           if (result.outcome === "SENT") {
//             failedRetryProgress.succeeded += 1;
//           } else if (result.outcome === "FAILED") {
//             failedRetryProgress.failed += 1;
//           } else {
//             failedRetryProgress.skipped += 1;
//           }
//           if (result.error) {
//             failedRetryProgress.latestErrors.unshift({
//               key,
//               invoiceNo:
//                 state.failed[key]?.invoiceNo ||
//                 state.sent[key]?.invoiceNo ||
//                 key,
//               error: result.error,
//               status: result.outcome,
//             });
//             failedRetryProgress.latestErrors =
//               failedRetryProgress.latestErrors.slice(0, 10);
//           }
//         } catch (error) {
//           const item = state.failed[key];
//           if (item) {
//             const retryDate = new Date().toISOString();
//             const retryCount = (Number(item.retryCount) || 0) + 1;
//             state.failed[key] = createFailedInvoiceHistory(
//               item,
//               error.message,
//               item.failedAt || retryDate
//             );
//             Object.assign(state.failed[key], {
//               retryCount,
//               lastRetryDate: retryDate,
//               lastRetryStatus: "FAILED",
//               lastRetryError: error.message,
//             });
//             saveState();
//           }
//           failedRetryProgress.failed += 1;
//           failedRetryProgress.latestErrors.unshift({
//             key,
//             invoiceNo: item?.invoiceNo || key,
//             error: error.message,
//             status: "FAILED",
//           });
//           failedRetryProgress.latestErrors =
//             failedRetryProgress.latestErrors.slice(0, 10);
//         } finally {
//           failedRetryProgress.processed += 1;
//         }
//       }

//       failedRetryProgress.status = "COMPLETED";
//     } catch (error) {
//       failedRetryProgress.status = "FAILED";
//       failedRetryProgress.latestErrors.unshift({
//         error: error.message,
//         status: "FAILED",
//       });
//       log(`Failed invoice retry run (${source}) failed:`, error.message);
//     } finally {
//       failedRetryProgress.completedAt = new Date().toISOString();
//       failedRetryRunning = false;
//     }
//   })();

//   return {
//     runId: failedRetryProgress.runId,
//     total: failedRetryProgress.total,
//   };
// }

// function getManualDateKey(value) {
//   const date = parseDate(value);
//   if (!date) {
//     return "";
//   }

//   return [
//     date.getUTCFullYear(),
//     String(date.getUTCMonth() + 1).padStart(2, "0"),
//     String(date.getUTCDate()).padStart(2, "0"),
//   ].join("-");
// }

// function getManualInvoicePreview(row, key) {
//   const documentType = getAccountingDocumentType(row);
//   const customerCode = normalize(
//     row.Customer ||
//       row.CustomerNumber ||
//       row.CustomerCode ||
//       ""
//   );
//   const profitCenter = getProfitCenter(row);
//   return {
//     key,
//     companyCode: getCompanyCode(row),
//     invoiceNo: getInvoiceNumber(row),
//     accountingDoc: getAccountingDoc(row),
//     documentType,
//     accountingDocumentType: documentType,
//     postingDate: row.PostingDate || row["Posting Date"] || "",
//     customer: customerCode,
//     customerCode,
//     client: getClientFromProfitCenter(profitCenter),
//     amount: getSAPAmount(
//       row.INVOICE_VALUE,
//       row.AmountInCompanyCodeCurrency,
//       row.TotalNotOvrdAmtInDspCrcy
//     ),
//     profitCenter,
//     pdfStatus: documentType === "RV" ? "Required on push" : "Not required",
//   };
// }

// function getManualFailedInvoiceRecord(item) {
//   const row = item.sapRow || {};
//   const profitCenter = getProfitCenter(row) || item.profitCenter || "";
//   const customerCode = normalize(
//     row.Customer ||
//       row.CustomerNumber ||
//       row.CustomerCode ||
//       item.customerCode ||
//       item.customer ||
//       ""
//   );

//   return {
//     id: item.queueId || item.id || item.key,
//     key: item.key,
//     companyCode:
//       getCompanyCode(row) ||
//       item.companyCode ||
//       String(item.key || "").split("|")[0],
//     invoiceNo: getInvoiceNumber(row) || item.invoiceNo || "",
//     accountingDoc: getAccountingDoc(row) || item.accountingDoc || "",
//     accountingDocumentType:
//       getAccountingDocumentType(row) ||
//       item.accountingDocumentType ||
//       item.documentType ||
//       "",
//     sapCreationDate:
//       row.AccountingDocumentCreationDate || item.sapCreationDate || "",
//     sapCreatedDate:
//       row.AccountingDocumentCreationDate || item.sapCreatedDate || "",
//     sapPostingDate:
//       row.PostingDate ||
//       row["Posting Date"] ||
//       item.sapPostingDate ||
//       item.postingDate ||
//       "",
//     customerCode,
//     client:
//       item.client || getClientFromProfitCenter(profitCenter),
//     profitCenter,
//     createdFrom: "MANUAL_RECONCILIATION",
//     retryBlocked:
//       Boolean(item.retryBlocked) ||
//       isInvoiceCreatedPdfFailure(item.error || ""),
//     retryCount: Number(item.retryCount) || 0,
//     lastRetryDate: item.lastRetryDate || null,
//     lastRetryStatus: item.lastRetryStatus || "",
//     lastRetryError: item.lastRetryError || "",
//   };
// }

// function getManualProgressResponse() {
//   const progress = manualReconciliation.progress;
//   const queue = progress
//     ? manualReconciliation.queue.filter(
//         (item) => item.runId === progress.runId
//       )
//     : [];
//   return {
//     progress,
//     failedInvoices: queue
//       .filter(
//         (item) =>
//           item.status === "FAILED" &&
//           state.failed[item.key] &&
//           !state.sent[item.key]
//       )
//       .map((item) => {
//         const failedItem = state.failed[item.key];
//         return {
//           key: item.key,
//           invoiceNo: failedItem.invoiceNo || item.invoiceNo,
//           accountingDoc: failedItem.accountingDoc || item.accountingDoc,
//           documentType:
//             failedItem.accountingDocumentType || item.documentType,
//           postingDate: failedItem.sapPostingDate || item.postingDate,
//           error: failedItem.error || item.error || "",
//         };
//       }),
//   };
// }

// function startManualReconciliation(items, source = "CHECK") {
//   if (manualReconciliation.progress?.status === "RUNNING") {
//     return null;
//   }

//   const runId = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
//   const startedAt = new Date().toISOString();
//   const runItems = items.map((item) => ({
//     ...item,
//     queueId: `${runId}-${Math.random().toString(36).slice(2, 8)}`,
//     runId,
//     source,
//     status: "QUEUED",
//     error: "",
//     createdAt: startedAt,
//     updatedAt: startedAt,
//   }));
//   manualReconciliation.queue.push(...runItems);
//   manualReconciliation.progress = {
//     runId,
//     source,
//     status: "RUNNING",
//     total: runItems.length,
//     processed: 0,
//     processing: 0,
//     succeeded: 0,
//     skipped: 0,
//     failed: 0,
//     currentInvoice: "",
//     latestErrors: [],
//     startedAt,
//     completedAt: null,
//   };
//   saveManualReconciliation();

//   void processManualReconciliationQueue(runId, runItems).catch((error) => {
//     log("Manual reconciliation process stopped unexpectedly:", error.message);
//     if (manualReconciliation.progress?.runId === runId) {
//       manualReconciliation.progress.status = "FAILED";
//       manualReconciliation.progress.processing = 0;
//       manualReconciliation.progress.currentInvoice = "";
//       manualReconciliation.progress.completedAt = new Date().toISOString();
//       manualReconciliation.progress.latestErrors.unshift({
//         error: error.message,
//         status: "FAILED",
//       });
//       manualReconciliation.progress.latestErrors =
//         manualReconciliation.progress.latestErrors.slice(0, 10);
//       try {
//         saveManualReconciliation();
//       } catch (saveError) {
//         log(
//           "Unable to persist failed manual reconciliation state:",
//           saveError.message
//         );
//       }
//     }
//   });
//   return { runId, total: runItems.length };
// }

// async function processManualReconciliationQueue(runId, items) {
//   const progress = manualReconciliation.progress;
//   if (!progress || progress.runId !== runId) {
//     return;
//   }

//     await new Promise(resolve => setTimeout(resolve, 30 * 60 * 1000));

//   for (const item of items) {
//     progress.processing = 1;
//     progress.currentInvoice = item.invoiceNo || item.accountingDoc || item.key;
//     item.status = "PROCESSING";
//     item.updatedAt = new Date().toISOString();
//     saveManualReconciliation();

//     let lockAcquired = false;
//     try {
//       if (state.sent[item.key]) {
//         item.status = "SKIPPED";
//         item.error = "Already sent to INEBURA; duplicate prevented.";
//         progress.skipped += 1;
//       } else if (state.failed[item.key]) {
//         item.status = "SKIPPED";
//         item.error =
//           "Already recorded in Failed Invoices; use the shared retry control.";
//         progress.skipped += 1;
//       } else if (state.duplicates[item.key]) {
//         item.status = "SKIPPED";
//         item.error = "Already recorded as an INEBURA duplicate; sending was prevented.";
//         progress.skipped += 1;
//       } else if (
//         state.queue.some(
//           (queuedItem) =>
//             queuedItem.key === item.key &&
//             ["QUEUED", "PROCESSING"].includes(queuedItem.status)
//         )
//       ) {
//         item.status = "SKIPPED";
//         item.error = "Invoice is already in the automatic SAP queue.";
//         progress.skipped += 1;
//       } else if (!(lockAcquired = acquireInvoiceLock(item.key))) {
//         item.status = "SKIPPED";
//         item.error = "Another process is currently handling this invoice.";
//         progress.skipped += 1;
//       } else {
//         const row = item.sapRow;
//         // Validate Company Code before processing
// if (getCompanyCode(row) !== "1000") {
//   throw new Error(
//     `BLOCKED: Only Company Code 1000 is allowed. Found: ${
//       getCompanyCode(row) || "MISSING"
//     }`
//   );
// }

//         const documentType = getAccountingDocumentType(row);
//         if (!["RV", "DZ", "DR","DG"].includes(documentType)) {
//           throw new Error(
//             `Unsupported SAP document type "${documentType || "missing"}".`
//           );
//         }
//         if (
//           documentType === "RV" &&
//           !normalize(row.BillingDocumentType)
//         ) {
//           throw new Error("RV invoice has no SAP BillingDocumentType.");
//         }

//         const profitCenter = getProfitCenter(row);
//         if (!isAllowedProfitCenter(profitCenter)) {
//           throw new Error(
//             `Profit Center "${profitCenter || "missing"}" is not allowed.`
//           );
//         }

//         const payload = buildIneburaPayload(row);

// // Keep SAP currency for internal logging only.
// // Do not send unsupported SAP currency field names to INEBURA.
// const sapCurrency = normalize(
//   row.CompanyCodeCurrency || row.TransactionCurrency
// );

// log("SAP Company Code Currency:", sapCurrency || "MISSING");

//         const missingFields = validatePayload(payload);
//         if (missingFields.length) {
//           throw new Error(
//             `Required INEBURA fields missing: ${missingFields.join(", ")}`
//           );
//         }
//        if (!(payload[0].clientCode || payload[0].Client)) {
//           throw new Error(
//             `No INEBURA Client mapping for Profit Center "${profitCenter}".`
//           );
//         }

//         let pdfBuffer = null;
//         let billingDocument = "";
        

//         if (["RV", "DG"].includes(documentType)) {
//   const candidates = getBillingDocumentCandidates(row);

//   if (candidates.length === 0) {
//     throw new Error(
//       `Billing document / invoice number is missing; cannot fetch signed PDF for ${documentType}.`
//     );
//   }

//   // const pdfResult = await fetchBillingPdfFromCandidates(
//   //   candidates,
//   //   getAccountingDoc(row),
//   //   documentType
//   // );

//   const pdfResult = await fetchBillingPdfFromCandidates(
//   candidates,
//   getAccountingDoc(row),
//   documentType,
//   getInvoiceNumber(row)
// );


//   pdfBuffer = pdfResult.pdfBuffer;
//   billingDocument = pdfResult.billingDocument;

//   if (!Buffer.isBuffer(pdfBuffer) || pdfBuffer.length === 0) {
//     throw new Error(
//       `Signed SAP PDF is not available for ${documentType} invoice ${item.invoiceNo}.`
//     );
//   }

//   if (pdfBuffer.subarray(0, 4).toString("ascii") !== "%PDF") {
//     throw new Error(
//       `Invalid signed SAP PDF received for ${documentType} invoice ${item.invoiceNo}.`
//     );
//   }
// }

//         if (
//           state.sent[item.key] ||
//           state.failed[item.key] ||
//           state.duplicates[item.key]
//         ) {
//           item.status = "SKIPPED";
//           item.error = state.sent[item.key]
//             ? "Invoice was recorded in INEBURA during processing."
//             : state.failed[item.key]
//               ? "Invoice was recorded in Failed Invoices during processing."
//               : "Invoice was recorded as an INEBURA duplicate during processing.";
//           progress.skipped += 1;
//         } else {  
          
          
// const payloadRow = Array.isArray(payload)
//   ? payload[0]
//   : payload;

// log("========== INEBURA PRE-SEND CHECK ==========");

// log("SAP Accounting Document:", getAccountingDoc(row));

// log("INEBURA Document Number:",
//   payloadRow?.["Document Number"] || "NOT MAPPED"
// );

// log("SAP Invoice Number:", getInvoiceNumber(row));

// log("INEBURA Invoice Number:",
//   payloadRow?.["Invoice No"] || "NOT MAPPED"
// );

// log("SAP Billing Document:", billingDocument || "NOT FOUND");

// log("PDF Attached:", Boolean(pdfBuffer));

// log("PDF Size:", pdfBuffer?.length || 0);

// log("PDF Header:",
//   pdfBuffer
//     ? pdfBuffer.subarray(0, 4).toString("ascii")
//     : "NO PDF"
// );

// log("Transaction Currency:",
//   payloadRow?.TransactionCurrency || "MISSING"
// );

// log("============================================");


//  const ineburaResponse = await sendIneburaInvoiceWithPdf({
//             payload,
//             pdfBuffer,
//             invoiceNo: getInvoiceNumber(row),
//           });

//           const invoiceNo = getInvoiceNumber(row);
//           const accountingDoc = getAccountingDoc(row);
//           state.sent[item.key] = {
//             key: item.key,
//             invoiceNo,
//             accountingDoc,
//             sapCreationDate: row.AccountingDocumentCreationDate || "",
//             sapCreatedDate: row.AccountingDocumentCreationDate || "",
//             sapPostingDate: row.PostingDate || row["Posting Date"] || "",
//             customerCode: payload[0]?.["Customer Code"] || "",
//             client: payload[0]?.Client || "",
//             profitCenter: profitCenter || payload[0]?.["Profit Center"] || "",
//             accountingDocumentType: documentType,
//             signedPdfSent: Boolean(pdfBuffer),
//             pdfSource: pdfBuffer ? "SAP_GOS_ATTACHMENT" : "",
//             billingDocument,
//             sentAt: new Date().toISOString(),
//             failedAt: "",
//             retryCount: 0,
//             lastRetryDate: "",
//             lastRetryStatus: "",
//             lastRetryError: "",
//             ineburaResponse,
//           };
//           delete state.duplicates[item.key];
//           delete state.failed[item.key];
//           saveState();
//           item.status = "SENT";
//           item.signedPdfSent = Boolean(pdfBuffer);
//           item.updatedAt = new Date().toISOString();
//           progress.succeeded += 1;
//         }
//       }
//     } catch (error) {
//       item.error = error.message || "Manual invoice processing failed.";
//       item.retryBlocked = Boolean(error.submissionUncertain);
//       item.updatedAt = new Date().toISOString();

//       if (state.sent[item.key]) {
//         item.status = "SKIPPED";
//         item.error = "Already sent to INEBURA; no failed record was created.";
//         progress.skipped += 1;
//       } else if (state.failed[item.key]) {
//         item.status = "SKIPPED";
//         item.error =
//           "Already recorded in Failed Invoices; duplicate failure was not created.";
//         progress.skipped += 1;
//       } else if (state.duplicates[item.key]) {
//         item.status = "SKIPPED";
//         item.error = "Already recorded as an INEBURA duplicate; no failed record was created.";
//         progress.skipped += 1;
//       } else {
//         item.status = "FAILED";
//         item.failedAt = item.updatedAt;
//         state.failed[item.key] = createFailedInvoiceHistory(
//           getManualFailedInvoiceRecord(item),
//           item.error,
//           item.failedAt
//         );
//         saveState();
//         progress.failed += 1;
//         progress.latestErrors.unshift({
//           key: item.key,
//           invoiceNo: item.invoiceNo,
//           error: item.error,
//           status: "FAILED",
//         });
//         progress.latestErrors = progress.latestErrors.slice(0, 10);
//         log(
//           `Manual reconciliation failed for ${item.invoiceNo || item.key}:`,
//           item.error
//         );
//       }
//     } finally {
//       if (lockAcquired) {
//         releaseInvoiceLock(item.key);
//       }
//       progress.processed += 1;
//       progress.processing = 0;
//       progress.currentInvoice = "";
//       item.updatedAt = new Date().toISOString();
//       saveManualReconciliation();
//     }
//   }

//   progress.status = "COMPLETED";
//   progress.completedAt = new Date().toISOString();
//   progress.processing = 0;
//   progress.currentInvoice = "";
//   saveManualReconciliation();
// }


// //

// /* =========================================================
//    MISSING INVOICE AUTOMATION - 12 AM / 12 PM IST
// ========================================================= */

// let missingInvoiceJobRunning = false;


// function addMissingInvoiceDays(dateKey, days) {
//   const date = new Date(`${dateKey}T00:00:00.000Z`);
//   date.setUTCDate(date.getUTCDate() + days);
//   return date.toISOString().slice(0, 10);
// }

// function getMissingInvoiceDateRange(runType, now = new Date()) {
//   const today = getIndiaDateKey(now);
//   const targetDate =
//     runType === "MIDNIGHT"
//       ? addMissingInvoiceDays(today, -1)
//       : today;

//   if (!missingInvoiceJobState.initialScanCompleted) {
//     return {
//       fromDate: addMissingInvoiceDays(targetDate, -29),
//       toDate: targetDate,
//       mode: "INITIAL_30_DAY",
//       hasWork: true,
//     };
//   }

//   if (runType === "RECOVERY") {
//     return {
//       fromDate: addMissingInvoiceDays(today, -29),
//       toDate: today,
//       mode: "RECOVERY_30_DAY",
//       hasWork: true,
//     };
//   }

//   const lastDate = missingInvoiceJobState.lastSuccessfulFullDate;
//   const fromDate = lastDate
//     ? addMissingInvoiceDays(lastDate, 1)
//     : targetDate;

//   if (fromDate > targetDate) {
//     return {
//       fromDate,
//       toDate: targetDate,
//       mode: "NO_NEW_DATE",
//       hasWork: false,
//     };
//   }

//   return {
//     fromDate,
//     toDate: targetDate,
//     mode: "INCREMENTAL",
//     hasWork: true,
//   };
// }

// function createMissingInvoiceItem(row, now = new Date()) {
//   const profitCenter = getProfitCenter(row);
//   const timestamp = now.toISOString();

//   return {
//     id: `missing-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
//     key: makeInvoiceKey(row),
//     companyCode: getCompanyCode(row),
//     accountingDoc: getAccountingDoc(row),
//     invoiceNo: getInvoiceNumber(row),
//     documentReferenceID: normalize(row.DocumentReferenceID),
//     assignmentReference: normalize(row.AssignmentReference),
//     referenceDocument: normalize(row.ReferenceDocument),
//     profitCenter,
//     customerCode: normalize(
//       row.Customer || row.CustomerNumber || row.CustomerCode
//     ),
//     client: getClientFromProfitCenter(profitCenter),
//     accountingDocumentType: getAccountingDocumentType(row),
//     sapCreationDate: row.AccountingDocumentCreationDate || "",
//     sapPostingDate: row.PostingDate || row["Posting Date"] || "",
//     queuedAt: timestamp,
//     processAfter: timestamp,
//     createdFrom: "MISSING_INVOICE_AUTOMATION",
//   };
// }

// function getMissingInvoiceRunState(runType) {
//   return missingInvoiceJobState[
//     runType === "MIDNIGHT"
//       ? "midnightRun"
//       : runType === "NOON"
//         ? "noonRun"
//         : "recoveryRun"
//   ];
// }

// function setMissingInvoiceResult(key, result) {
//   missingInvoiceJobState.invoiceResults[key] = {
//     ...result,
//     updatedAt: new Date().toISOString(),
//   };
//   saveMissingInvoiceJobState();
// }

// async function syncMissingInvoiceResultToCbo(
//   status,
//   item,
//   history = {}
// ) {
//   if (String(process.env.CBO_WRITES_ENABLED).toLowerCase() !== "true") {
//     return;
//   }

//   const updated = await syncInvoiceFinalStatusToCbo(
//     status,
//     item,
//     history
//   );
//   if (!updated) {
//     throw new Error(
//       `CBO ${status} tracking update did not complete for ${item.key}.`
//     );
//   }
// }

// async function persistMissingInvoiceFailure(item, error) {
//   const failedAt = new Date().toISOString();
//   const errorMessage = error.message || String(error);

//   const failed = createFailedInvoiceHistory(
//     item,
//     errorMessage,
//     failedAt
//   );

//   // Do not automatically retry uncertain INEBURA submissions.
//   failed.retryBlocked = Boolean(error.submissionUncertain);

//   // Save definite failures in the existing 11 PM retry history.
//   if (!error.submissionUncertain) {
//     state.failed[item.key] = failed;
//     saveState();
//   }

//   // Keep the independent missing-invoice job history.
//   setMissingInvoiceResult(item.key, {
//     status: error.submissionUncertain ? "UNCERTAIN" : "FAILED",
//     item,
//     history: failed,
//     error: errorMessage,
//     failedAt,
//   });

//   return failed;
// }

// async function submitMissingInvoice(row, allSapRows) {
//   const item = createMissingInvoiceItem(row);
//   const key = item.key;
//   let latestRow;
//   let payload;
//   let pdfBuffer = null;
//   let billingDocument = "";

//   if (item.companyCode !== "1000") {
//     throw new Error(
//       `Only Company Code 1000 is allowed. Found: ${item.companyCode || "MISSING"}.`
//     );
//   }
//   if (!isAllowedProfitCenter(item.profitCenter)) {
//     throw new Error(
//       `Profit Center "${item.profitCenter || "MISSING"}" is not enabled for invoice processing.`
//     );
//   }

//   latestRow = await fetchLatestInvoiceFromSAP(
//     item,
//     Promise.resolve(allSapRows)
//   );
//   const documentType = getAccountingDocumentType(latestRow);
//   if (!INVOICE_DOCUMENT_TYPES.has(documentType)) {
//     throw new Error(
//       `SAP document type "${documentType || "missing"}" is not supported.`
//     );
//   }
//   if (documentType === "RV" && !normalize(latestRow.BillingDocumentType)) {
//     throw new Error("RV invoice has no SAP BillingDocumentType.");
//   }
//   if (["RV", "DG"].includes(documentType)) {
//     validateFourReferenceMatch(latestRow, item);
//   } else if (
//     makeInvoiceKey(latestRow) !== key ||
//     getAccountingDoc(latestRow) !== item.accountingDoc ||
//     getInvoiceNumber(latestRow) !== item.invoiceNo
//   ) {
//     throw new Error(
//       "SAP Accounting Document or Invoice Number does not match the selected invoice."
//     );
//   }

//   payload = buildIneburaPayload(latestRow);
//   const missingFields = validatePayload(payload);
//   if (missingFields.length) {
//     throw new Error(
//       `Required INEBURA fields missing: ${missingFields.join(", ")}`
//     );
//   }

//   const payloadRow = Array.isArray(payload) ? payload[0] : payload;
//   if (!(payloadRow?.clientCode || payloadRow?.Client)) {
//     throw new Error(
//       `No INEBURA Client mapping for Profit Center "${getProfitCenter(latestRow)}".`
//     );
//   }
//   if (
//     documentType !== "DZ" &&
//     (
//       normalize(payloadRow["Document Number"]) !== getAccountingDoc(latestRow) ||
//       normalize(payloadRow["Invoice No"]) !== getInvoiceNumber(latestRow)
//     )
//   ) {
//     throw new Error(
//       "INEBURA payload Accounting Document or Invoice Number does not match SAP."
//     );
//   }

//   const billingDocumentCandidates = getBillingDocumentCandidates(latestRow);
//   if (["RV", "DG"].includes(documentType)) {
//     if (!billingDocumentCandidates.length) {
//       throw new Error(
//         `Billing document reference is missing; cannot retrieve signed PDF for ${documentType}.`
//       );
//     }

//     const pdfResult = await fetchBillingPdfFromCandidates(
//       billingDocumentCandidates,
//       getAccountingDoc(latestRow),
//       documentType,
//       getInvoiceNumber(latestRow)
//     );
//     pdfBuffer = pdfResult.pdfBuffer;
//     billingDocument = pdfResult.billingDocument;

//     if (!Buffer.isBuffer(pdfBuffer) || !pdfBuffer.length) {
//       throw new Error(
//         `Signed SAP PDF is not available for ${documentType} invoice ${item.invoiceNo}.`
//       );
//     }
//     if (pdfBuffer.subarray(0, 4).toString("ascii") !== "%PDF") {
//       throw new Error(
//         `Invalid signed SAP PDF received for ${documentType} invoice ${item.invoiceNo}.`
//       );
//     }
//     await verifyPdfIdentity(
//       pdfBuffer,
//       getInvoiceNumber(latestRow),
//       billingDocument
//     );
//   }

//   const postStartedAt = new Date().toISOString();
//   setMissingInvoiceResult(key, {
//     status: "SUBMISSION_PENDING",
//     item,
//     postStartedAt,
//   });

//   let ineburaResponse;
//   try {
//     ineburaResponse = await sendIneburaInvoiceWithPdf({
//       payload,
//       pdfBuffer,
//       invoiceNo: getInvoiceNumber(latestRow),
//     });
//   } catch (error) {
//     if (error.submissionUncertain) {
//       try {
//         setMissingInvoiceResult(key, {
//           status: "UNCERTAIN",
//           item,
//           postStartedAt,
//           error: error.message,
//           uncertainAt: new Date().toISOString(),
//         });
//       } catch (journalError) {
//         log(
//           `[MISSING] Could not persist uncertain POST result for ${key}; durable SUBMISSION_PENDING state remains:`,
//           journalError.message
//         );
//       }
//       return { status: "UNCERTAIN", item, error: error.message };
//     }

//     if (isIneburaDuplicateRejection(error.message)) {
//       const duplicateAt = new Date().toISOString();
//       const duplicate = {
//         ...item,
//         status: "DUPLICATE",
//         error: error.message,
//         duplicateAt,
//       };
//       state.duplicates[key] = duplicate;
//       delete state.failed[key];
//       saveState();
//       try {
//         setMissingInvoiceResult(key, {
//           status: "DUPLICATE",
//           item,
//           history: duplicate,
//           duplicateAt,
//         });
//       } catch (journalError) {
//         log(
//           `[MISSING] Could not persist duplicate result for ${key}; local duplicate history is saved:`,
//           journalError.message
//         );
//       }
//       return { status: "DUPLICATE", item, history: duplicate };
//     }

//     const failed = await persistMissingInvoiceFailure(item, error);
//     return { status: "FAILED", item, error: failed.error };
//   }

//   const sentAt = new Date().toISOString();
//   const sent = {
//     key,
//     invoiceNo: getInvoiceNumber(latestRow),
//     accountingDoc: getAccountingDoc(latestRow),
//     sapCreationDate: latestRow.AccountingDocumentCreationDate || "",
//     sapCreatedDate: latestRow.AccountingDocumentCreationDate || "",
//     sapPostingDate: latestRow.PostingDate || latestRow["Posting Date"] || "",
//     customerCode: payloadRow["Customer Code"] || item.customerCode || "",
//     client: payloadRow.Client || payloadRow.clientCode || item.client || "",
//     profitCenter: getProfitCenter(latestRow),
//     accountingDocumentType: documentType,
//     signedPdfSent: Boolean(pdfBuffer),
//     pdfSource: pdfBuffer ? "SAP_GOS_ATTACHMENT" : "",
//     billingDocument,
//     sentAt,
//     failedAt: "",
//     retryCount: 0,
//     lastRetryDate: "",
//     lastRetryStatus: "",
//     lastRetryError: "",
//     ineburaResponse,
//   };
//   state.sent[key] = sent;
//   delete state.failed[key];
//   delete state.duplicates[key];
//   try {
//     saveState();
//     setMissingInvoiceResult(key, {
//       status: "SENT",
//       item,
//       history: sent,
//       sentAt,
//     });
//     return { status: "SENT", item, history: sent };
//   } catch (error) {
//     log(
//       `[MISSING] INEBURA accepted ${key}, but local success tracking failed:`,
//       error.message
//     );
//     try {
//       setMissingInvoiceResult(key, {
//         status: "UNCERTAIN",
//         item,
//         postStartedAt,
//         error:
//           "INEBURA returned success, but local SENT tracking could not be fully persisted. Automatic resend is blocked.",
//         uncertainAt: new Date().toISOString(),
//       });
//     } catch (journalError) {
//       log(
//         `[MISSING] Could not persist post-success uncertainty for ${key}; durable SUBMISSION_PENDING state remains:`,
//         journalError.message
//       );
//     }
//     return {
//       status: "UNCERTAIN",
//       item,
//       error: "INEBURA accepted the request but local success tracking failed.",
//     };
//   }
// }

// async function checkMissingInvoicesAgainstCbo(runType) {
//   if (missingInvoiceJobRunning) {
//     throw new Error("[MISSING] Another missing-invoice run is already active.");
//   }

//   if (String(process.env.CBO_WRITES_ENABLED).toLowerCase() !== "true") {
//   throw new Error(
//     "[MISSING] CBO_WRITES_ENABLED must be true. " +
//     "Missing-invoice processing stopped before any INEBURA submission."
//   );
// }

//   missingInvoiceJobRunning = true;
//   const runState = getMissingInvoiceRunState(runType);
//   const startedAt = new Date().toISOString();
//   Object.assign(runState, {
//     status: "RUNNING",
//     startedAt,
//     completedAt: null,
//     error: null,
//     summary: null,
//   });
//   saveMissingInvoiceJobState();

//   const counts = {
//     sapInvoiceCount: 0,
//     cboRecordCount: 0,
//     matchedCount: 0,
//     sentCount: 0,
//     failedCount: 0,
//     duplicateCount: 0,
//     uncertainCount: 0,
//     localFinalCount: 0,
//     deferredCount: 0,
//   };

//   try {
//     const { fromDate, toDate, mode, hasWork } =
//       getMissingInvoiceDateRange(runType);
//     const summary = {
//       runType,
//       mode,
//       fromDate,
//       toDate,
//       ...counts,
//     };
//     runState.summary = summary;

//     if (!hasWork) {
//       runState.status = "COMPLETED";
//       runState.completedAt = new Date().toISOString();
//       saveMissingInvoiceJobState();
//       return summary;
//     }

//     log("[MISSING] Starting SAP/CBO processing", {
//       runType,
//       mode,
//       fromDate,
//       toDate,
//     });

//     const [rvDrRows, dzRows, dgRows] = await Promise.all([
//       fetchHistoricalAgingRows(toDate),
//       fetchHistoricalDZAgingRows(fromDate, toDate),
//       fetchHistoricalDGAgingRows(fromDate, toDate),
//     ]);
//     const allSapRows = [...rvDrRows, ...dzRows, ...dgRows];
//     const sapInvoices = new Map();

//     for (const row of allSapRows) {
//       const type = getAccountingDocumentType(row);
//       if (!INVOICE_DOCUMENT_TYPES.has(type)) continue;
//       if (getCompanyCode(row) !== "1000") continue;

//       const invoiceDate = getManualDateKey(getInvoiceEligibilityDate(row));
//       if (!invoiceDate || invoiceDate < fromDate || invoiceDate > toDate) {
//         continue;
//       }

//       const key = makeInvoiceKey(row);
//       if (!getInvoiceNumber(row) || !getAccountingDoc(row) || key === "||") {
//         throw new Error(
//           `SAP invoice identity is incomplete for document ${getAccountingDoc(row) || "(missing)"}.`
//         );
//       }
//       if (!sapInvoices.has(key)) sapInvoices.set(key, row);
//     }
//     counts.sapInvoiceCount = sapInvoices.size;

//     const cboKeys = new Set();
//     for await (const record of cboStorage.readRecords()) {
//       counts.cboRecordCount++;
//       const key = String(record.InvoiceKey || "").trim();
//       if (key) cboKeys.add(key);
//     }

//     for (const [key, row] of sapInvoices) {
//       if (cboKeys.has(key)) {
//         counts.matchedCount++;
//         continue;
//       }

//       const previousResult = missingInvoiceJobState.invoiceResults[key];
//       const item =
//         previousResult?.item || createMissingInvoiceItem(row);
//       const localFinal = state.sent[key]
//         ? { status: "SENT", history: state.sent[key] }
//         : state.duplicates[key]
//           ? { status: "DUPLICATE", history: state.duplicates[key] }
//           : state.failed[key]
//             ? { status: "FAILED", history: state.failed[key] }
//             : null;

//       if (
//         previousResult?.status === "SUBMISSION_PENDING" ||
//         previousResult?.status === "UNCERTAIN"
//       ) {
//         if (previousResult.status === "SUBMISSION_PENDING" && localFinal) {
//           setMissingInvoiceResult(key, {
//             status: localFinal.status,
//             item,
//             history: localFinal.history,
//             recoveredAt: new Date().toISOString(),
//           });
//           await syncMissingInvoiceResultToCbo(
//             localFinal.status,
//             item,
//             localFinal.history
//           );
//           counts.localFinalCount++;
//           continue;
//         }
//         if (previousResult.status === "SUBMISSION_PENDING") {
//           setMissingInvoiceResult(key, {
//             ...previousResult,
//             status: "UNCERTAIN",
//             uncertainAt: new Date().toISOString(),
//             error:
//               "The server restarted while the INEBURA POST outcome was unknown. Automatic resend is blocked.",
//           });
//         }
//         counts.uncertainCount++;
//         continue;
//       }

//       if (
//         ["SENT", "FAILED", "DUPLICATE"].includes(previousResult?.status)
//       ) {
//         await syncMissingInvoiceResultToCbo(
//           previousResult.status,
//           item,
//           previousResult.history || {}
//         );
//         counts.localFinalCount++;
//         continue;
//       }

//       if (localFinal) {
//         await syncMissingInvoiceResultToCbo(
//           localFinal.status,
//           item,
//           localFinal.history
//         );
//         counts.localFinalCount++;
//         continue;
//       }

//       const activeQueueItem = state.queue.find(
//         (queueItem) =>
//           queueItem.key === key &&
//           ["QUEUED", "PROCESSING"].includes(queueItem.status)
//       );
//       const activeManualItem = manualReconciliation.queue.some(
//         (manualItem) =>
//           manualItem.key === key &&
//           ["QUEUED", "PROCESSING"].includes(manualItem.status)
//       );
//       if (
//         activeQueueItem ||
//         activeManualItem ||
//         activeInvoiceLocks.has(key)
//       ) {
//         counts.deferredCount++;
//         continue;
//       }

//       if (!acquireInvoiceLock(key)) {
//         counts.deferredCount++;
//         continue;
//       }

//       try {
//         let result;
//         try {
//           result = await submitMissingInvoice(row, allSapRows);
//         } catch (error) {
//           const failedItem = createMissingInvoiceItem(row);
//           const failed = await persistMissingInvoiceFailure(
//             failedItem,
//             error
//           );
//           result = {
//             status: "FAILED",
//             item: failedItem,
//             history: failed,
//             error: failed.error,
//           };
//           log(
//             `[MISSING] Invoice processing failed for ${key}:`,
//             error.message
//           );
//         }

//         const finalResult =
//           missingInvoiceJobState.invoiceResults[key];
//         if (["SENT", "FAILED", "DUPLICATE"].includes(result.status)) {
//           await syncMissingInvoiceResultToCbo(
//             result.status,
//             result.item,
//             result.history || finalResult?.history || {}
//           );
//         }

//         if (result.status === "SENT") counts.sentCount++;
//         else if (result.status === "FAILED") counts.failedCount++;
//         else if (result.status === "DUPLICATE") counts.duplicateCount++;
//         else if (result.status === "UNCERTAIN") counts.uncertainCount++;
//         summary.sentCount = counts.sentCount;
//         summary.failedCount = counts.failedCount;
//         summary.duplicateCount = counts.duplicateCount;
//         summary.uncertainCount = counts.uncertainCount;
//         saveMissingInvoiceJobState();
//       } finally {
//         releaseInvoiceLock(key);
//       }
//     }

//     Object.assign(summary, counts);
//     runState.summary = summary;
//     if (counts.deferredCount > 0) {
//       throw new Error(
//         `${counts.deferredCount} invoice(s) are active in the normal queue or another worker; the date cursor was not advanced.`
//       );
//     }
//     if (counts.uncertainCount > 0) {
//       throw new Error(
//         `${counts.uncertainCount} INEBURA submission(s) have an uncertain outcome; automatic resend is blocked and the date cursor was not advanced.`
//       );
//     }

//     if (mode === "INITIAL_30_DAY" || mode === "INCREMENTAL") {
//       missingInvoiceJobState.lastSuccessfulFullDate = toDate;
//       if (mode === "INITIAL_30_DAY") {
//         missingInvoiceJobState.initialScanCompleted = true;
//       }
//     }
//     if (runType === "RECOVERY") {
//       missingInvoiceJobState.lastRecoveryAt = new Date().toISOString();
//     }

//     runState.status = counts.failedCount > 0 ? "COMPLETED_WITH_ERRORS" : "COMPLETED";
//     runState.completedAt = new Date().toISOString();
//     runState.error = null;
//     saveMissingInvoiceJobState();
//     log("[MISSING] Processing completed", summary);
//     return summary;
//   } catch (error) {
//     runState.status = "FAILED";
//     runState.completedAt = new Date().toISOString();
//     runState.error = error.message || String(error);
//     runState.summary = { ...runState.summary, ...counts };
//     saveMissingInvoiceJobState();
//     log(`[MISSING] ${runType} run failed:`, runState.error);
//     throw error;
//   } finally {
//     missingInvoiceJobRunning = false;
//   }
// }

// function getNextIndiaScheduledTime(hour, minute, now = new Date()) {
//   const today = getIndiaDateKey(now);
//   const midnightUtc = Date.parse(`${today}T00:00:00.000Z`);
//   let nextRun =
//     midnightUtc + (hour * 60 + minute - 330) * 60 * 1000;
//   if (nextRun <= now.getTime()) nextRun += 24 * 60 * 60 * 1000;
//   return nextRun;
// }

// function getNextWeeklyRecoveryTime(now = new Date()) {
//   const today = getIndiaDateKey(now);
//   const todayMidnightUtc = Date.parse(`${today}T00:00:00.000Z`);

//   const dayOfWeek = new Date(todayMidnightUtc).getUTCDay();
//   const daysUntilSunday = (7 - dayOfWeek) % 7;

//   let nextRun =
//     todayMidnightUtc +
//     daysUntilSunday * 24 * 60 * 60 * 1000 -
//     330 * 60 * 1000;

//   if (nextRun <= now.getTime()) {
//     nextRun += 7 * 24 * 60 * 60 * 1000;
//   }

//   return nextRun;
// }

// function scheduleMissingInvoiceRun(runType, nextTime, reschedule) {
//   const nextRun = nextTime();
//   log(
//     `[MISSING] Next ${runType} run:`,
//     new Date(nextRun).toISOString()
//   );
//   setTimeout(() => {
//     void checkMissingInvoicesAgainstCbo(runType)
//       .catch((error) => {
//         log(`[MISSING] Scheduled ${runType} run error:`, error.message);
//       })
//       .finally(reschedule);
//   }, Math.max(0, nextRun - Date.now()));
// }

// function scheduleMissingInvoiceMidnight() {
//   scheduleMissingInvoiceRun(
//     "MIDNIGHT",
//     () => getNextIndiaScheduledTime(0, 0),
//     scheduleMissingInvoiceMidnight
//   );
// }

// function scheduleMissingInvoiceNoon() {
//   scheduleMissingInvoiceRun(
//     "NOON",
//     () => getNextIndiaScheduledTime(12, 0),
//     scheduleMissingInvoiceNoon
//   );
// }

// function scheduleMissingInvoiceWeeklyRecovery() {
//   scheduleMissingInvoiceRun(
//     "RECOVERY",
//     getNextWeeklyRecoveryTime,
//     scheduleMissingInvoiceWeeklyRecovery
//   );
// }

// /* ===== END MISSING INVOICE AUTOMATION ===== */



// //

// function getNextRetrySchedulerTime(now = new Date()) {
//   const indiaDate = new Intl.DateTimeFormat("en-CA", {
//     timeZone: "Asia/Kolkata",
//     year: "numeric",
//     month: "2-digit",
//     day: "2-digit",
//   }).formatToParts(now);
//   const values = Object.fromEntries(
//     indiaDate
//       .filter((part) => part.type !== "literal")
//       .map((part) => [part.type, Number(part.value)])
//   );
//   let nextRun = Date.UTC(
//     values.year,
//     values.month - 1,
//     values.day,
//     17,
//     30
//   );
//   if (nextRun <= now.getTime()) {
//     nextRun += 24 * 60 * 60 * 1000;
//   }
//   return nextRun;
// }

// function scheduleDailyFailedInvoiceRetry() {
//   const delay = Math.max(0, getNextRetrySchedulerTime() - Date.now());
//   log(
//     `Automatic failed-invoice retry scheduled for ${new Date(
//       getNextRetrySchedulerTime()
//     ).toISOString()} (23:00 Asia/Kolkata).`
//   );
//   setTimeout(() => {
//     const run = startFailedInvoiceRetry("SCHEDULED");
//     if (!run) {
//       log("Scheduled failed-invoice retry skipped; another retry run is active.");
//     }
//     scheduleDailyFailedInvoiceRetry();
//   }, delay);
// }

// const manualReconciliationChecks = new Map();

// app.post("/api/manual-reconciliation/check", async (req, res) => {
//   const { fromDate, toDate } = req.body || {};
//   const allowedTypes = new Set(["RV", "DZ", "DR", "DG"]);
//   const documentTypes = Array.isArray(req.body?.documentTypes)
//     ? [...new Set(req.body.documentTypes.map((type) => normalize(type).toUpperCase()))]
//     : [];
//   const fromKey = getManualDateKey(fromDate);
//   const toKey = getManualDateKey(toDate);

//   if (
//     !/^\d{4}-\d{2}-\d{2}$/.test(String(fromDate || "")) ||
//     !/^\d{4}-\d{2}-\d{2}$/.test(String(toDate || "")) ||
//     fromKey !== fromDate ||
//     toKey !== toDate ||
//     fromKey > toKey
//   ) {
//     return res.status(400).json({
//       ok: false,
//       error: "Select a valid From Date and To Date in chronological order.",
//     });
//   }
//   if (
//     documentTypes.length === 0 ||
//     documentTypes.some((type) => !allowedTypes.has(type))
//   ) {
//     return res.status(400).json({
//       ok: false,
//       error: "Select at least one supported document type: RV, DZ, DR, or DG.",
//     });
//   }

//   try {
//     const sapRows = [];

// if (documentTypes.includes("RV") || documentTypes.includes("DR")) {
//   const rvDrRows = await fetchHistoricalAgingRows(toKey);

//   sapRows.push(
//     ...rvDrRows.filter((row) => {
//       const type = getAccountingDocumentType(row);

//       return (
//         (documentTypes.includes("RV") && type === "RV") ||
//         (documentTypes.includes("DR") && type === "DR")
//       );
//     })
//   );
// }

// if (documentTypes.includes("DZ")) {
//   const dzRows = await fetchHistoricalDZAgingRows(fromKey, toKey);

//   sapRows.push(
//     ...dzRows.filter(
//       (row) => getAccountingDocumentType(row) === "DZ"
//     )
//   );
// }

// if (documentTypes.includes("DG")) {
//   const dgRows = await fetchHistoricalDGAgingRows(fromKey, toKey);

//   sapRows.push(
//     ...dgRows.filter(
//       (row) => getAccountingDocumentType(row) === "DG"
//     )
//   );
// }

//     reconcileFailedQueueItems();
//     const invoicesByKey = new Map();
//     for (const row of sapRows) {
     
//         const documentType = getAccountingDocumentType(row);

// const selectedDate = getManualDateKey(
//   documentType === "DZ" || documentType === "DG"
//     ? row.AccountingDocumentCreationDate
//     : row.PostingDate || row["Posting Date"]
// );

// if (
//   !selectedDate ||
//   selectedDate < fromKey ||
//   selectedDate > toKey ||
//   !documentTypes.includes(documentType)
// ) {
//   continue;
// }

//       const invoiceNo = getInvoiceNumber(row);
//       const accountingDoc = getAccountingDoc(row);
//       if (!invoiceNo || !accountingDoc) {
//         continue;
//       }
//       const key = makeInvoiceKey(row);
//       if (!invoicesByKey.has(key)) {
//        invoicesByKey.set(key, {
//   key,
//   row,
//   documentType,
//   postingDate: selectedDate,
// });
//       }
//     }

//     const selectedInvoices = [...invoicesByKey.values()];
//     const typeCounts = { RV: 0, DZ: 0, DR: 0, DG: 0 };
//     const missingInvoices = [];
//     let alreadySentCount = 0;
//     let duplicateCount = 0;
//     let queuedCount = 0;
//     let alreadyFailedCount = 0;

//     for (const invoice of selectedInvoices) {
//       typeCounts[invoice.documentType] += 1;
//       const inInebura = Boolean(state.sent[invoice.key]);
//       const knownDuplicate = Boolean(state.duplicates[invoice.key]);
//       const alreadyFailed = Boolean(state.failed[invoice.key]);
//       const inAutomaticQueue = state.queue.some(
//         (item) =>
//           item.key === invoice.key &&
//           ["QUEUED", "PROCESSING"].includes(item.status)
//       );

//       if (inInebura) {
//         alreadySentCount += 1;
//       } else if (knownDuplicate) {
//         duplicateCount += 1;
//       } else if (inAutomaticQueue) {
//         queuedCount += 1;
//       } else if (alreadyFailed) {
//         alreadyFailedCount += 1;
//       } else {
//         missingInvoices.push({
//           ...getManualInvoicePreview(invoice.row, invoice.key),
//           sapRow: invoice.row,
//         });
//       }
//     }

//     const checkId = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
//     manualReconciliationChecks.set(checkId, {
//       fromDate: fromKey,
//       toDate: toKey,
//       documentTypes,
//       invoices: missingInvoices,
//     });
//     while (manualReconciliationChecks.size > 10) {
//       manualReconciliationChecks.delete(
//         manualReconciliationChecks.keys().next().value
//       );
//     }

//     return res.json({
//       ok: true,
//       checkId,
//       fromDate: fromKey,
//       toDate: toKey,
//       totalSapInvoicesFound: selectedInvoices.length,
//       alreadySentCount,
//       duplicateCount,
//       queuedCount,
//       alreadyFailedCount,
//       missingCount: missingInvoices.length,
//       typeCounts,
//       missingInvoices: missingInvoices.map(({ sapRow: _sapRow, ...invoice }) => invoice),
//     });
//   } catch (error) {
//     console.error("Manual invoice check error:", error);
//     return res.status(500).json({
//       ok: false,
//       error: error.message || "Unable to check SAP invoices.",
//     });
//   }
// });

// app.post("/api/manual-reconciliation/start", (req, res) => {
//   const { checkId, keys } = req.body || {};
//   const check = manualReconciliationChecks.get(checkId);
//   if (!check) {
//     return res.status(400).json({
//       ok: false,
//       error: "The invoice check has expired. Check SAP invoices again before pushing.",
//     });
//   }
//   if (!Array.isArray(keys) || keys.some((key) => typeof key !== "string")) {
//     return res.status(400).json({
//       ok: false,
//       error: "Provide the checked invoice keys to start the manual push.",
//     });
//   }
//   if (manualReconciliation.progress?.status === "RUNNING") {
//     return res.status(409).json({
//       ok: false,
//       error: "A manual reconciliation process is already running.",
//       ...getManualProgressResponse(),
//     });
//   }

//   const selectedKeys = new Set(keys);
//   const items = check.invoices
//     .filter((invoice) => selectedKeys.has(invoice.key))
//     .map((invoice) => ({
//       ...invoice,
//       sapRow: invoice.sapRow,
//       postingDate: invoice.postingDate,
//     }));
//   if (items.length === 0 || items.length !== selectedKeys.size) {
//     return res.status(400).json({
//       ok: false,
//       error: "No eligible missing invoices were selected from this check.",
//     });
//   }

//   const run = startManualReconciliation(items);
//   if (!run) {
//     return res.status(409).json({
//       ok: false,
//       error: "A manual reconciliation process is already running.",
//     });
//   }
//   return res.status(202).json({ ok: true, ...run });
// });

// app.get("/api/manual-reconciliation/progress", (req, res) => {
//   return res.json({ ok: true, ...getManualProgressResponse() });
// });

// app.get("/api/missing-invoice-report", (req, res) => {
//   const invoiceResults = Object.entries(
//     missingInvoiceJobState.invoiceResults || {}
//   ).map(([key, result]) => ({
//     key,
//     status:
//       result.status === "SUBMISSION_PENDING"
//         ? "UNCERTAIN"
//         : result.status,
//     invoiceNo: result.item?.invoiceNo || result.history?.invoiceNo || "",
//     accountingDoc:
//       result.item?.accountingDoc || result.history?.accountingDoc || "",
//     error: result.error || result.history?.error || "",
//     updatedAt: result.updatedAt || result.uncertainAt || null,
//   }));

//   const noonRun = missingInvoiceJobState.noonRun || {};
//   const midnightRun = missingInvoiceJobState.midnightRun || {};

//   const latestRun = noonRun.summary
//     ? noonRun
//     : midnightRun.summary
//       ? midnightRun
//       : null;

//   const summary = latestRun?.summary || {};

//   return res.json({
//     ok: true,

//     totalSapInvoices: summary.sapInvoiceCount || 0,
//     matchedCount: summary.matchedCount || 0,

//     missingCount: Math.max(
//       0,
//       (summary.sapInvoiceCount || 0) - (summary.matchedCount || 0)
//     ),

//     sentCount: summary.sentCount || 0,
//     failedCount: summary.failedCount || 0,

//     initialScanCompleted: missingInvoiceJobState.initialScanCompleted,
//     lastSuccessfulFullDate:
//       missingInvoiceJobState.lastSuccessfulFullDate,
//     lastRecoveryAt: missingInvoiceJobState.lastRecoveryAt,

//     midnightRun,
//     noonRun,
//     recoveryRun: missingInvoiceJobState.recoveryRun,

//     uncertainInvoices: invoiceResults.filter(
//       (result) => result.status === "UNCERTAIN"
//     ),

//     invoiceResults,
//   });
// });

// app.post("/api/manual-reconciliation/retry", (req, res) => {
//   const keys = req.body?.keys;
//   if (!Array.isArray(keys) || keys.some((key) => typeof key !== "string")) {
//     return res.status(400).json({
//       ok: false,
//       error: "Provide failed manual invoice keys to retry.",
//     });
//   }
//   if (manualReconciliation.progress?.status === "RUNNING") {
//     return res.status(409).json({
//       ok: false,
//       error: "A manual reconciliation process is already running.",
//       ...getManualProgressResponse(),
//     });
//   }

//   reconcileFailedQueueItems();

//   const failedQueue = manualReconciliation.queue.filter(
//     (item) =>
//       item.runId === manualReconciliation.progress?.runId &&
//       item.status === "FAILED" &&
//       keys.includes(item.key) &&
//       state.failed[item.key] &&
//       !state.sent[item.key] &&
//       !state.duplicates[item.key]
//   );
//   const uniqueFailed = [
//     ...new Map(failedQueue.map((item) => [item.key, item])).values(),
//   ];
//   if (uniqueFailed.length === 0) {
//     return res.status(404).json({
//       ok: false,
//       error: "No eligible failed manual invoices were found for retry.",
//     });
//   }

//   const run = startFailedInvoiceRetry(
//     "MANUAL",
//     uniqueFailed.map((item) => item.key)
//   );
//   if (!run) {
//     return res.status(409).json({
//       ok: false,
//       error: "A failed-invoice retry process is already running.",
//       progress: failedRetryProgress,
//     });
//   }
//   return res.status(202).json({ ok: true, ...run });
// });

// /* =========================================================
//    HEALTH CHECK
// ========================================================= */

// app.get(
//   "/api/health",
//   (req, res) => {
//     res.json({
//       ok: true,

//       service:
//         "SAP-INEBURA",

//       time:
//         new Date().toISOString(),

//       queue:
//         state.queue.length,

//       sent:
//         Object.keys(
//           state.sent
//         ).length,
//     });
//   }
// );

// /* =========================================================
//    STATUS API
// ========================================================= */
// app.get("/api/history", (req, res) => {
//   try {
//     reconcileFailedQueueItems();

//     const requestedDate = normalize(req.query.date);
//     const today = getTodaySAPKeyDate();

//     const [todayYear, todayMonth, todayDay] =
//       today.split("-").map(Number);

//     const yesterday = new Date(
//       Date.UTC(todayYear, todayMonth - 1, todayDay - 1)
//     ).toISOString().slice(0, 10);

//     const dateKey = requestedDate || yesterday;
//     const dateParts = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateKey);

//     if (!dateParts) {
//       return res.status(400).json({
//         ok: false,
//         error: "Date must use YYYY-MM-DD format."
//       });
//     }

//     const [, year, month, day] = dateParts;

//     const parsed = new Date(
//       Date.UTC(Number(year), Number(month) - 1, Number(day))
//     );

//     if (
//       parsed.getUTCFullYear() !== Number(year) ||
//       parsed.getUTCMonth() !== Number(month) - 1 ||
//       parsed.getUTCDate() !== Number(day)
//     ) {
//       return res.status(400).json({
//         ok: false,
//         error: "Date is not a valid calendar date."
//       });
//     }

//     return res.json(buildDailyInvoiceReport(dateKey));

//   } catch (error) {
//     console.error("DAILY HISTORY API ERROR:", error);

//     return res.status(500).json({
//       ok: false,
//       error: "Unable to build daily invoice history.",
//       details: error.message
//     });
//   }
// });




// app.get(
//   "/api/invoice-search",
//   (req, res) => {
//     const searchTerm = normalize(req.query.invoiceNo).toLocaleLowerCase();
//     if (!searchTerm) {
//       return res.status(400).json({
//         ok: false,
//         error: "invoiceNo query parameter is required.",
//         invoiceNo: "",
//         total: 0,
//         results: [],
//       });
//     }

//     reconcileFailedQueueItems();

//     const matchesByKey = new Map();
//     const matchAliases = new Map();
//     const sources = [
//       ["failed", state.failed],
//       ["sent", state.sent],
//       ["duplicates", state.duplicates],
//       ["queue", state.queue],
//     ];

//     for (const [source, records] of sources) {
//       const entries = Array.isArray(records)
//         ? records.map((item, index) => [item.key || item.id || `queue-${index}`, item])
//         : Object.entries(records || {});

//       for (const [storedKey, item] of entries) {
//         const payloadRow = getStoredPayloadRow(item) || {};
//         const invoiceNo = normalize(
//           item.preparedInvoiceNo ||
//             item.invoiceNo ||
//             item.invoiceNumber ||
//             item.InvoiceNumber ||
//             item.InvoiceNo ||
//             payloadRow["Invoice No"]
//         );
//         if (!invoiceNo.toLocaleLowerCase().includes(searchTerm)) {
//           continue;
//         }

//         const accountingDoc = normalize(
//           item.preparedAccountingDoc ||
//             item.accountingDoc ||
//             item.accountingDocument ||
//             item.AccountingDocument ||
//             payloadRow["Document Number"]
//         );
//         const client =
//           normalize(item.client || payloadRow.Client) ||
//           getClientFromProfitCenter(item.profitCenter || payloadRow["Profit Center"]);
//         const existingKey = normalize(item.key || storedKey).toLocaleLowerCase();
//         const invoiceIdentity =
//           accountingDoc && invoiceNo && client
//             ? `invoice:${accountingDoc.toLocaleLowerCase()}|${invoiceNo.toLocaleLowerCase()}|${client.toLocaleLowerCase()}`
//             : "";
//         const identity =
//           matchAliases.get(existingKey) ||
//           matchAliases.get(invoiceIdentity) ||
//           existingKey ||
//           invoiceIdentity ||
//           `${accountingDoc}|${invoiceNo}|${client}`.toLocaleLowerCase();
//         const match = matchesByKey.get(identity) || {
//           key: existingKey || identity,
//           sources: {},
//         };
//         if (
//           !match.sources[source] ||
//           normalize(item.updatedAt || item.sentAt || item.duplicateAt) >=
//             normalize(
//               match.sources[source].updatedAt ||
//                 match.sources[source].sentAt ||
//                 match.sources[source].duplicateAt
//             )
//         ) {
//           match.sources[source] = item;
//         }
//         match.invoiceNo = invoiceNo;
//         match.accountingDoc = accountingDoc;
//         match.key = existingKey || identity;
//         matchesByKey.set(identity, match);
//         if (existingKey) {
//           matchAliases.set(existingKey, identity);
//         }
//         if (invoiceIdentity) {
//           matchAliases.set(invoiceIdentity, identity);
//         }
//       }
//     }

//     const results = [...matchesByKey.values()].map((match) => {
//       const { failed, sent, duplicates, queue } = match.sources;
//       const queueStatus = normalize(queue?.status).toUpperCase();
//       const status = sent || queueStatus === "SENT"
//         ? "SENT"
//         : queueStatus === "PROCESSING"
//           ? "PROCESSING"
//           : queueStatus === "QUEUED"
//             ? "QUEUED"
//             : duplicates
//               ? "DUPLICATE"
//               : failed
//                 ? "FAILED"
//                 : queueStatus || "UNKNOWN";
//       const detailRecords = [
//         sent,
//         queue,
//         duplicates,
//         failed,
//       ].filter(Boolean);
//       const pick = (...fields) => {
//         for (const item of detailRecords) {
//           for (const field of fields) {
//             const value = item[field];
//             if (value !== undefined && value !== null && value !== "") {
//               return value;
//             }
//           }
//           const payloadRow = getStoredPayloadRow(item);
//           if (payloadRow) {
//             for (const field of fields) {
//               const payloadField = {
//                 customerCode: "Customer Code",
//                 client: "Client",
//                 profitCenter: "Profit Center",
//               }[field];
//               const value = payloadField ? payloadRow[payloadField] : undefined;
//               if (value !== undefined && value !== null && value !== "") {
//                 return value;
//               }
//             }
//           }
//         }
//         return "";
//       };
//       const profitCenter = pick("profitCenter") || "";
//       const client =
//         pick("client") || getClientFromProfitCenter(profitCenter);
//       const createdDate =
//         pick("sapCreatedDate", "sapCreationDate", "preparedCreationDate") || "";
//       const postingDate =
//         pick("sapPostingDate", "preparedPostingDate") || "";
//       let message = "";

//       if (status === "SENT") {
//         message = "This invoice has already been successfully sent to INEBURA.";
//       } else if (status === "FAILED") {
//         message = pick("error", "preparationError") || "Invoice failed without an error message.";
//       } else if (status === "DUPLICATE") {
//         message = pick("error") || "Invoice already exists in INEBURA.";
//       } else if (status === "QUEUED") {
//         message = "Invoice is waiting in the integration queue.";
//       } else if (status === "PROCESSING") {
//         message = "Invoice is currently processing.";
//       } else {
//         message = pick("error", "preparationError") || "";
//       }

//       return {
//         key: match.key,
//         status,
//         invoiceNo: match.invoiceNo,
//         sapCreatedDate: createdDate,
//         sapPostingDate: postingDate,
//         accountingDoc:
//           match.accountingDoc ||
//           pick("preparedAccountingDoc", "accountingDoc", "accountingDocument"),
//         customerCode: pick("customerCode"),
//         client,
//         profitCenter,
//         message,
//         error: status === "FAILED" ? message : "",
//         retryCount: Number(pick("retryCount")) || 0,
//         lastRetryDate: pick("lastRetryDate"),
//         lastRetryStatus: pick("lastRetryStatus"),
//         lastRetryError: pick("lastRetryError"),
//         sentAt: pick("sentAt"),
//         duplicateAt: pick("duplicateAt"),
//         queuedAt: pick("queuedAt"),
//         updatedAt: pick("updatedAt"),
//       };
//     });

//     const priority = {
//       SENT: 0,
//       PROCESSING: 1,
//       QUEUED: 2,
//       DUPLICATE: 3,
//       FAILED: 4,
//     };
//     results.sort(
//       (a, b) =>
//         (priority[a.status] ?? 5) - (priority[b.status] ?? 5) ||
//         a.invoiceNo.localeCompare(b.invoiceNo)
//     );

//     return res.json({
//       ok: true,
//       invoiceNo: normalize(req.query.invoiceNo),
//       total: results.length,
//       results,
//     });
//   }
// );

// app.get("/api/invoice-search", (req, res) => {
//   const invoiceNo = String(req.query.invoiceNo || "")
//     .trim()
//     .toUpperCase();

//   if (!invoiceNo) {
//     return res.status(400).json({
//       ok: false,
//       message: "Invoice number is required",
//       results: [],
//     });
//   }

//   const matches = new Map();

//   function addMatches(records, recordStatus, dateField) {
//     for (const [key, item] of Object.entries(records || {})) {
//       const invoice = String(
//         item.invoiceNo ||
//         item.InvoiceNo ||
//         item.invoiceNumber ||
//         item.InvoiceNumber ||
//         item.key ||
//         key
//       ).toUpperCase();

//       if (!invoice.includes(invoiceNo)) continue;

//       matches.set(key, {
//         ...item,
//         invoiceNo: invoice,
//         status: recordStatus,
//         searchDate: item[dateField] || null,
//       });
//     }
//   }

//   // Priority: SENT > DUPLICATE > FAILED
//   addMatches(state.failed, "FAILED", "failedAt");
//   addMatches(state.duplicates, "DUPLICATE", "duplicateAt");
//   addMatches(state.sent, "SENT", "sentAt");

//   const results = [...matches.values()];

//   return res.json({
//     ok: true,
//     invoiceNo,
//     count: results.length,
//     results,
//     message: results.length
//       ? "Invoice search completed"
//       : "Invoice not found",
//   });
// });



// app.get(
//   "/api/status",
//   (req, res) => {
//     reconcileFailedQueueItems();

//     let normalizedDuplicateFailures = false;
//     for (const [key, item] of Object.entries(state.failed)) {
//       normalizedDuplicateFailures =
//         moveDuplicateFailureToHistory(key, item) ||
//         normalizedDuplicateFailures;
//     }
//     if (normalizedDuplicateFailures) {
//       saveState();
//     }

//       // The queue contains only invoices with today's SAP posting date.
//       // Sent/failed sections show outcomes recorded today.
//       // =====================================================

//    const visibleQueue = state.queue.filter(
//   (item) =>
//     ["QUEUED", "PROCESSING"].includes(item.status) &&
//     isTodayRecord(getItemEligibilityDate(item)) &&
//     Boolean(getItemEligibilityDate(item))
// );

//     const todaySent = Object.values(
//       state.sent
//     )
//       .filter(
//         (item) => {
//           return isTodayRecord(item.sentAt);
//         }
//       )
//       .sort(
//         (a, b) =>
//           String(b.sentAt).localeCompare(
//             String(a.sentAt)
//           )
//       );

//     const todayFailed = Object.values(
//       state.failed
//     )
//       .filter(
//         (item) => {
//           if (state.sent[item.key]) {
//             return false;
//           }

//           const activeQueueItem = state.queue.find(
//             (queuedItem) =>
//               queuedItem.key === item.key &&
//               ["QUEUED", "PROCESSING"].includes(
//                 queuedItem.status
//               )
//           );

//           if (activeQueueItem) {
//             return false;
//           }

//           return isTodayRecord(item.failedAt);
//         }
//       )
//       .sort(
//         (a, b) =>
//           String(b.failedAt).localeCompare(
//             String(a.failedAt)
//           )
//       );

//     const todayDuplicates = Object.values(
//       state.duplicates
//     )
//       .filter((item) =>
//         !state.sent[item.key] &&
//         isTodayRecord(item.duplicateAt)
//       )
//       .sort(
//         (a, b) =>
//           String(b.duplicateAt).localeCompare(
//             String(a.duplicateAt)
//           )
//       );
//    const failedHistory = Object.values(state.failed)
//   .filter(
//     (item) =>
//       !state.sent[item.key] &&
//       !state.duplicates[item.key]
//   )
//       .sort(
//         (a, b) =>
//           String(b.failedAt || "").localeCompare(
//             String(a.failedAt || "")
//           )
//       );
//     const sentHistory = Object.values(state.sent)
//       .map((item) => {
//         const queueItem = state.queue.find(
//           (candidate) => candidate.key === item.key
//         );
//         const payloadRow =
//           getStoredPayloadRow(item) ||
//           getStoredPayloadRow(queueItem || {}) ||
//           {};

//         return {
//           key: item.key,
//           invoiceNo:
//             item.invoiceNo ||
//             item.preparedInvoiceNo ||
//             queueItem?.preparedInvoiceNo ||
//             "",
//           accountingDoc:
//             item.accountingDoc ||
//             item.preparedAccountingDoc ||
//             queueItem?.preparedAccountingDoc ||
//             "",
//           sapCreatedDate:
//             item.sapCreatedDate ||
//             item.sapCreationDate ||
//             item.preparedCreationDate ||
//             queueItem?.preparedCreationDate ||
//             queueItem?.sapCreationDate ||
//             "",
//           sapPostingDate:
//             item.sapPostingDate ||
//             item.preparedPostingDate ||
//             queueItem?.preparedPostingDate ||
//             queueItem?.sapPostingDate ||
//             "",
//           customerCode:
//             item.customerCode ||
//             payloadRow["Customer Code"] ||
//             queueItem?.customerCode ||
//             "",
//           client:
//             item.client ||
//             payloadRow.Client ||
//             queueItem?.client ||
//             getClientFromProfitCenter(item.profitCenter || queueItem?.profitCenter),
//           profitCenter:
//             item.profitCenter ||
//             payloadRow["Profit Center"] ||
//             queueItem?.profitCenter ||
//             "",
//           sentAt: item.sentAt || "",
//           failedAt: item.failedAt || "",
//           retryCount: Number(item.retryCount) || 0,
//           lastRetryDate: item.lastRetryDate || "",
//           lastRetryStatus: item.lastRetryStatus || "",
//           lastRetryError: item.lastRetryError || "",
//           status: "SENT",
//           error: "",
//         };
//       })
//       .sort((a, b) =>
//         String(b.sentAt || "").localeCompare(String(a.sentAt || ""))
//       );
//     const duplicateHistory = Object.values(state.duplicates)
//       .filter((item) => !state.sent[item.key])
//       .map((item) => ({
//         key: item.key,
//         invoiceNo: item.preparedInvoiceNo || item.invoiceNo || "",
//         accountingDoc: item.preparedAccountingDoc || item.accountingDoc || "",
//         sapCreatedDate:
//           item.sapCreatedDate ||
//           item.sapCreationDate ||
//           item.preparedCreationDate ||
//           "",
//         sapPostingDate:
//           item.sapPostingDate || item.preparedPostingDate || "",
//         customerCode: item.customerCode || "",
//         client:
//           item.client || getClientFromProfitCenter(item.profitCenter),
//         profitCenter: item.profitCenter || "",
//         status: "SKIPPED",
//         error: item.error || "Invoice was skipped as a duplicate.",
//         failedAt: item.failedAt || "",
//         duplicateAt: item.duplicateAt || "",
//         retryCount: Number(item.retryCount) || 0,
//         lastRetryDate: item.lastRetryDate || "",
//         lastRetryStatus: "SKIPPED",
//         lastRetryError: item.lastRetryError || item.error || "",
//       }))
//       .sort((a, b) =>
//         String(b.duplicateAt || "").localeCompare(
//           String(a.duplicateAt || "")
//         )
//       );

//     res.json({
//       lastSyncAt:
//         state.lastSyncAt,

//       lastSyncResult:
//         state.lastSyncResult,

//       // Active queue items only; SENT and FAILED appear separately.
//       queue:
//         visibleQueue,

//       // TODAY ONLY
//       sent:
      
//         todaySent,

//       // TODAY ONLY
//       failed:
//         todayFailed,

//       failedHistory,
//       failedCount: failedHistory.length,
//       sentHistory,
//       duplicateHistory,
//       failedRetryDateRange: getFailedInvoiceDateRange(),
//       failedRetryProgress,

//       duplicates:
//         todayDuplicates,

//       config: {
//         delayMinutes,
//         preparationDelayMinutes,

//         allowedProfitCenters:
//           parseAllowedProfitCenters(),

//         pollEnabled:
//           String(
//             process.env.AUTO_SYNC_ENABLED ||
//             "false"
//           ).toLowerCase() === "true",

//         pollMinutes:
//           Number(
//             process.env.AUTO_SYNC_MINUTES ||
//             1
//           ),

//         failedRetryTime: "23:00 Asia/Kolkata",
//       },
//     });
//   }
// );

// /* =========================================================
//    MANUAL SAP SYNC
// ========================================================= */

// app.post(
//   "/api/sync",
//   async (req, res) => {
//     try {
//       const result =
//         await syncSAP();

//       res.json({
//         ok: true,

//         result,
//       });
//     } catch (error) {
//       console.error(
//         "SAP sync error:",
//         error
//       );

//       res.status(500).json({
//         ok: false,

//         error:
//           error.message,
//       });
//     }
//   }
// );

// app.post(
//   "/api/retry-failed",
//   (req, res) => {
//     const requestedKeys = req.body?.keys;
//     if (
//       requestedKeys !== undefined &&
//       (!Array.isArray(requestedKeys) ||
//         requestedKeys.some((key) => typeof key !== "string"))
//     ) {
//       return res.status(400).json({
//         ok: false,
//         error: "Retry keys must be an array of invoice-history keys.",
//       });
//     }

//     if (
//       requestedKeys &&
//       !requestedKeys.some(
//         (key) =>
//           state.failed[key] &&
          
//           !state.sent[key] &&
//           !state.duplicates[key]
//       )
//     ) {
//       return res.status(404).json({
//         ok: false,
//         error: "No eligible failed invoice was found for retry.",
//       });
//     }

//     const run = startFailedInvoiceRetry("MANUAL", requestedKeys || null);
//     if (!run) {
//       return res.status(409).json({
//         ok: false,
//         error: "A failed-invoice retry process is already running.",
//         progress: failedRetryProgress,
//       });
//     }

//     return res.status(202).json({
//       ok: true,
//       ...run,
//     });
//   }
// );

// /* =========================================================
//    PROCESS DUE QUEUE MANUALLY
// ========================================================= */

// app.post(
//   "/api/process-now",
//   async (req, res) => {
//     try {
//       await processDueItems();

//       res.json({
//         ok: true,
//       });
//     } catch (error) {
//       res.status(500).json({
//         ok: false,

//         error:
//           error.message,
//       });
//     }
//   }
// );

// /* =========================================================
//    RETRY FAILED QUEUE ITEM
// ========================================================= */

// app.post(
//   "/api/retry/:id",
//   async (req, res) => {
//     const item =
//       state.queue.find(
//         (x) =>
//           x.id ===
//           req.params.id
//       );

//     if (!item) {
//       return res.status(404).json({
//         ok: false,
//         error:
//           "Queue item not found",
//       });
//     }

//     const sentKey = item.preparedKey || item.key;
//     if (state.sent[sentKey]) {
//       delete state.failed[item.key];
//       item.status = "SENT";
//       item.error = null;
//       item.failedAt = null;
//       item.updatedAt = new Date().toISOString();
//       saveState();

//       return res.json({
//         ok: true,
//         alreadySent: true,
//         item,
//       });
//     }

//     if (state.duplicates[sentKey]) {
//       return res.status(409).json({
//         ok: false,
//         error:
//           "INEBURA already has this client and invoice number in Authorized Invoices. It is listed under Already Exists and should not be retried.",
//       });
//     }

//     const previousPdfPath = path.join(
//       PDF_DIR,
//       `${item.id}.pdf`
//     );

//     if (!getItemPostingDate(item)) {
//       return res.status(409).json({
//         ok: false,
//         error:
//           "This invoice cannot be retried because its SAP posting date is missing.",
//       });
//     }

//     if (!isTodayRecord(getItemEligibilityDate(item))) {
//       return res.status(409).json({
//         ok: false,
//         error:
//           "This invoice cannot be retried because its SAP eligibility date is not today",
//       });
//     }

//     if (fs.existsSync(previousPdfPath)) {
//       fs.unlinkSync(previousPdfPath);
//     }

//     item.status =
//       "QUEUED";

//     item.error = null;
//     item.failedAt = null;
//     delete state.failed[item.key];

//     item.pdfError = null;
//     item.preparationStatus = "WAITING";
//     item.preparationError = null;
//     item.preparationAttempts = 0;
//     item.preparationNextAttemptAt = null;
//     item.preparedAt = null;
//     item.preparedPayload = null;
//     item.preparedPostingDate = null;
//     item.preparedInvoiceNo = null;
//     item.preparedAccountingDoc = null;
//     item.preparedKey = null;
//     item.preparedPdfPath = null;

//     const retryStartedAt = new Date();
//     item.queuedAt = retryStartedAt.toISOString();
//     item.processAfter = new Date(
//       retryStartedAt.getTime() + delayMinutes * 60 * 1000
//     ).toISOString();

//     saveState();

//     await processDueItems();

//     res.json({
//       ok: true,

//       item,
//     });
//   }
// );

// /* =========================================================
//    DELETE QUEUE ITEM
// ========================================================= */

// app.delete(
//   "/api/queue/:id",
//   (req, res) => {
//     const index =
//       state.queue.findIndex(
//         (x) =>
//           x.id ===
//           req.params.id
//       );

//     if (index < 0) {
//       return res.status(404).json({
//         ok: false,

//         error:
//           "Queue item not found",
//       });
//     }

//     const removed =
//       state.queue.splice(
//         index,
//         1
//       )[0];

//     saveState();

//     res.json({
//       ok: true,

//       removed,
//     });
//   }
// );

// /* =========================================================
//    OPTIONAL AUTOMATIC SAP DISCOVERY
// ========================================================= */

// /*
//   IMPORTANT:

//   You said Event Mesh is NOT available.

//   Therefore this is optional polling.

//   AUTO_SYNC_ENABLED=false
//       -> no automatic SAP calls

//   AUTO_SYNC_ENABLED=true
//       -> SAP AR Aging is checked every
//          AUTO_SYNC_MINUTES

//   The configured invoice queue delay
//   is completely separate.
// */

// const autoSyncEnabled =
//   String(
//     process.env
//       .AUTO_SYNC_ENABLED ||
//       "false"
//   ).toLowerCase() ===
//   "true";

// const pollMinutes =
//   Math.max(
//     1,

//     Number(
//       process.env
//         .AUTO_SYNC_MINUTES ||
//         10
//     )
//   );

// if (
//   autoSyncEnabled
// ) {
//   log(
//     `Automatic SAP sync enabled: every ${pollMinutes} minutes`
//   );

//   const runAutomaticSync = () => {
//     syncSAP().catch((error) =>
//       log(
//         "Automatic SAP sync failed:",
//         error.message
//       )
//     );
//   };

//   setInterval(
//     runAutomaticSync,
//     pollMinutes * 60 * 1000
//   );

//   setImmediate(runAutomaticSync);
// } else {
//   log(
//     "Automatic SAP sync disabled."
//   );
// }

// /* =========================================================
//    QUEUE PROCESSOR
// ========================================================= */

// function runQueueProcessor() {
//   processDueItems().catch(
//     (error) =>
//       log(
//         "Queue processing failed:",
//         error.message
//       )
//   );
// }

// setInterval(
//   runQueueProcessor,
//   processCheckSeconds * 1000
// );

// setImmediate(runQueueProcessor);

// scheduleDailyFailedInvoiceRetry();
// if (
//   String(process.env.MISSING_INVOICE_JOB_ENABLED)
//     .toLowerCase() === "true"
// ) {
//   scheduleMissingInvoiceMidnight();
//   scheduleMissingInvoiceNoon();
//   scheduleMissingInvoiceWeeklyRecovery();
// } else {
//   log("Missing invoice automation disabled.");
// }

// function runPdfRetentionCleanup() {
//   try {
//     cleanupExpiredInvoiceData();
//     cleanupExpiredPreparedPdfs();
//   } catch (error) {
//     log(
//       "Invoice and PDF retention cleanup failed:",
//       error.message
//     );
//   }
// }




// // ===== MIDNIGHT SCHEDULE FOR LOCAL CLEANUP ONLY (1-day retention) =====
// function scheduleLocalMidnightCleanup() {
//   const now = new Date();
//   const nextMidnight = new Date(now);
//   nextMidnight.setHours(24, 0, 0, 0);  // Next 00:00
//   const msUntilMidnight = nextMidnight.getTime() - now.getTime();

//   setTimeout(() => {
//     runPdfRetentionCleanup();
//     setInterval(runPdfRetentionCleanup, 24 * 60 * 60 * 1000);
//   }, msUntilMidnight);

//   runPdfRetentionCleanup(); // Run once on startup
// }

// scheduleLocalMidnightCleanup();
// // ===== END LOCAL MIDNIGHT SCHEDULE =====


// // ===== CBO 30-DAY ROTATION (simple daily, not midnight) =====
// // Runs once on startup, then every 24h from whenever server started
// setInterval(cleanupCboRecords, 24 * 60 * 60 * 1000);
// cleanupCboRecords();
// // ===== END CBO ROTATION =====

// // Optional: Manual trigger endpoint
// app.post('/api/cbo/cleanup', async (req, res) => {
//   try {
//     await cleanupCboRecords();
//     res.json({ ok: true, message: 'CBO expired records removed' });
//   } catch (e) {
//     log('CBO cleanup endpoint error:', e);
//     res.status(500).json({ ok: false, error: e.message });
//   }
// });
// // ===== END CBO CLEANUP =====


// //

// app.use(express.static(path.join(__dirname, "dist")));

// app.get("/api/{*splat}", (req, res) => {
//   res.status(404).json({ error: "API route not found" });
// });

// app.get("/{*splat}", (req, res) => {
//   res.sendFile(path.join(__dirname, "dist", "index.html"));
// });



// /* =========================================================
//    START SERVER
// ========================================================= */

// app.listen(
//   PORT,
//   () => {
//     log(
//       `SAP-INEBURA backend running on http://localhost:${PORT}`
//     );

//     log(
//       `Auto SAP sync: ${
//         autoSyncEnabled
//           ? `ON every ${pollMinutes} minutes`
//           : "OFF"
//       }`
//     );

//     log(
//       `Queue delay: ${
//         delayMinutes
//       } minutes`
//     );

//     log(
//       `Queue processor: every ${processCheckSeconds} seconds`
//     );
//   }
// );









// // new one  missing invoice send atuo ( 12 am,12pm)






// import path from "path";
// import { fileURLToPath } from "url";
// import dotenv from "dotenv";
// import express from "express";
// import cors from "cors";
// import axios from "axios";
// import fs from "fs";
// import FormData from "form-data";
// import { createCboStorage } from "./cboStorage.js";

// const app = express();

// const INDIA_DATE_FORMATTER = new Intl.DateTimeFormat("en-CA", {
//   timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit",
// });
// function toIndiaDateKey(date) {
//   const values = {};
//   for (const part of INDIA_DATE_FORMATTER.formatToParts(date)) {
//     if (part.type !== "literal") values[part.type] = part.value;
//   }
//   return `${values.year}-${values.month}-${values.day}`;
// }

// const INVOICE_DOCUMENT_TYPES = new Set(["RV", "DR", "DZ", "DG"]);

// const __filename = fileURLToPath(import.meta.url);
// const __dirname = path.dirname(__filename);




// dotenv.config({
//   path: path.join(__dirname, ".env"),
// });


// const cboStorage = createCboStorage();


// function toCboText(value, maxLength = 500) {
//   if (value === undefined || value === null || value === "") {
//     return undefined;
//   }

//   return String(value).slice(0, maxLength);
// }

// function toCboJson(value, maxLength = 500) {
//   if (value === undefined || value === null || value === "") {
//     return undefined;
//   }

//   let result;

//   try {
//     result = typeof value === "string"
//       ? value
//       : JSON.stringify(value);
//   } catch {
//     result = String(value);
//   }

//   return result.slice(0, maxLength);
// }

// async function syncInvoiceFinalStatusToCbo(status, item, history = {}) {
//   try {
//     if (String(process.env.CBO_WRITES_ENABLED).toLowerCase() !== "true") {
//       return false;
//     }

//    const invoiceKey = history.key || item?.key;

// if (!invoiceKey) {
//   log("CBO sync skipped: InvoiceKey is missing.");
//   return false;
// }
//     // Preserve the original queue timestamp.
//     // Do not generate a new timestamp for old invoices.
//     if (!item.queuedAt) {
//       log("CBO sync skipped: queuedAt is missing for", item.key);
//       return false;
//     }

//     const normalizedStatus = String(status || "").toUpperCase();

//     if (!["SENT", "FAILED", "DUPLICATE"].includes(normalizedStatus)) {
//       log("CBO sync skipped: unsupported final status", normalizedStatus);
//       return false;
//     }

//     const finalAt =
//       normalizedStatus === "SENT"
//         ? history.sentAt || new Date().toISOString()
//         : normalizedStatus === "FAILED"
//           ? history.failedAt || new Date().toISOString()
//           : history.duplicateAt || new Date().toISOString();

//     const changes = {
//       InvoiceKey: toCboText(invoiceKey, 100),
//       QueuedAt: item.queuedAt,
//       ProcessAfter: item.processAfter || undefined,

//       AccountingDocument: toCboText(
//         history.accountingDoc || item.accountingDoc,
//         20
//       ),

//       CompanyCode: toCboText(item.companyCode, 20),

//       DocumentType: toCboText(
//         history.accountingDocumentType ||
//         item.accountingDocumentType,
//         20
//       ),

//       Customer: toCboText(
//         history.customerCode || item.customerCode,
//         20
//       ),

//       ProfitCenter: toCboText(
//         history.profitCenter || item.profitCenter,
//         20
//       ),

//       IneburaClient: toCboText(
//         history.client || item.client,
//         20
//       ),

//       InvoiceNumber: toCboText(
//         history.invoiceNo ||
//         history.preparedInvoiceNo ||
//         item.invoiceNo ||
//         item.preparedInvoiceNo,
//         20
//       ),

//       ProcessingStatus: normalizedStatus,

//       RetryCount: Number(
//         history.retryCount ?? item.retryCount ?? 0
//       ),

//       LastAttemptAt:
//         history.lastRetryDate ||
//         history.lastAttemptAt ||
//         finalAt,

//       LastUpdatedAt: new Date().toISOString(),

//      LastError:
//   normalizedStatus === "SENT"
//     ? null
//     : toCboText(
//         history.lastRetryError ||
//         history.error ||
//         item.lastRetryError ||
//         item.error,
//         500
//       ),

//      INEBURAResponse: toCboJson(
//   history.ineburaResponse ||
//   history.response?.ineburaResponse ||
//   item.response?.ineburaResponse,
//   500
// ),

//       RetryBlocked: Boolean(
//         history.retryBlocked || item.retryBlocked
//       ),
//     };

//     if (normalizedStatus === "SENT") {
//       changes.SentAt = finalAt;
//     } else if (normalizedStatus === "FAILED") {
//       changes.FailedAt = finalAt;
//     } else {
//       changes.DuplicateAt = finalAt;
//     }

//     // Remove undefined fields so they are not sent to SAP.
//     for (const field of Object.keys(changes)) {
//       if (changes[field] === undefined) {
//         delete changes[field];
//       }
//     }

//     if (normalizedStatus === "SENT") {
//       await cboStorage.markSent(invoiceKey, changes);
//     } else if (normalizedStatus === "FAILED") {
//      await cboStorage.markFailed(invoiceKey, changes);
//     } else {
//      await cboStorage.markDuplicate(invoiceKey, changes);
//     }

//     log(`CBO final status updated: ${item.key} - ${normalizedStatus}`);
//     return true;
//   } catch (error) {
//     const detail = error.response?.data ? JSON.stringify(error.response.data).slice(0, 600) : "";
//     log(`CBO final status update failed for ${item?.key}:`, error.message, detail);
//     return false;
//   }
// }


// /* =========================================================
//    SERVER CONFIGURATION
// ========================================================= */

// const PORT = Number(process.env.PORT || 5000);
// const configuredDelayMinutes = Number(
//   process.env.DELAY_MINUTES || 45
// );
// const delayMinutes =
//   Number.isFinite(configuredDelayMinutes) &&
//   configuredDelayMinutes > 0
//     ? configuredDelayMinutes
//     : 10;
// const configuredPreparationDelayMinutes = Number(
//   process.env.PREPARATION_DELAY_MINUTES || 30
// );
// const preparationDelayMinutes =
//   Number.isFinite(configuredPreparationDelayMinutes) &&
//   configuredPreparationDelayMinutes >= 0 &&
//   configuredPreparationDelayMinutes < delayMinutes
//     ? configuredPreparationDelayMinutes
//     : Math.max(0, delayMinutes - 15);
//     // Missing invoice timing
// const MISSING_PREPARATION_DELAY_MINUTES = 28;
// const MISSING_ADDITIONAL_WAIT_MINUTES = 15;

// const configuredProcessCheckSeconds = Number(
//   process.env.PROCESS_CHECK_SECONDS || 1
// );
// const processCheckSeconds =
//   Number.isFinite(configuredProcessCheckSeconds) &&
//   configuredProcessCheckSeconds > 0
//     ? configuredProcessCheckSeconds
//     : 1;

// app.use(
//   cors({
//     origin: "*",
//     credentials: false,
//   })
// );

// app.use(express.json({ limit: "50mb" }));

// /* =========================================================
//    FILE-BASED STATE
// ========================================================= */

// const DATA_DIR = path.join(__dirname, "data");
// const STATE_FILE = path.join(DATA_DIR, "state.json");
// const MANUAL_RECONCILIATION_FILE = path.join(
//   DATA_DIR,
//   "manual-reconciliation.json"
// );
// const PDF_DIR = path.join(DATA_DIR, "prepared-pdfs");

// const MISSING_INVOICE_JOB_FILE = path.join(
//   DATA_DIR,
//   "missing-invoice-job.json"
// );

// fs.mkdirSync(DATA_DIR, { recursive: true });
// fs.mkdirSync(PDF_DIR, { recursive: true });

// // Missing invoice job state is stored separately from the main state file.

// const DEFAULT_MISSING_INVOICE_JOB_STATE = {
//   initialScanCompleted: false,
//   lastSuccessfulFullDate: null,
//   lastRecoveryAt: null,
//   invoiceResults: {},
//   midnightRun: {
//     status: "NOT_RUN",
//     startedAt: null,
//     completedAt: null,
//     error: null,
//   },
//   noonRun: {
//     status: "NOT_RUN",
//     startedAt: null,
//     completedAt: null,
//     error: null,
//   },
//   recoveryRun: {
//     status: "NOT_RUN",
//     startedAt: null,
//     completedAt: null,
//     error: null,
//   },
// };

// function loadMissingInvoiceJobState() {
//   try {
//     if (!fs.existsSync(MISSING_INVOICE_JOB_FILE)) {
//       return structuredClone(
//         DEFAULT_MISSING_INVOICE_JOB_STATE
//       );
//     }

//     const savedState = JSON.parse(
//       fs.readFileSync(MISSING_INVOICE_JOB_FILE, "utf8")
//     );
//     return {
//       ...structuredClone(DEFAULT_MISSING_INVOICE_JOB_STATE),
//       ...savedState,
//       invoiceResults:
//         savedState.invoiceResults &&
//         typeof savedState.invoiceResults === "object" &&
//         !Array.isArray(savedState.invoiceResults)
//           ? savedState.invoiceResults
//           : {},
//       midnightRun: {
//         ...DEFAULT_MISSING_INVOICE_JOB_STATE.midnightRun,
//         ...savedState.midnightRun,
//       },
//       noonRun: {
//         ...DEFAULT_MISSING_INVOICE_JOB_STATE.noonRun,
//         ...savedState.noonRun,
//       },
//       recoveryRun: {
//         ...DEFAULT_MISSING_INVOICE_JOB_STATE.recoveryRun,
//         ...savedState.recoveryRun,
//       },
//     };
//   } catch (error) {
//     log(
//       "[MISSING] Job state read error:",
//       error.message
//     );

//     throw error;
//   }
// }

// let missingInvoiceJobState =
//   loadMissingInvoiceJobState();

// function saveMissingInvoiceJobState() {
//   const tempFile =
//     `${MISSING_INVOICE_JOB_FILE}.tmp`;

//   fs.writeFileSync(
//     tempFile,
//     JSON.stringify(missingInvoiceJobState)
//   );

//   fs.renameSync(
//     tempFile,
//     MISSING_INVOICE_JOB_FILE
//   );
// }


// const emptyState = {
//   queue: [],
//   sent: {},
//   failed: {},
//   duplicates: {},
//   lastSyncAt: null,
//   lastSyncResult: null,
// };

// function getAccountingDocumentType(row) {
//   return normalize(row?.AccountingDocumentType).toUpperCase();
// }

// function getItemAccountingDocumentType(item) {
//   const payload = Array.isArray(item.preparedPayload)
//     ? item.preparedPayload[0]
//     : item.preparedPayload;

//   return normalize(
//     item.preparedAccountingDocumentType ||
//       item.accountingDocumentType ||
//       payload?.["Document Type"]
//   ).toUpperCase();
// }

// function getIneburaRejection(result) {
//   if (!result || typeof result !== "object") {
//     return "";
//   }

//   const rejectedCount = Number(result.rejected || 0);
//   const rejectedInvoices = Array.isArray(result.invoices)
//     ? result.invoices.filter(
//         (invoice) =>
//           String(invoice.status || "").toUpperCase() ===
//           "REJECTED"
//       )
//     : [];

//   if (
//     result.success !== false &&
//     rejectedCount === 0 &&
//     rejectedInvoices.length === 0
//   ) {
//     return "";
//   }

//   const rejectionDetails = rejectedInvoices
//     .map(
//       (invoice) =>
//         `${invoice.invoiceNo || invoice.index || "Invoice"}: ${invoice.reason || "Rejected"}`
//     )
//     .join("; ");

//   return (
//     `INEBURA rejected invoice${rejectedCount === 1 ? "" : "s"}` +
//     (rejectionDetails
//       ? `: ${rejectionDetails}`
//       : result.message
//         ? `: ${result.message}`
//         : "")
//   );
// }

// function isIneburaDuplicateRejection(message) {
//   return /deduplication check on client and invoice no|invoice already exists in authorized invoices/i
//     .test(message);
// }

// function moveDuplicateFailureToHistory(key, item) {
//   if (!isIneburaDuplicateRejection(item.error || "")) {
//     return false;
//   }

//   if (state.sent[key]) {
//     delete state.failed[key];
//     delete state.duplicates[key];
//     const sentQueueItem = state.queue.find(
//       (candidate) => candidate.key === key
//     );
//     if (sentQueueItem) {
//       sentQueueItem.status = "SENT";
//       sentQueueItem.error = null;
//       sentQueueItem.duplicateAt = null;
//       sentQueueItem.updatedAt = new Date().toISOString();
//     }
//     return true;
//   }

//   const duplicateAt =
//     item.failedAt || new Date().toISOString();
//   state.duplicates[key] = {
//     ...item,
//     status: "DUPLICATE",
//     duplicateAt,
//   };

//   const queueItem = state.queue.find(
//     (candidate) => candidate.key === key
//   );
//   if (queueItem) {
//     queueItem.status = "DUPLICATE";
//     queueItem.error = item.error;
//     queueItem.duplicateAt = duplicateAt;
//     queueItem.updatedAt = duplicateAt;
//   }

//   delete state.failed[key];
//   return true;
// }

// function loadState() {
//   try {
//     if (!fs.existsSync(STATE_FILE)) {
//       fs.writeFileSync(
//         STATE_FILE,
//         JSON.stringify(emptyState, null, 2)
//       );

//       return structuredClone(emptyState);
//     }

//     return JSON.parse(
//       fs.readFileSync(STATE_FILE, "utf8")
//     );
//   } catch (error) {
//     console.error(
//       "State load error:",
//       error.message
//     );

//     return structuredClone(emptyState);
//   }
// }

// let state = loadState();
// state.duplicates ||= {};

// let correctedRejectedSentRecords = false;
// let adjustedQueueDeadlines = false;
// let skippedOlderQueueItems = false;
// let migratedQueuePostingDates = false;
// let clearedStaleFailureRecords = false;
// let migratedDuplicateFailures = false;
// let migratedFailedHistoryFields = false;
// let migratedQueueFailures = false;
// let recoveredProcessingItems = false;
// let resetEarlyPreparations = false;
// let resetPostalCodeCityPreparations = false;
// let skippedPreviousDayQueueItems = 0;

// for (const [key, item] of Object.entries(state.failed)) {
//   migratedDuplicateFailures =
//     moveDuplicateFailureToHistory(key, item) ||
//     migratedDuplicateFailures;
// }

// for (const [key, item] of Object.entries(state.failed)) {
//   const history = createFailedInvoiceHistory(
//     { ...item, key: item.key || key },
//     item.error || item.errorMessage || "",
//     item.failedAt || item.lastRetryDate || new Date().toISOString()
//   );
//   if (
//     item.sapCreatedDate === undefined ||
//     item.customerCode === undefined ||
//     item.client === undefined ||
//     item.retryCount === undefined ||
//     item.lastRetryDate === undefined ||
//     item.lastRetryStatus === undefined ||
//     item.lastRetryError === undefined ||
//     item.errorMessage === undefined ||
//     item.invoiceNumber === undefined ||
//     item.accountingDocument === undefined
//   ) {
//     state.failed[key] = history;
//     migratedFailedHistoryFields = true;
//   }
// }

// for (const item of state.queue) {
//   const key = item.key;
//   if (
//     String(item.status || "").toUpperCase() !== "FAILED" ||
//     !key ||
//     state.failed[key] ||
//     state.sent[key] ||
//     state.duplicates[key]
//   ) {
//     continue;
//   }

//   state.failed[key] = createFailedInvoiceHistory(
//     item,
//     item.error || item.preparationError || "Invoice failed without an error message.",
//     item.failedAt || item.updatedAt || new Date().toISOString()
//   );
//   migratedQueueFailures = true;
// }

// for (const item of state.queue) {
//   if (item.status === "PROCESSING") {
//     item.status = "QUEUED";
//     item.updatedAt = new Date().toISOString();
//     recoveredProcessingItems = true;
//   }

//   const preparedInvoice = Array.isArray(item.preparedPayload)
//     ? item.preparedPayload[0]
//     : item.preparedPayload;
//   if (
//   item.status === "QUEUED" &&
//   item.preparationStatus === "READY" &&
//   preparedInvoice
// ) {
//   item.preparationStatus = "WAITING";
//   item.preparationError = null;
//   item.preparedAt = null;
//   item.preparedPayload = null;
//   item.preparedBillingDocument = null;
//   item.preparedBillingDocumentCandidates = null;
//   item.preparedAccountingDocumentType = null;
//   item.preparedCreationDate = null;
//   item.preparedPostingDate = null;
//   item.preparedInvoiceNo = null;
//   item.preparedAccountingDoc = null;
//   item.preparedKey = null;
//   item.preparedPdfPath = null;

//   resetPostalCodeCityPreparations = true;
// }

//   const preparationQueuedAt = new Date(item.queuedAt).getTime();
//   const preparedAt = new Date(item.preparedAt).getTime();
// const preparationStartsAt =
//   preparationQueuedAt +
//   getItemPreparationDelayMinutes(item) * 60 * 1000;
//   if (
//     item.status === "QUEUED" &&
//     item.preparationStatus === "READY" &&
//     Number.isFinite(preparationQueuedAt) &&
//     (!Number.isFinite(preparedAt) || preparedAt < preparationStartsAt)
//   ) {
//     item.preparationStatus = "WAITING";
//     item.preparationError = null;
//     item.preparedAt = null;
//     item.preparedPayload = null;
//     item.preparedBillingDocument = null;
//     item.preparedBillingDocumentCandidates = null;
//     item.preparedAccountingDocumentType = null;
//     item.preparedCreationDate = null;
//     item.preparedPostingDate = null;
//     item.preparedInvoiceNo = null;
//     item.preparedAccountingDoc = null;
//     item.preparedKey = null;
//     item.preparedPdfPath = null;
//     resetEarlyPreparations = true;
//   }


//   const storedPostingDate = getItemPostingDate(item);

//   if (
//     storedPostingDate &&
//     !item.preparedPostingDate &&
//     !item.sapPostingDate
//   ) {
//     item.preparedPostingDate = storedPostingDate;
//     migratedQueuePostingDates = true;
//   }

//   if (
//     ["QUEUED", "PROCESSING"].includes(item.status) &&
//     !storedPostingDate
//   ) {
//     item.status = "SKIPPED";
//     item.error =
//       "Not processed: SAP posting date is missing from the queued invoice.";
//     item.updatedAt = new Date().toISOString();
//     skippedOlderQueueItems = true;
//     continue;
//   }

//   const storedEligibilityDate = getItemEligibilityDate(item);

// if (
//   ["QUEUED", "PROCESSING"].includes(item.status) &&
//   !storedEligibilityDate
// ) {
//   item.status = "SKIPPED";
//   item.error =
//     "Not processed: SAP eligibility date is missing from the queued invoice.";
//   item.updatedAt = new Date().toISOString();
//   skippedOlderQueueItems = true;
//   continue;
// }



//  if (
//   ["QUEUED", "PROCESSING"].includes(item.status) &&
//   !isMissingInvoiceItem(item) &&
//   skipPreviousDayQueueItem(item)
// ) {
//     skippedPreviousDayQueueItems += 1;
//     continue;
//   }

//   if (
//     item.status !== "QUEUED" ||
//     !item.queuedAt ||
//     !item.processAfter
//   ) {
//     continue;
//   }

//   const queuedAt = new Date(item.queuedAt).getTime();
//   const currentDeadline =
//     new Date(item.processAfter).getTime();
//   const configuredDeadline =
//   queuedAt +
//   (
//     isMissingInvoiceItem(item)
//       ? MISSING_PREPARATION_DELAY_MINUTES +
//         MISSING_ADDITIONAL_WAIT_MINUTES
//       : delayMinutes
//   ) * 60 * 1000;

//   if (
//     Number.isFinite(queuedAt) &&
//     Number.isFinite(currentDeadline) &&
//     configuredDeadline !== currentDeadline
//   ) {
//     item.processAfter =
//       new Date(configuredDeadline).toISOString();
//     adjustedQueueDeadlines = true;
//   }
// }

// for (const [key, sentRecord] of Object.entries(state.sent)) {
//   const rejection =
//     getIneburaRejection(sentRecord.ineburaResponse);

//   if (!rejection) {
//     continue;
//   }

//   delete state.sent[key];
//   correctedRejectedSentRecords = true;

//   for (const item of state.queue) {
//     if (item.key === key && item.status === "SENT") {
//       item.status = "FAILED";
//       item.error = rejection;
//       item.failedAt = new Date().toISOString();
//       item.updatedAt = item.failedAt;
//       state.failed[key] = createFailedInvoiceHistory(
//         item,
//         rejection,
//         item.failedAt
//       );
//     }
//   }
// }

// for (const key of Object.keys(state.failed)) {
//   if (state.sent[key]) {
//     delete state.failed[key];
//     clearedStaleFailureRecords = true;
//   }
// }

// let syncRunning = false;
// let processRunning = false;
// let failedRetryRunning = false;
// let failedRetryProgress = null;
// let activeSendCount = 0;
// let lastPreparationAt = 0;
// const preparingQueueIds = new Set();
// const activeInvoiceLocks = new Set();

// function acquireInvoiceLock(key) {
//   const invoiceKey = String(key || "").trim();
//   if (!invoiceKey || activeInvoiceLocks.has(invoiceKey)) {
//     return false;
//   }

//   activeInvoiceLocks.add(invoiceKey);
//   return true;
// }

// function releaseInvoiceLock(key) {
//   activeInvoiceLocks.delete(String(key || "").trim());
// }

// let saveStateTimer = null;
// function saveStateNow() {
//   const tempFile = `${STATE_FILE}.tmp`;
//   fs.writeFileSync(tempFile, JSON.stringify(state));
//   fs.renameSync(tempFile, STATE_FILE);
// }
// function saveState() {
//   if (saveStateTimer) return;
//   saveStateTimer = setTimeout(() => {
//     saveStateTimer = null;
//     try { saveStateNow(); } catch (error) { log("State save failed:", error.message); }
//   }, 300);
// }
// function flushStateOnExit() {
//   if (saveStateTimer) { clearTimeout(saveStateTimer); saveStateTimer = null; }
//   try { saveStateNow(); } catch {}
// }
// process.on("SIGINT", () => { flushStateOnExit(); process.exit(0); });
// process.on("SIGTERM", () => { flushStateOnExit(); process.exit(0); });

// function loadManualReconciliation() {
//   try {
//     if (!fs.existsSync(MANUAL_RECONCILIATION_FILE)) {
//       return { queue: [], progress: null };
//     }

//     const saved = JSON.parse(
//       fs.readFileSync(MANUAL_RECONCILIATION_FILE, "utf8")
//     );
//     return {
//       queue: Array.isArray(saved.queue) ? saved.queue : [],
//       progress: saved.progress || null,
//     };
//   } catch (error) {
//     console.error("Manual reconciliation state load error:", error.message);
//     throw error;
//   }
// }

// let manualReconciliation = loadManualReconciliation();
// let manualRecoveryNeeded = false;
// let interruptedManualItems = 0;

// for (const item of manualReconciliation.queue) {
//   if (item.status === "PROCESSING" || item.status === "QUEUED") {
//     item.status = "FAILED";
//     item.error = "Manual reconciliation was interrupted by a server restart.";
//     item.updatedAt = new Date().toISOString();
//     interruptedManualItems += 1;
//     manualRecoveryNeeded = true;
//   }
// }
// if (manualReconciliation.progress?.status === "RUNNING") {
//   manualReconciliation.progress.status = "FAILED";
//   manualReconciliation.progress.failed =
//     (Number(manualReconciliation.progress.failed) || 0) +
//     interruptedManualItems;
//   manualReconciliation.progress.processed = Math.min(
//     manualReconciliation.progress.total,
//     (Number(manualReconciliation.progress.processed) || 0) +
//       interruptedManualItems
//   );
//   manualReconciliation.progress.processing = 0;
//   manualReconciliation.progress.currentInvoice = "";
//   manualReconciliation.progress.completedAt = new Date().toISOString();
//   manualReconciliation.progress.latestErrors = [
//     ...(manualReconciliation.progress.latestErrors || []),
//     {
//       error: "Manual reconciliation was interrupted by a server restart.",
//       status: "FAILED",
//     },
//   ].slice(-10);
//   manualRecoveryNeeded = true;
// }

// function saveManualReconciliation() {
//   const tempFile = `${MANUAL_RECONCILIATION_FILE}.tmp`;
//   fs.writeFileSync(tempFile, JSON.stringify(manualReconciliation, null, 2));
//   fs.renameSync(tempFile, MANUAL_RECONCILIATION_FILE);
// }

// if (manualRecoveryNeeded) {
//   saveManualReconciliation();
// }

// // // Keep completed invoice records and unused PDFs for 1 day (24 hours).
// const INVOICE_RETENTION_MS = 1 * 24 * 60 * 60 * 1000;

// // Run cleanup every hour.
// // const PDF_CLEANUP_INTERVAL_MS = 60 * 60 * 1000;

// // ===== CBO 30-DAY CLEANUP HELPER =====
// async function cleanupCboRecords() {
//   try {
//     const result = await cboStorage.deleteExpiredRecords();
//     log(`[CBO cleanup] checked ${result.checked} records, deleted ${result.deleted}`);
//   } catch (err) {
//     log('[CBO cleanup] FAILED:', err.message);
//   }
// }
// // ===== END CBO HELPER =====


// function getInvoiceRetentionTimestamp(item) {
//   const retentionDate =
//     item.sentAt ||
//     item.failedAt ||
//     item.duplicateAt ||
//     item.updatedAt ||
//     item.queuedAt ||
//     item.preparedAt ||
//     item.sapCreationDate ||
//     item.preparedCreationDate;

//   const parsedDate = parseDate(retentionDate);
//   return parsedDate ? parsedDate.getTime() : null;
// }

// function cleanupExpiredInvoiceData() {
//   const expirationTime = Date.now() - INVOICE_RETENTION_MS;
//   let deletedRecords = 0;

//   state.queue = state.queue.filter((item) => {
//     if (["QUEUED", "PROCESSING"].includes(item.status)) {
//       return true;
//     }

//     const timestamp = getInvoiceRetentionTimestamp(item);
//     if (timestamp === null || timestamp > expirationTime) {
//       return true;
//     }

//     deletedRecords += 1;
//     return false;
//   });

//   // Clean SENT, FAILED and DUPLICATE invoice history after 24 hours.
// for (const records of [
//   state.sent,
//   state.failed,
//   state.duplicates,
// ]) {
//   for (const [key, item] of Object.entries(records)) {
//     const timestamp = getInvoiceRetentionTimestamp(item);

//     if (timestamp !== null && timestamp <= expirationTime) {
//       delete records[key];
//       deletedRecords += 1;
//     }
//   }
// }

//   if (deletedRecords > 0) {
//     saveState();
//     log(
//      `Invoice retention cleanup deleted ${deletedRecords} invoice record(s) older than 1 day.`
//     );
//   }
// }

// function cleanupExpiredPreparedPdfs() {
//   const expirationTime = Date.now() - INVOICE_RETENTION_MS;
//   const activePdfPaths = new Set(
//     state.queue
//       .filter((item) =>
//         ["QUEUED", "PROCESSING"].includes(item.status)
//       )
//       .map((item) =>
//         item.preparedPdfPath
//           ? path.resolve(item.preparedPdfPath)
//           : ""
//       )
//       .filter(Boolean)
//   );
//   let deletedCount = 0;

//   for (const entry of fs.readdirSync(PDF_DIR, { withFileTypes: true })) {
//     if (!entry.isFile() || path.extname(entry.name).toLowerCase() !== ".pdf") {
//       continue;
//     }

//     const pdfPath = path.join(PDF_DIR, entry.name);
//     if (activePdfPaths.has(path.resolve(pdfPath))) {
//       continue;
//     }

//     const stats = fs.statSync(pdfPath);
//     if (stats.mtimeMs > expirationTime) {
//       continue;
//     }

//     fs.unlinkSync(pdfPath);
//     deletedCount += 1;
//   }

//   if (deletedCount > 0) {
//     log(
//      `PDF retention cleanup deleted ${deletedCount} prepared PDF(s) older than 1 day.`
//     );
//   }
// }

// if (
//   correctedRejectedSentRecords ||
//   adjustedQueueDeadlines ||
//   skippedOlderQueueItems ||
//   migratedQueuePostingDates ||
//   clearedStaleFailureRecords ||
//   migratedDuplicateFailures ||
//   migratedFailedHistoryFields ||
//   migratedQueueFailures ||
//   recoveredProcessingItems ||
//   resetEarlyPreparations ||
//   resetPostalCodeCityPreparations ||
//   skippedPreviousDayQueueItems
// ) {
//   saveStateNow();
//   if (correctedRejectedSentRecords) {
//     console.warn(
//       "Moved previously rejected INEBURA invoices from SENT to FAILED."
//     );
//   }
//   if (adjustedQueueDeadlines) {
//     console.log(
//       `Updated queued invoice deadlines to the configured ${delayMinutes}-minute delay.`
//     );
//   }
//   if (skippedOlderQueueItems) {
//     console.log(
//       "Skipped queued invoices with no saved SAP posting date."
//     );
//   }
//   if (migratedQueuePostingDates) {
//     console.log(
//       "Recovered missing queued SAP posting dates from validated invoice payloads."
//     );
//   }
//   if (clearedStaleFailureRecords) {
//     console.log(
//       "Cleared failed records for invoices already accepted by INEBURA."
//     );
//   }
//   if (migratedDuplicateFailures) {
//     console.log(
//       "Moved INEBURA duplicate rejections from Failed to Already Exists."
//     );
//   }
//   if (recoveredProcessingItems) {
//     console.warn(
//       "Requeued invoices left in PROCESSING when the backend stopped; INEBURA duplicate checks will prevent a second invoice from being created."
//     );
//   }
//   if (resetEarlyPreparations) {
//     console.log(
//       `Reset invoice checks completed before the ${preparationDelayMinutes}-minute check window.`
//     );
//   }
//   if (resetPostalCodeCityPreparations) {
//     console.log(
//       "Reset queued invoice payloads that used the postal code in the City field; they will be prepared again with the SAP city name."
//     );
//   }
//   if (skippedPreviousDayQueueItems) {
//     console.log(
//       `Skipped ${skippedPreviousDayQueueItems} unresolved invoice(s) with a prior-day SAP Posting Date; carry-forward is disabled.`
//     );
//   }
// }

// /* =========================================================
//    LOGGING
// ========================================================= */

// function log(...args) {
//   console.log(
//     new Date().toISOString(),
//     ...args
//   );
// }

// /* =========================================================
//    ENVIRONMENT HELPERS
// ========================================================= */

// function required(name) {
//   if (!process.env[name]) {
//     throw new Error(
//       `Missing environment variable: ${name}`
//     );
//   }

//   return process.env[name];
// }

// /* =========================================================
//    GENERAL HELPERS
// ========================================================= */

// function isMissingInvoiceItem(item) {
//   return (
//     item?.isMissingInvoice === true ||
//     item?.source === "MISSING_INVOICE_AUTO"
//   );
// }

// function getItemPreparationDelayMinutes(item) {
//   return isMissingInvoiceItem(item)
//     ? MISSING_PREPARATION_DELAY_MINUTES
//     : preparationDelayMinutes;
// }

// function getItemAdditionalWaitMinutes(item) {
//   return isMissingInvoiceItem(item)
//     ? MISSING_ADDITIONAL_WAIT_MINUTES
//     : Math.max(
//         0,
//         delayMinutes - preparationDelayMinutes
//       );
// }

// function getItemProcessAfterPreparation(item, preparedAt = new Date()) {
//   const additionalMinutes =
//     getItemAdditionalWaitMinutes(item);

//   return new Date(
//     preparedAt.getTime() +
//     additionalMinutes * 60 * 1000
//   ).toISOString();
// }


// function normalize(value) {
//   if (
//     value === null ||
//     value === undefined
//   ) {
//     return "";
//   }

//   return String(value).trim();
// }



// function parseDate(value) {
//   if (!value) {
//     return null;
//   }

//   const dateOnlyMatch = String(value).match(
//     /^(\d{2})[-/](\d{2})[-/](\d{4})$/
//   );

//   if (dateOnlyMatch) {
//     const day = Number(dateOnlyMatch[1]);
//     const month = Number(dateOnlyMatch[2]);
//     const year = Number(dateOnlyMatch[3]);
//     const date = new Date(Date.UTC(year, month - 1, day));

//     if (
//       date.getUTCFullYear() !== year ||
//       date.getUTCMonth() !== month - 1 ||
//       date.getUTCDate() !== day
//     ) {
//       return null;
//     }

//     return date;
//   }

//   // SAP OData V2 date format:
//   // /Date(1791244800000)/
//   const sapDateMatch = String(value).match(
//     /^\/Date\((\d+)(?:[+-]\d+)?\)\/$/
//   );

//   if (sapDateMatch) {
//     const date = new Date(Number(sapDateMatch[1]));

//     if (!Number.isNaN(date.getTime())) {
//       return date;
//     }

//     return null;
//   }
//   // Normal JavaScript/ISO date
//   const date = new Date(value);
//   if (Number.isNaN(date.getTime())) {
//     return null;
//   }
//   return date;
// }

// function formatDDMMYYYY(value) {
//   const date = parseDate(value);

//   if (!date) {
//     return "";
//   }

//   return (
//     `${String(date.getDate()).padStart(2, "0")}-` +
//     `${String(date.getMonth() + 1).padStart(2, "0")}-` +
//     `${date.getFullYear()}`
//   );
// }

// function formatInvoiceDueDate(value) {
//   const slashDateMatch = normalize(value).match(
//     /^(\d{2})\/(\d{2})\/(\d{4})$/
//   );

//   if (slashDateMatch) {
//     const [, day, month, year] = slashDateMatch;
//     const date = new Date(
//       Number(year),
//       Number(month) - 1,
//       Number(day)
//     );

//     if (
//       date.getFullYear() === Number(year) &&
//       date.getMonth() === Number(month) - 1 &&
//       date.getDate() === Number(day)
//     ) {
//       return `${day}-${month}-${year}`;
//     }

//     return "";
//   }

//   return formatDDMMYYYY(value);
// }

// function formatMonthYear(value) {
//   const date = parseDate(value);

//   if (!date) {
//     return "";
//   }

//   return date.toLocaleString(
//     "en-US",
//     {
//       month: "long",
//       year: "numeric",
//     }
//   );
// }

// function getTodaySAPKeyDate() {
//   return toIndiaDateKey(new Date());
// }

// // function isTodayInvoice(row) {
// //   return isTodayRecord(
// //     row.PostingDate || row["Posting Date"]
// //   );
// // }


// function getInvoiceEligibilityDate(row) {
//   const documentType = getAccountingDocumentType(row);

//   if (documentType === "DZ" || documentType === "DG") {
//     return row.AccountingDocumentCreationDate || "";
//   }

//   return row.PostingDate || row["Posting Date"] || "";
// }

// function isTodayInvoice(row) {
//   return isTodayRecord(getInvoiceEligibilityDate(row));
// }

// // KEEP this existing function
// function getItemPostingDate(item) {
//   if (item.preparedPostingDate || item.sapPostingDate) {
//     return item.preparedPostingDate || item.sapPostingDate;
//   }

//   const payload = Array.isArray(item.preparedPayload)
//     ? item.preparedPayload[0]
//     : item.preparedPayload;

//   return payload?.["Posting Date"] || "";
// }

// function getItemEligibilityDate(item) {
//   const documentType = getItemAccountingDocumentType(item);

//   if (documentType === "DZ" || documentType === "DG") {
//     return item.preparedCreationDate || item.sapCreationDate || "";
//   }

//   return (
//     item.preparedPostingDate ||
//     item.sapPostingDate ||
//     getItemPostingDate(item)
//   );
// }

// function skipPreviousDayQueueItem(
//   item,
//   eligibilityDate = getItemEligibilityDate(item)
// ) {
//   if (!eligibilityDate || isTodayRecord(eligibilityDate)) {
//     return false;
//   }

//   const documentType = getItemAccountingDocumentType(item);
//   const dateLabel =
//     documentType === "DZ" || documentType === "DG"
//       ? "Creation Date"
//       : "Posting Date";

//   const skippedAt = new Date().toISOString();

//   item.status = "SKIPPED";
//   item.error =
//     `Not processed: SAP ${dateLabel} ${formatDDMMYYYY(eligibilityDate) || eligibilityDate} ` +
//     `is not today (${getTodaySAPKeyDate()}); carry-forward is disabled.`;

//   item.skippedAt = skippedAt;
//   item.updatedAt = skippedAt;

//   return true;
// }




// function isTodayRecord(dateValue) {
//   if (!dateValue) return false;
//   const date = parseDate(dateValue);
//   if (!date || Number.isNaN(date.getTime())) return false;
//   return toIndiaDateKey(date) === getTodaySAPKeyDate();
// }

// function getIndiaDateKey(dateValue) {
//   const date = parseDate(dateValue);
//   if (!date || Number.isNaN(date.getTime())) return "";
//   return toIndiaDateKey(date);
// }

// function getInvoiceCreationDate(item) {
//   return (
//     item.sapCreationDate ||
//     item.preparedCreationDate ||
//     ""
//   );
// }

// function getFailedInvoiceDateRange(now = new Date()) {
//   const endDate = getIndiaDateKey(now);
//   const end = new Date(`${endDate}T00:00:00.000Z`);
//   end.setUTCDate(1);
//   end.setUTCMonth(end.getUTCMonth() - 1);
//   return {
//     startDate: end.toISOString().slice(0, 10),
//     endDate,
//   };
// }

// function getFailedInvoiceHistoryDate(item) {
//   const createdDate =
//     item.sapCreatedDate ||
//     getInvoiceCreationDate(item) ||
//     item.failedAt;
//   return getIndiaDateKey(createdDate);
// }

// function isWithinFailedInvoiceRetryRange(item, range = getFailedInvoiceDateRange()) {
//   const relevantDates = [
//     getFailedInvoiceHistoryDate(item),
//     getIndiaDateKey(item.failedAt),
//     getIndiaDateKey(item.lastRetryDate),
//   ].filter(Boolean);

//   return relevantDates.some(
//     (date) => date >= range.startDate && date <= range.endDate
//   );
// }

// function buildDailyInvoiceReport(dateKey) {
//   const records = new Map();
//   const allItems = [
//     ...state.queue,
//     ...Object.values(state.failed),
//     ...Object.values(state.sent),
//   ];

//   for (const item of allItems) {
//    const postingDate = getItemPostingDate(item);

// if (getIndiaDateKey(postingDate) !== dateKey) {
//   continue;
// }

//     const key =
//       item.key ||
//       `${item.companyCode || ""}|${item.accountingDoc || ""}|${item.invoiceNo || ""}`;
//     if (!key) {
//       continue;
//     }

//     const previous = records.get(key) || {};
//     records.set(key, {
//       ...previous,
//       key,
//       invoiceNo:
//         item.preparedInvoiceNo || item.invoiceNo || previous.invoiceNo || "",
//       accountingDoc:
//         item.preparedAccountingDoc || item.accountingDoc || previous.accountingDoc || "",
//       accountingDocumentType:
//         item.preparedAccountingDocumentType ||
//         item.accountingDocumentType ||
//         getItemAccountingDocumentType(item) ||
//         previous.accountingDocumentType ||
//         "",
//       signedPdfSent:
//         item.signedPdfSent ??
//         previous.signedPdfSent ??
//         null,
//       pdfSource:
//         item.pdfSource ||
//         previous.pdfSource ||
//         "",
//       creationDate: getInvoiceCreationDate(item),
//       status:
//         previous.status === "SENT"
//           ? "SENT"
//           : item.status || previous.status || "DISCOVERED",
//       error: item.error || item.preparationError || previous.error || "",
//       failedAt: item.failedAt || previous.failedAt || "",
//       sentAt: item.sentAt || previous.sentAt || "",
//     });
//   }

//   for (const [key, item] of Object.entries(state.failed)) {
//     if (getIndiaDateKey(getInvoiceCreationDate(item)) !== dateKey) {
//       continue;
//     }

//     const previous = records.get(key) || {};
//     if (previous.status === "SENT") {
//       continue;
//     }

//     records.set(key, {
//       ...previous,
//       key,
//       invoiceNo: item.preparedInvoiceNo || item.invoiceNo || previous.invoiceNo || "",
//       accountingDoc: item.preparedAccountingDoc || item.accountingDoc || previous.accountingDoc || "",
//       accountingDocumentType:
//         item.preparedAccountingDocumentType ||
//         item.accountingDocumentType ||
//         getItemAccountingDocumentType(item) ||
//         previous.accountingDocumentType ||
//         "",
//       creationDate: getInvoiceCreationDate(item),
//       status: "FAILED",
//       error: item.error || item.preparationError || "Invoice failed without an error message.",
//       failedAt: item.failedAt || "",
//     });
//   }

//   for (const [key, item] of Object.entries(state.sent)) {
//     if (getIndiaDateKey(getInvoiceCreationDate(item)) !== dateKey) {
//       continue;
//     }

//     const previous = records.get(key) || {};
//     records.set(key, {
//       ...previous,
//       key,
//       invoiceNo: item.invoiceNo || previous.invoiceNo || "",
//       invoiceNumber: item.invoiceNo || previous.invoiceNumber || "",
//       accountingDoc: item.accountingDoc || previous.accountingDoc || "",
//       accountingDocument:
//         item.accountingDoc || previous.accountingDocument || "",
//       accountingDocumentType:
//         item.accountingDocumentType ||
//         previous.accountingDocumentType ||
//         "",
//       signedPdfSent:
//         item.signedPdfSent ??
//         previous.signedPdfSent ??
//         null,
//       pdfSource:
//         item.pdfSource ||
//         previous.pdfSource ||
//         "",
//       creationDate: getInvoiceCreationDate(item),
//       status: "SENT",
//       error: "",
//       sentAt: item.sentAt || previous.sentAt || "",
//     });
//   }

//   const invoices = [...records.values()].sort((a, b) =>
//     String(a.invoiceNo).localeCompare(String(b.invoiceNo))
//   );

//   return {
//     date: dateKey,
//     source: "Integration-tracked SAP invoices",
//     created: invoices.length,
//     sent: invoices.filter((item) => item.status === "SENT").length,
//     failed: invoices.filter((item) => item.status === "FAILED").length,
//     queued: invoices.filter((item) => item.status === "QUEUED").length,
//     other: invoices.filter(
//       (item) =>
//         !["SENT", "FAILED", "QUEUED", "PROCESSING", "READY"].includes(item.status)
//     ).length,
//     invoices,
//   };
// }

// /* =========================================================
//    PROFIT CENTER CONFIGURATION
// ========================================================= */

// function parseAllowedProfitCenters() {
    
//   return (
//     process.env.ALLOWED_PROFIT_CENTERS || ""
//   )
//     .split(",")
//     .map((value) => value.trim())
//     .filter(Boolean);
// }

// function isAllowedProfitCenter(
//   profitCenter
// ) {
//   const allowed =
//     parseAllowedProfitCenters();

//   /*
//     If no profit centers are configured,
//     allow everything.
//   */

//   if (!allowed.length) {
//     return true;
//   }

//   return allowed.includes(
//     profitCenter
//   );
// }

// /* =========================================================
//    SAP AXIOS CLIENT
// ========================================================= */

// function getSAPClient(documentType = "RV") {
//   const useDZCredentials = ["DZ", "DG"].includes(
//     String(documentType).toUpperCase()
//   );

//   const baseURL = required("SAP_BASE_URL").replace(/\/+$/, "");

//   const username = required(
//     useDZCredentials ? "SAP_DZ_USERNAME" : "SAP_USERNAME"
//   );

//   const password = required(
//     useDZCredentials ? "SAP_DZ_PASSWORD" : "SAP_PASSWORD"
//   );

//   return axios.create({
//     baseURL,
//     timeout: Number(process.env.SAP_TIMEOUT_MS || 60000),
//     auth: { username, password },
//     headers: { Accept: "application/json" },
//   });
// }


// /* =========================================================
//    ODATA RESULT HANDLER
// ========================================================= */

// function getResultRows(payload) {
//   /*
//     OData V2
//   */

//   if (
//     payload?.d?.results
//   ) {
//     return payload.d.results;
//   }

//   /*
//     OData V4
//   */

//   if (
//     Array.isArray(payload?.value)
//   ) {
//     return payload.value;
//   }

//   /*
//     Direct array
//   */

//   if (Array.isArray(payload)) {
//     return payload;
//   }

//   return [];
// }

// /* =========================================================
//    SAP FIELD HELPERS
// ========================================================= */

// function getAccountingDoc(row) {
//   return normalize(
//     row.AccountingDocument ||
//       row.AccountingDocumentNumber ||
//       row.AccountingDocNumber ||
//       row.AccountingDocumentNo ||
//       row.JournalEntry ||
//       row.JournalEntryNumber
//   );
// }

// function getCompanyCode(row) {
//   return normalize(
//     row.CompanyCode ||
//       row.Company_Code ||
//       row.Companycode
//   );
// }

// function filterIntegrationCompanyCode(rows) {
//   return rows.filter((row) => getCompanyCode(row) === "1000");
// }

// function getProfitCenter(row) {
//   return normalize(
//     row.SPROFIT_CENTRE ||
//       row.ProfitCenter ||
//       row.Profit_Center ||
//       row.Profitcentre ||
//       row.ProfitCentre
//   );
// }


// // function getSAPCity(row) {
// //   return normalize(row.CityName);
// // }

// function getSAPCity(row) {
//   const preferredCity = normalize(row.YY1_City_PTD);

//   if (preferredCity && preferredCity.toUpperCase() !== "MULTIPLE") {
//     return preferredCity;
//   }

//   return normalize(row.CityName);
// }


// function getClientFromProfitCenter(profitCenter) {
//   const clientByProfitCenter = {
//     IFMSSAAAAA: "IFM",
//     IFMCHAAAAA: "IFM",
//     IFMPCAAAAA: "IFM",
//     IFMHSAAAAA: "IFM",
//     IFSCSAAAAA: "Food",
//     IFMCCAAAAA: "IFM",
//     IFSCSAAAFH: "Archer",
//     IFSICAAAAA: "Food",
//     IFMSSAAAFM: "Archer",
//     IFMHEAAAAA: "IFM",
//     IAMMETAAAA: "Hofincons",
//     IAMGOVAAAA: "Hofincons",
//     IAMINDAAAA: "Hofincons",
//     IAMSMIAAAA: "Hofincons",
//     IAMWDIAAAA: "Hofincons",
//     IAMCPWAAAA: "Hofincons",
//     IAMPWRAAAA: "Hofincons",
//     IAMPANAAAA: "Hofincons",
//     IAMOAGAAAA: "Hofincons",
//     IAMDAMAAAA: "Hofincons",
//     IAMPHAAAAA: "Hofincons",
//     IAMREPAAAA: "Hofincons",
//     IAMUTPAAAA: "Hofincons",
//   };

//   return clientByProfitCenter[
//     normalize(profitCenter).toUpperCase()
//   ] || "";
// }

// function getInvoiceNumber(row) {
//   const documentType = getAccountingDocumentType(row);

//   if (documentType === "DZ") {
//     return getAccountingDoc(row);
//   }

//   if (["RV", "DG"].includes(documentType)) {
//     return normalize(row.DocumentReferenceID);
//   }

//   // Preserve existing DR logic
//   return normalize(
//     row.InvoiceNumber ||
//     row.InvoiceNo ||
//     row.BillingDocument ||
//     row.ODN ||
//     row.DocumentReferenceID
//   );
// }


// //
// function getBillingDocumentCandidates(row) {
//   const documentType = getAccountingDocumentType(row);

//   // RV: AssignmentReference only
//   if (documentType === "RV") {
//     const ref = normalize(row.AssignmentReference);
//     return ref ? [ref] : [];
//   }

//   // DG: ReferenceDocument only
//   if (documentType === "DG") {
//     const ref = normalize(row.ReferenceDocument);
//     return ref ? [ref] : [];
//   }

//   // DR, DZ and other types: preserve OLD candidate logic
//   const candidates = [
//     row.BillingDocument,
//     row.BillingDocumentNumber,
//     row.BillingDocumentNo,
//     row.AssignmentReference,
//     getInvoiceNumber(row),
//   ];

//   return [...new Set(
//     candidates.map(normalize).filter(Boolean)
//   )];
// }


// /* =========================================================
//    UNIQUE INVOICE KEY
// ========================================================= */

// function makeInvoiceKey(row) {
//   const companyCode =
//     getCompanyCode(row);

//   const accountingDoc =
//     getAccountingDoc(row);

//   const invoiceNo =
//     getInvoiceNumber(row);

//   return (
//     `${companyCode}|` +
//     `${accountingDoc}|` +
//     `${invoiceNo}`
//   );
// }





// /* =========================================================
//    SAP AR AGING API
// ========================================================= */


// function getDetailedSAPApiError(apiName, error) {
//   const status = error.response?.status;
//   const responseData = error.response?.data;
//   const requestUrl = error.config?.url || "";

//   let responseText = "";

//   if (responseData) {
//     responseText =
//       typeof responseData === "string"
//         ? responseData
//         : JSON.stringify(responseData, null, 2);
//   }

//   return [
//     `${apiName} FAILED`,
//     status ? `HTTP Status: ${status}` : "",
//     requestUrl ? `URL: ${requestUrl}` : "",
//     responseText
//       ? `SAP Response: ${responseText}`
//       : `Error: ${error.message}`,
//   ]
//     .filter(Boolean)
//     .join(" | ");
// }

// function logSAPApiError(apiName, error) {
//   const detailedError = getDetailedSAPApiError(apiName, error);

//   console.error("❌", detailedError);

//   return detailedError;
// }




// async function fetchAgingRows() {
//   const client = getSAPClient();

//   const basePath = required(
//     "SAP_AR_AGING_PATH"
//   ).replace(/\/+$/, "");

//   const keyDate = getTodaySAPKeyDate();

//   const endpoint =
//     `${basePath}(P_KeyDate=datetime'${keyDate}T00:00:00')/Results`;

//   const top =
//     process.env.SAP_AR_AGING_TOP || "1000";

//   log(
//     "Fetching SAP AR Aging:",
//     endpoint
//   );

//  let response;

// try {
//   response = await client.get(endpoint, {
//     params: {
//       $top: top,
//       $orderby: "AccountingDocumentCreationDate desc,AccountingDocument desc",
//       $format: "json",
//     },
//   });
// } catch (error) {
//   const detailedError = logSAPApiError(
//     "RV/DR AR AGING API",
//     error
//   );

//   throw new Error(detailedError);
// }
//   return filterIntegrationCompanyCode(
//     getResultRows(response.data)
//   );
// }

// async function fetchHistoricalAgingRows(keyDate) {
//   const client = getSAPClient();
//   const basePath = required("SAP_AR_AGING_PATH").replace(/\/+$/, "");
//   const endpoint =
//     `${basePath}(P_KeyDate=datetime'${keyDate}T00:00:00')/Results`;
//   const top = process.env.SAP_AR_AGING_TOP || "1000";

//   log("Fetching SAP AR Aging for manual reconciliation:", endpoint);

//   const response = await client.get(endpoint, {
//     params: {
//       $top: top,
//       $orderby: "AccountingDocumentCreationDate desc,AccountingDocument desc",
//       $format: "json",
//     },
//   });

//   return filterIntegrationCompanyCode(getResultRows(response.data));
// }

// // DZ invoices are not included in the AR Aging response, so we need to fetch them separately

// async function fetchDZAgingRows() {
//   const client = getSAPClient("DZ");

//   const basePath = required("SAP_DZ_API_PATH").replace(/\/+$/, "");

//   const keyDate = getTodaySAPKeyDate();

// const endpoint = basePath;

//   const top = process.env.SAP_DZ_API_TOP || "5000";

//   log("Fetching SAP DZ API:", endpoint);

//   let response;

// try {
//  const nextDate = new Date(
//   new Date(`${keyDate}T00:00:00Z`).getTime() + 86400000
// ).toISOString().slice(0, 10);

// const dzFilter =
//   `AccountingDocumentType eq 'DZ' and ` +
//   `AccountingDocumentCreationDate ge datetime'${keyDate}T00:00:00' and ` +
//   `AccountingDocumentCreationDate lt datetime'${nextDate}T00:00:00'`;

// response = await client.get(endpoint, {
//   params: {
//     $top: top,
//     $filter: dzFilter,
//     $format: "json",
//   },
// });
// } catch (error) {
//   const detailedError = logSAPApiError(
//     "DZ FBL5N API",
//     error
//   );

//   throw new Error(detailedError);
// }

//  const rawDZRows = getResultRows(response.data);

//  const dzTodayRows = rawDZRows.filter((row) =>
//   isTodayRecord(row.AccountingDocumentCreationDate)
// );


// const filteredDZRows = filterIntegrationCompanyCode(rawDZRows);

// console.log("DZ records after company code filter:", filteredDZRows.length);

// console.log(
//   "DZ document type values:",
//   [...new Set(rawDZRows.map(row => JSON.stringify({
//     AccountingDocumentType: row.AccountingDocumentType,
//     JournalEntryType: row.JournalEntryType
//   })))]
// );

// console.log("==================================");

// return filteredDZRows;
// }



// async function fetchHistoricalDZAgingRows(fromDate, toDate) {
//   const client = getSAPClient("DZ");

//   const basePath = required("SAP_DZ_API_PATH").replace(/\/+$/, "");
//   const top = process.env.SAP_DZ_API_TOP || "5000";

//   // Include the complete selected date range.
//   const nextDate = new Date(
//     new Date(`${toDate}T00:00:00Z`).getTime() + 86400000
//   ).toISOString().slice(0, 10);

// const dzFilter =
//   `AccountingDocumentType eq 'DZ' and ` +
//   `AccountingDocumentCreationDate ge datetime'${fromDate}T00:00:00' and ` +
//   `AccountingDocumentCreationDate lt datetime'${nextDate}T00:00:00'`;


//   log("Fetching historical DZ invoices:", {
//     fromDate,
//     toDate,
//     endpoint: basePath,
//     filter: dzFilter,
//   });

//   try {
//     const response = await client.get(basePath, {
//       params: {
//         $top: top,
//         $filter: dzFilter,
//         $format: "json",
//       },
//     });

//     const rows = filterIntegrationCompanyCode(
//       getResultRows(response.data)
//     );

//     console.log("HISTORICAL DZ RESULT:", {
//       totalRows: rows.length,
//       fromDate,
//       toDate,
//       documentTypes: [
//         ...new Set(rows.map(getAccountingDocumentType)),
//       ],
//       accountingDocuments: rows.map(
//         row => row.AccountingDocument
//       ),
//     });

//     return rows;
//   } catch (error) {
//     logSAPApiError("Historical DZ API", error);
//     throw error;
//   }
// }


// // 

// // DG invoices: same DZ API URL and DZ credentials, with DG document filter.
// async function fetchDGAgingRows() {
//   const client = getSAPClient("DG");
//   const endpoint = required("SAP_DZ_API_PATH").replace(/\/+$/, "");
//   const keyDate = getTodaySAPKeyDate();

//   const nextDate = new Date(
//     new Date(`${keyDate}T00:00:00Z`).getTime() + 86400000
//   ).toISOString().slice(0, 10);

// const dgFilter =
//   `AccountingDocumentType eq 'DG' and ` +
//   `AccountingDocumentCreationDate ge datetime'${keyDate}T00:00:00' and ` +
//   `AccountingDocumentCreationDate lt datetime'${nextDate}T00:00:00'`;

//   log("Fetching SAP DG API using DZ endpoint:", endpoint);

//   try {
//     const response = await client.get(endpoint, {
//       params: {
//         $top: process.env.SAP_DZ_API_TOP || "5000",
//         $filter: dgFilter,
//         $format: "json",
//       },
//     });

//     const rows = filterIntegrationCompanyCode(
//       getResultRows(response.data)
//     );

//     log("DG records fetched:", rows.length);
//     return rows.filter(
//       row => getAccountingDocumentType(row) === "DG"
//     );
//   } catch (error) {
//     logSAPApiError("DG API (DZ endpoint)", error);
//     throw error;
//   }
// }

// async function fetchHistoricalDGAgingRows(fromDate, toDate) {
//   const client = getSAPClient("DG");
//   const endpoint = required("SAP_DZ_API_PATH").replace(/\/+$/, "");
//   const top = process.env.SAP_DZ_API_TOP || "5000";

//   const nextDate = new Date(
//     new Date(`${toDate}T00:00:00Z`).getTime() + 86400000
//   ).toISOString().slice(0, 10);

//   const dgFilter =
//   `AccountingDocumentType eq 'DG' and ` +
//   `AccountingDocumentCreationDate ge datetime'${fromDate}T00:00:00' and ` +
//   `AccountingDocumentCreationDate lt datetime'${nextDate}T00:00:00'`;

//   log("Fetching historical DG invoices:", {
//     fromDate,
//     toDate,
//     endpoint,
//     filter: dgFilter,
//   });

//   try {
//     const response = await client.get(endpoint, {
//       params: {
//         $top: top,
//         $filter: dgFilter,
//         $format: "json",
//       },
//     });

//     return filterIntegrationCompanyCode(
//       getResultRows(response.data)
//     ).filter(
//       row => getAccountingDocumentType(row) === "DG"
//     );
//   } catch (error) {
//     logSAPApiError("Historical DG API (DZ endpoint)", error);
//     throw error;
//   }
// }



// //

// // Fetch RV + DR from existing AR Aging API
// // Fetch DZ from the new FBL5N API

// async function fetchAllSAPRows() {
//   const [rvDrRows, dzRows, dgRows] = await Promise.all([
//     fetchAgingRows(),
//     fetchDZAgingRows(),
//     fetchDGAgingRows(),
//   ]);

//   const filteredRVDR = rvDrRows.filter(row => {
//     const type = getAccountingDocumentType(row);
//     return type === "RV" || type === "DR";
//   });

//   const filteredDZ = dzRows.filter(
//     row => getAccountingDocumentType(row) === "DZ"
//   );

//   const filteredDG = dgRows.filter(
//     row => getAccountingDocumentType(row) === "DG"
//   );

//   return [
//     ...filteredRVDR,
//     ...filteredDZ,
//     ...filteredDG,
//   ];
// }

// let sapRowsCache = { at: 0, promise: null };
// function getCachedSAPRows(maxAgeMs = 60000) {
//   const now = Date.now();
//   if (sapRowsCache.promise && now - sapRowsCache.at < maxAgeMs) return sapRowsCache.promise;
//   const promise = fetchAllSAPRows().catch((error) => {
//     if (sapRowsCache.promise === promise) sapRowsCache.promise = null;
//     throw error;
//   });
//   sapRowsCache = { at: now, promise };
//   return promise;
// }



// // 


// function validateFourReferenceMatch(sapRow, queueItem) {
//   const documentType = getAccountingDocumentType(sapRow);

//   const references = [
//     {
//       name: "DocumentReferenceID",
//       sap: normalize(sapRow?.DocumentReferenceID),
//       queue: normalize(queueItem?.documentReferenceID),
//     },
//     {
//       name: "AccountingDocument",
//       sap: getAccountingDoc(sapRow),
//       queue: normalize(queueItem?.accountingDoc),
//     },
//     {
//       name: "AccountingDocumentType",
//       sap: documentType,
//       queue: normalize(queueItem?.accountingDocumentType).toUpperCase(),
//     },
//   ];

//   if (documentType === "RV") {
//     references.push({
//       name: "AssignmentReference",
//       sap: normalize(sapRow?.AssignmentReference),
//       queue: normalize(queueItem?.assignmentReference),
//     });
//   } else if (documentType === "DG") {
//     references.push({
//       name: "ReferenceDocument",
//       sap: normalize(sapRow?.ReferenceDocument),
//       queue: normalize(queueItem?.referenceDocument),
//     });
//   } else {
//     throw new Error(
//       `Unsupported document type for four-reference validation: ${documentType}`
//     );
//   }

//   const missing = references.filter(
//     ref => !ref.sap || !ref.queue
//   );

//   if (missing.length > 0) {
//     throw new Error(
//       `Four-reference validation failed: Missing ${missing.map(ref => ref.name).join(", ")}.`
//     );
//   }

//   const mismatches = references.filter(
//     ref => ref.sap !== ref.queue
//   );

//   if (mismatches.length > 0) {
//     throw new Error(
//       `Four-reference validation failed: ${mismatches.map(ref =>
//         `${ref.name} (SAP=${ref.sap}, Queue=${ref.queue})`
//       ).join("; ")}`
//     );
//   }

//   log("FOUR-REFERENCE VALIDATION SUCCESS:", {
//     DocumentReferenceID: references[0].sap,
//     AccountingDocument: references[1].sap,
//     AccountingDocumentType: references[2].sap,
//     TypeSpecificReference: references[3].sap,
//   });

//   return true;
// }

// /* =========================================================
//    FIND LATEST SAP RECORD
// ========================================================= */


// async function fetchLatestInvoiceFromSAP(
//   queueItem,
//   agingRowsPromise
// ) {
//   const rows = await (
//     agingRowsPromise || fetchAllSAPRows()
//   );

//   const queueDocumentType = normalize(
//     queueItem.accountingDocumentType
//   ).toUpperCase();

//   let eligibleRows = rows;

//   // RV and DG must be searched only in their own API results.
//   // fetchAllSAPRows() already keeps RV and DG records separate
//   // before combining the results.
//   if (["RV", "DG"].includes(queueDocumentType)) {
//     eligibleRows = rows.filter(
//       row =>
//         getAccountingDocumentType(row) === queueDocumentType
//     );
//   }

//   let match;

//   if (["RV", "DG"].includes(queueDocumentType)) {
//     const wantedDoc = normalize(queueItem.accountingDoc);
//     match = eligibleRows.find(row => {
//       if (getAccountingDoc(row) !== wantedDoc) return false;
//       try { validateFourReferenceMatch(row, queueItem); return true; } catch { return false; }
//     });
//   } else {
//     match = eligibleRows.find(row => {
//       return (
//         makeInvoiceKey(row) === queueItem.key ||
//         (
//           getCompanyCode(row) === queueItem.companyCode &&
//           getAccountingDoc(row) === queueItem.accountingDoc
//         )
//       );
//     });
//   }

//   if (!match) {
//     throw new Error(
//       `Invoice ${queueItem.key} was not found with all required references in the latest SAP response.`
//     );
//   }

//   // Validate again to make sure the selected record is exact.
//   if (["RV", "DG"].includes(queueDocumentType)) {
//     validateFourReferenceMatch(match, queueItem);
//   }

//   return match;
// }


// /* =========================================================
//    SAP SIGNED GOS ATTACHMENT
// ========================================================= */



// async function fetchBillingPdf(
//   billingDocument,
//   documentType = "RV"
// ) {
//   const client = getSAPClient(documentType);

//   const quoteODataValue = (value) =>
//     `'${String(value).replace(/'/g, "''")}'`;

//   // STEP 1: Retrieve attachment metadata dynamically
//   const metadataPath =
//     "/sap/opu/odata/sap/API_CV_ATTACHMENT_SRV/GetAllOriginals";

//   const metadataUrl =
//     `${metadataPath}?BusinessObjectTypeName=${quoteODataValue("VBRK")}` +
//     `&LinkedSAPObjectKey=${quoteODataValue(billingDocument)}` +
//     `&$format=json`;

//   log("========== GOS METADATA LOOKUP ==========");
//   log("Document Type:", documentType);
//   log("Billing Document:", billingDocument);
//   log("Metadata URL:", metadataUrl);

//   const metadataResponse = await client.get(metadataUrl, {
//     headers: {
//       Accept: "application/json"
//     }
//   });

//   const attachments =
//     metadataResponse.data?.d?.results || [];

//   log("Attachments Found:", attachments.length);

//   // STEP 2: Select only PDF attachment linked to this billing document
//   const pdfAttachments = attachments.filter((item) =>
//     item.LinkedSAPObjectKey === billingDocument &&

//     item.BusinessObjectTypeName === "VBRK" &&
//     item.MimeType?.toLowerCase() === "application/pdf" &&
//     item.DocumentInfoRecordDocType === "GOS"
//   );

//   if (pdfAttachments.length === 0) {
//     throw new Error(
//       `No PDF GOS attachment found for billing document ${billingDocument}`
//     );
//   }

 

//   const attachment = pdfAttachments[0];

//   log("Selected Attachment:", attachment.FileName);
//   log("Document Number:", attachment.DocumentInfoRecordDocNumber);
//   log("Logical Document:", attachment.LogicalDocument);
//   log("Archive Document ID:", attachment.ArchiveDocumentID);

//   // STEP 3: Build the actual attachment content URL
//   const pdfPath =
//     "/sap/opu/odata/sap/API_CV_ATTACHMENT_SRV/AttachmentContentSet";

//   const attachmentKey = [
//     `DocumentInfoRecordDocType=${quoteODataValue(attachment.DocumentInfoRecordDocType)}`,
//     `DocumentInfoRecordDocNumber=${quoteODataValue(attachment.DocumentInfoRecordDocNumber)}`,
//     `DocumentInfoRecordDocVersion=${quoteODataValue(attachment.DocumentInfoRecordDocVersion || "")}`,
//     `DocumentInfoRecordDocPart=${quoteODataValue(attachment.DocumentInfoRecordDocPart || "")}`,
//     `LogicalDocument=${quoteODataValue(attachment.LogicalDocument)}`,
//     `ArchiveDocumentID=${quoteODataValue(attachment.ArchiveDocumentID)}`,
//     `LinkedSAPObjectKey=${quoteODataValue(attachment.LinkedSAPObjectKey)}`,
//     `BusinessObjectTypeName=${quoteODataValue(attachment.BusinessObjectTypeName)}`
//   ].join(",");

//   const attachmentUrl =
//     `${pdfPath}(${attachmentKey})/$value`;

//   // STEP 4: Download correct PDF
//   const response = await client.get(attachmentUrl, {
//     responseType: "arraybuffer",
//     headers: {
//       Accept: "application/pdf"
//     }
//   });

//   const buffer = Buffer.isBuffer(response.data)
//     ? response.data
//     : Buffer.from(response.data);

//   if (!buffer.length) {
//     throw new Error(
//       `Empty PDF received for ${billingDocument}`
//     );
//   }

//   if (buffer.subarray(0, 4).toString("ascii") !== "%PDF") {
//     throw new Error(
//       `Invalid PDF received for ${billingDocument}`
//     );
//   }

//   log("Downloaded PDF:", attachment.FileName);
//   log("Downloaded PDF Size:", buffer.length);
//   log("PDF Header:", buffer.subarray(0, 4).toString("ascii"));
//   log("========== GOS PDF FETCH SUCCESS ==========");

//   return buffer;
// }


// // DG logic 

// async function verifyPdfIdentity(
//   pdfBuffer,
//   expectedInvoiceNo,
//   billingDocument
// ) {
//   if (!Buffer.isBuffer(pdfBuffer) || !pdfBuffer.length) {
//     throw new Error("PDF is empty. Identity verification blocked.");
//   }

//   if (pdfBuffer.subarray(0, 4).toString("ascii") !== "%PDF") {
//     throw new Error("Invalid PDF header.");
//   }

//   const pdfjsLib = await import("pdfjs-dist/legacy/build/pdf.mjs");

//   const pdf = await pdfjsLib.getDocument({
//     data: new Uint8Array(pdfBuffer),
//   }).promise;

//   let extractedText = "";

//   for (let pageNo = 1; pageNo <= pdf.numPages; pageNo++) {
//     const page = await pdf.getPage(pageNo);
//     const content = await page.getTextContent();

//     extractedText += content.items
//       .map(item => item.str || "")
//       .join(" ");
//   }

//   const normalizedPdfText = extractedText
//     .replace(/\s+/g, "")
//     .toUpperCase();
//     log("========== PDF IDENTITY DEBUG ==========");
// log("Expected Invoice:", expectedInvoiceNo);
// log("Billing Document:", billingDocument);
// log("PDF Page Count:", pdf.numPages);
// log("Extracted PDF Text Length:", extractedText.length);
// log("Invoice Found:", normalizedPdfText.includes(
//   String(expectedInvoiceNo || "")
//     .replace(/\s+/g, "")
//     .toUpperCase()
// ));
// log("========================================");

//   const normalizedInvoiceNo = String(expectedInvoiceNo || "")
//     .replace(/\s+/g, "")
//     .toUpperCase();

//   if (!normalizedInvoiceNo) {
//     throw new Error("Expected invoice number is missing.");
//   }

//   if (!normalizedPdfText.includes(normalizedInvoiceNo)) {
//     throw new Error(
//       `PDF IDENTITY MISMATCH: Expected invoice ${expectedInvoiceNo}, billing document ${billingDocument}.`
//     );
//   }

//   log("PDF IDENTITY VERIFIED:", {
//     invoiceNo: expectedInvoiceNo,
//     billingDocument,
//   });

//   return true;
// }



// // DG CREDIT NOTE PDF — SAP GetPDF API
// async function fetchDGBillingPdf(billingDocument) {
//   if (!billingDocument) {
//     throw new Error("DG billing document reference is missing.");
//   }

//   const client = getSAPClient("DZ");

//   const endpoint =
//     "/sap/opu/odata/sap/API_BILLING_DOCUMENT_SRV/GetPDF";

//   let response;

//   try {
//     response = await client.get(endpoint, {
//       params: {
//         BillingDocument: billingDocument,
//       },
//       headers: {
//         Accept: "application/xml, application/json",
//       },
//     });
//   } catch (error) {
//     throw new Error(
//       `DG GetPDF API failed: ${
//         error.response?.status || ""
//       } ${error.message}`
//     );
//   }

//   // SAP response can be XML or JSON.
//   let base64 = "";

//   if (typeof response.data === "string") {
//     const match = response.data.match(
//       /<[^>]*BillingDocumentBinary[^>]*>([\s\S]*?)<\/[^>]*BillingDocumentBinary>/
//     );

//     base64 = match?.[1]?.trim() || "";
//   } else {
//     base64 =
//       response.data?.d?.BillingDocumentBinary ||
//       response.data?.BillingDocumentBinary ||
//       response.data?.d?.GetPDF?.BillingDocumentBinary ||
//       "";
//   }

//   if (!base64) {
//     throw new Error(
//       `SAP GetPDF returned no BillingDocumentBinary for ${billingDocument}.`
//     );
//   }

//   // Remove whitespace from Base64 response.
//   base64 = base64.replace(/\s/g, "");

//   const pdfBuffer = Buffer.from(base64, "base64");

//   if (
//     !pdfBuffer.length ||
//     pdfBuffer.subarray(0, 4).toString("ascii") !== "%PDF"
//   ) {
//     throw new Error(
//       `SAP GetPDF returned an invalid PDF for ${billingDocument}.`
//     );
//   }

//   log(
//     `DG PDF successfully fetched from SAP GetPDF: ${billingDocument}`
//   );

//   return pdfBuffer;
// }





// function isBillingPdfNotFound(error) {
//   return /HTTP 404/i
//     .test(error.message);
// }

// async function findBillingDocumentByAccountingDocument(
//   accountingDocument
// ) {
//   const accountingDocumentNumber = normalize(accountingDocument);
//   if (!accountingDocumentNumber) {
//     return "";
//   }

//   const client = getSAPClient();
//   const lookupPath =
//     process.env.SAP_BILLING_DOCUMENT_PATH ||
//     "/sap/opu/odata/sap/API_BILLING_DOCUMENT_SRV/A_BillingDocument";
//   const escapedAccountingDocument =
//     accountingDocumentNumber.replace(/'/g, "''");
//   const response = await client.get(lookupPath, {
//     params: {
//       $filter: `AccountingDocument eq '${escapedAccountingDocument}'`,
//       $select: "BillingDocument,AccountingDocument",
//       $top: 2,
//       $format: "json",
//     },
//   });
//   const documents = getResultRows(response.data).filter(
//     (document) =>
//       normalize(document.AccountingDocument) === accountingDocumentNumber &&
//       normalize(document.BillingDocument)
//   );

//   if (documents.length > 1) {
//     throw new Error(
//       `SAP returned multiple billing documents for accounting document ${accountingDocumentNumber}; cannot safely select a PDF.`
//     );
//   }

//   return normalize(documents[0]?.BillingDocument);
// }




// async function fetchBillingPdfFromCandidates(
//   candidates,
//   accountingDocument,
//   documentType = "RV",
//   expectedInvoiceNo
// ) {
//   const uniqueCandidates = [...new Set(
//     candidates.map(normalize).filter(Boolean)
//   )];

//   let lastNotFoundError = null;

//   for (const billingDocument of uniqueCandidates) {
//     try {
//       // return {
//       //   billingDocument,
//       //   pdfBuffer: await fetchBillingPdf(
//       //     billingDocument,
//       //     documentType
//       //   ),
//       // };

//       const pdfBuffer = await fetchBillingPdf(
//   billingDocument,
//   documentType
// );

// log("========== GOS PDF FETCH CHECK ==========");
// log("Document Type:", documentType);
// log("Accounting Document:", accountingDocument);
// log("Billing Candidate:", billingDocument);
// log("Downloaded PDF Size:", pdfBuffer.length);
// log("PDF Header:", pdfBuffer.subarray(0, 4).toString("ascii"));
// log("Expected Invoice:", expectedInvoiceNo);

// await verifyPdfIdentity(
//   pdfBuffer,
//   expectedInvoiceNo,
//   billingDocument
// );

// log("GOS PDF IDENTITY PASSED:", billingDocument);
// log("========================================");
// return {
//   billingDocument,
//   pdfBuffer,
// };
//         } catch (error) {
//       const isPdfIdentityMismatch =
//         error.message?.includes("PDF IDENTITY MISMATCH");

//       const isPdfNotFound =
//         isBillingPdfNotFound(error);

//       // Stop for unexpected technical errors.
//       if (!isPdfNotFound && !isPdfIdentityMismatch) {
//         throw error;
//       }

//       lastNotFoundError = error;

//       if (isPdfIdentityMismatch) {
//         log(
//           `PDF candidate rejected: ${billingDocument}. Invoice identity mismatch. Trying next candidate.`
//         );
//       } else {
//         log(
//           `SAP signed GOS attachment not found for candidate "${billingDocument}"; trying next candidate.`
//         );
//       }
//     }
//   }

//   // DG uses its own reference candidates.
//   // Do not use the existing RV accounting-document fallback for DG.
//   if (["DR", "DZ"].includes(documentType)) {
//     const accountingBillingDocument =
//       await findBillingDocumentByAccountingDocument(accountingDocument);

//     if (
//       accountingBillingDocument &&
//       !uniqueCandidates.includes(accountingBillingDocument)
//     ) {
//       try {
//         // return {
//         //   billingDocument: accountingBillingDocument,
//         //   pdfBuffer: await fetchBillingPdf(
//         //     accountingBillingDocument,
//         //     documentType
//         //   ),
//         // };

//         const pdfBuffer = await fetchBillingPdf(
//   accountingBillingDocument,
//   documentType
// );

// await verifyPdfIdentity(
//   pdfBuffer,
//   expectedInvoiceNo,
//   accountingBillingDocument
// );

// return {
//   billingDocument: accountingBillingDocument,
//   pdfBuffer,
// };
//            } catch (error) {
//         const isPdfIdentityMismatch =
//           error.message?.includes("PDF IDENTITY MISMATCH");

//         const isPdfNotFound =
//           isBillingPdfNotFound(error);

//         if (!isPdfNotFound && !isPdfIdentityMismatch) {
//           throw error;
//         }

//         lastNotFoundError = error;

//         log(
//           `RV fallback PDF rejected: ${accountingBillingDocument}. ${error.message}`
//         );
//       }
//     }
//   }

//   if (lastNotFoundError) {
//     throw new Error(
//       `No SAP signed GOS attachment found for billing references (${uniqueCandidates.join(", ") || "none"}) or the billing document linked to accounting document ${normalize(accountingDocument) || "unknown"}. Last SAP response: ${lastNotFoundError.message}`
//     );
//   }

//   return {
//     billingDocument: "",
//     pdfBuffer: null,
//   };
// }



// /* =========================================================
//    GENERIC FIELD PICKER
// ========================================================= */

// function pick(
//   row,
//   aliases
// ) {
//   for (
//     const name of aliases
//   ) {
//     if (
//       row[name] !== undefined &&
//       row[name] !== null &&
//       String(row[name]).trim() !== ""
//     ) {
//       return row[name];
//     }
//   }

//   return "";
// }

// function getSAPAmount(...values) {
//   for (const value of values) {
//     if (
//       value === undefined ||
//       value === null ||
//       String(value).trim() === ""
//     ) {
//       continue;
//     }

//     const amount = Number(value);
//     if (Number.isFinite(amount) && amount !== 0) {
//       return amount;
//     }
//   }

//   return 0;
// }

// /* =========================================================
//    BUILD INEBURA PAYLOAD
// ========================================================= */



// function buildIneburaPayload(row) {
//   const documentType = getAccountingDocumentType(row);
// //   


//     // DZ: Map SAP Special G/L Code to INEBURA collection type
//   const dzCollectionType =
//     documentType === "DZ"
//       ? (
//           String(row.SpecialGLCode || "").trim().toUpperCase() === "A"
//             ? "Advance"
//             : "On Account"
//         )
//       : "";
      

//     //DZ PAYment method mapping
    
//  // DZ: Route On Account / Advance to Credit Upload
// // Invoice-linked DZ payments continue to Payment Receipts.
// if (documentType === "DZ") {
//   const paymentDate = row.PostingDate || row.DocumentDate;

//   const documentItemText = String(
//     row.DocumentItemText || ""
//   ).trim().toUpperCase();

//   // Existing classification rule:
//   // SpecialGLCode A = Advance; otherwise On Account.
//   const dzCollectionType =
//     String(row.SpecialGLCode || "").trim().toUpperCase() === "A"
//       ? "Advance"
//       : "On Account";

//   const client = getClientFromProfitCenter(
//     getProfitCenter(row)
//   ) || "";

//   // On Account / Advance → Credit Upload
//   if (["On Account", "Advance"].includes(dzCollectionType)) {
//     return [{
//       "Customer Code": row.Customer || "",
//       "Customer Name": row.CustomerName || "",
//       "Document Number": getAccountingDoc(row),
//       "Document Type": dzCollectionType,
//       "Doc Date": paymentDate
//         ? formatDDMMYYYY(paymentDate)
//         : "",
//       "Document Value": Math.abs(
//         Number(row.AmountInCompanyCodeCurrency || 0)
//       ).toFixed(2),
//       "Original Invoice No": "",
//       "Client": client
//     }];
//   }

//   // Invoice-linked DZ → Payment Receipt
//   return [{
//     clientCode: client,
//     customerCode: row.Customer || "",
//     customerName: row.CustomerName || "",
//     invoiceNo: getInvoiceNumber(row) || "",
//     amount: Math.abs(
//       Number(row.AmountInCompanyCodeCurrency || 0)
//     ),
//     tdsDeducted: 0,
//     instrumentMode:
//       documentItemText === "INEFT" ? "NEFT" : "",
//     instrumentRefNo: row.DocumentReferenceID || "",
//     instrumentDate: paymentDate
//       ? formatDDMMYYYY(paymentDate)
//       : "",
//     bank: ""
//   }];
// }
// //   


//     // DG ONLY: Build INEBURA Credit Note payload
//   if (documentType === "DG") {
//     const documentDate =
//       row.DocumentDate ||
//       row.PostingDate;

//     const invoiceDueDate =
//       row.Netduedate_N ||
//       row.NetDueDate ||
//       row.Net_Due_Date;

//     const amount = Math.abs(
//       Number(row.AmountInCompanyCodeCurrency || 0)
//     );

//     return [
//       {
//         "Customer Code": row.Customer || "",
//         "Customer Name": row.CustomerName || "",

//         // Use SAP city, or Bangalore if SAP city is blank
//     "City": getSAPCity(row) || "Bangalore",

//        "Invoice No":
//   documentType === "DZ"
//     ? getAccountingDoc(row)
//     : row.DocumentReferenceID || "",

//         "Invoice Date": formatDDMMYYYY(documentDate),

//         "Invoice Due Date": formatInvoiceDueDate(invoiceDueDate),

//         "Invoice Value": amount,

//         "Profit Center": getProfitCenter(row),

//         "Business Unit":
//           row.WBSElementExternalID_1 || "",

//         "Document Number": getAccountingDoc(row),

//         "Document Type": "CN",

//         "Reference": row.DocumentReferenceID || "",

//         "Description": row.WBSDescription_1 || "",

//         "Client": getClientFromProfitCenter(
//           getProfitCenter(row)
//         ),

//         "documentDate": formatDDMMYYYY(documentDate),

//         "amount": amount
//       }
//     ];
//   }

//   // DZ uses SAP Posting Date; RV and DR remain unchanged.
//   const invoiceDate =
//     documentType === "DZ"
//       ? row.PostingDate || row["Posting Date"]
//       : row.BillingDocumentDate;

//   // DZ defaults to Bangalore when SAP City is blank.
//   const city =
//     documentType === "DZ"
//       ? getSAPCity(row) || "Bangalore"
//       : getSAPCity(row);

//   const poDate = row.YY1_Customer_PO_Date_BDH_1;
//   const poStart = row.YY1_ServicePeriodStart_BDH;
//   const poEnd = row.YY1_ServicePeriodTo_BDH;

//   return [
//     {
//       // Customer details
//       "Customer Code":
//         row.Customer || "",

//       "Customer Name":
//         row.CustomerName || "",

//       // Updated: Ship-to address
//      "Ship To Address":
//         row.customer_shipto_address || "",

//       // Updated: Material group
//       "Equipment Name":
//         row.MaterialGroupName || "",

//       "Document Number":
//         getAccountingDoc(row),

//      "Invoice No":
//   documentType === "DZ"
//     ? getAccountingDoc(row)
//     : row.DocumentReferenceID || "",

//       "Invoice Date":
//         formatDDMMYYYY(invoiceDate),

//       "Invoice Due Date":
//   documentType === "DZ"
//     ? formatInvoiceDueDate(
//         row.NetDueDate ||
//         row.Net_Due_Date_N3 ||
//         row.PostingDate ||
//         row["Posting Date"]
//       )
//     : formatInvoiceDueDate(row.Net_Due_Date_N3),

//       // Renamed from Base Value Local
//       "Base Value":
//         Number(row.AmountInCompanyCodeCurrency) || 0,

//       // Renamed from GST
//       "Tax Value":
//         Number(row.TotalTaxAmount) || 0,

//       "Invoice Value":
//         getSAPAmount(
//           row.INVOICE_VALUE,
//           row.AmountInCompanyCodeCurrency,
//           row.TotalNotOvrdAmtInDspCrcy
//         ),

      


//       "Total Outstanding":
//         Number(
//           row.TotalNotOvrdAmtInDspCrcy ??
//           row.AmountInCompanyCodeCurrency ??
//           0
//         ),

//       "Document Type":
//         row.AccountingDocumentType || "",

//           "Document Type":
//   row.AccountingDocumentType || "",

//       // Replaces Service Month
//       "Service Period Start Date":
//         poStart ? formatDDMMYYYY(poStart) : "",

//       "Service Period End Date":
//         poEnd ? formatDDMMYYYY(poEnd) : "",

//       "PO No":
//         row.PurchaseOrderByCustomer_2 || "",

//       "PO Date":
//         poDate ? formatDDMMYYYY(poDate) : "",

//       // Renamed from WBS
//       "Business Unit":
//         row.WBS_ELEMENT_NEW || "",

//       "Profit Center":
//         row.SPROFIT_CENTRE || "",

//       // Retained city and client mapping
//       "City":
//   city,

//       "Client":
//         getClientFromProfitCenter(getProfitCenter(row))
//     }
//   ];
// }


// /* =========================================================
//    REQUIRED FIELD VALIDATION
// ========================================================= */

// function validatePayload(payload) {
//   const row = payload[0];


//   // DZ On Account / Advance Credit Upload validation
// if (
//   ["On Account", "Advance"].includes(row["Document Type"]) &&
//   row["Document Number"]
// ) {
//   const requiredCreditFields = [
//     "Customer Code",
//     "Customer Name",
//     "Document Number",
//     "Document Type",
//     "Doc Date",
//     "Document Value",
//     "Client"
//   ];

//   return requiredCreditFields.filter(
//     field =>
//       row[field] === undefined ||
//       row[field] === null ||
//       String(row[field]).trim() === ""
//   );
// }

//   // DZ Payment Receipt validation
//   if (
//     Object.prototype.hasOwnProperty.call(
//       row,
//       "clientCode"
//     )
//   ) {
//     const requiredReceiptFields = [
//       "clientCode",
//       "customerCode",
//       "customerName",
//       "invoiceNo",
//       "amount",
//       "instrumentDate"
//     ];

//     return requiredReceiptFields.filter(
//       field =>
//         row[field] === undefined ||
//         row[field] === null ||
//         String(row[field]).trim() === ""
//     );
//   }

//   // Existing RV, DR and DG validation — unchanged
//   const requiredFields = (
//     process.env.INEBURA_REQUIRED_FIELDS ||
//     [
//       "Customer Code",
//       "Customer Name",
//       "Document Number",
//       "Invoice No",
//       "Invoice Value"
//     ].join(",")
//   )
//     .split(",")
//     .map(x => x.trim())
//     .filter(Boolean);

//   return requiredFields.filter(
//     field =>
//       row[field] === undefined ||
//       row[field] === null ||
//       String(row[field]).trim() === ""
//   );
// }


// function getIneburaTokenForClient(clientName) {
//   const client =
//     normalize(clientName).toUpperCase();
//   const tokenEnvironmentVariable = {
//     IFM: "INEBURA_TOKEN_IFM",
//     FOOD: "INEBURA_TOKEN_FOOD",
//     ARCHER: "INEBURA_TOKEN_ARCHER",
//     HOFINCONS: "INEBURA_TOKEN_HOFINCONS",
//   }[client];

//   if (!tokenEnvironmentVariable) {
//     throw new Error(
//       `No INEBURA token mapping for client "${client || "unknown"}".`
//     );
//   }

//   return required(tokenEnvironmentVariable);
// }

// /* =========================================================
//    SEND INVOICE + PDF TO INEBURA
// ========================================================= */

// async function sendIneburaInvoiceWithPdf({
//   payload,
//   pdfBuffer,
//   invoiceNo,
// }) {
//   const baseURL = required(
//     "INEBURA_BASE_URL"
//   ).replace(/\/+$/, "");

//    // DG credit notes use the separate CN endpoint.
//   // RV, DR and DZ continue using the existing invoice endpoint.
//   const payloadRow = Array.isArray(payload)
//     ? payload[0]
//     : payload;


// const isDZPaymentReceipt =
//   Object.prototype.hasOwnProperty.call(
//     payloadRow || {},
//     "clientCode"
//   );

// const isDGCreditNote =
//   payloadRow?.["Document Type"] === "CN";
  
//   const isDZCreditUpload =
//   ["On Account", "Advance"].includes(
//     payloadRow?.["Document Type"]
//   ) &&
//   Boolean(payloadRow?.["Document Number"]);
  

// const endpoint = isDZPaymentReceipt
//   ? "/api/integrations/v1/payment-receipts"
//   : (isDGCreditNote || isDZCreditUpload)
//     ? (
//         process.env.INEBURA_CREDIT_NOTE_PATH ||
//         "/api/integrations/v1/records/CN"
//       )
//     : (
//         process.env.INEBURA_INVOICE_PATH ||
//         "/api/integrations/v1/invoices"
//       );

// const invoiceField =
//   isDZPaymentReceipt
//     ? "receipt"
//     : (isDGCreditNote || isDZCreditUpload)
//       ? (
//           process.env.INEBURA_CREDIT_NOTE_FIELD_NAME ||
//           "record"
//         )
//       : (
//           process.env.INEBURA_INVOICE_FIELD_NAME ||
//           "invoice"
//         );

// const pdfField =
//   (isDGCreditNote || isDZCreditUpload)
//     ? (
//         process.env.INEBURA_CREDIT_NOTE_PDF_FIELD_NAME ||
//         "files"
//       )
//     : (
//         process.env.INEBURA_PDF_FIELD_NAME ||
//         "file"
//       );

// const token = getIneburaTokenForClient(
//   isDZPaymentReceipt
//     ? payloadRow?.clientCode
//     : payloadRow?.Client
// );



//   log(
//     `Sending invoice${pdfBuffer ? " + PDF" : " data only"} to INEBURA:`,
//     invoiceNo
//   );

//   const postInvoice = async (invoicePayload) => {
//     const form = new FormData();

//   form.append(
//   invoiceField,
//   JSON.stringify(
//     isDZPaymentReceipt || isDZCreditUpload
//       ? (
//           Array.isArray(invoicePayload)
//             ? invoicePayload[0]
//             : invoicePayload
//         )
//       : invoicePayload
//   )
// );

//     if (pdfBuffer) {
//       form.append(
//         pdfField,
//         pdfBuffer,
//         {
//           filename:
//             `${invoiceNo || "invoice"}.pdf`,
//           contentType:
//             "application/pdf",
//         }
//       );
//     }

//      console.log("INEBURA CITY BEING SENT:", {
//       invoiceNumber: Array.isArray(invoicePayload)
//         ? invoicePayload[0]?.["Invoice No"]
//         : invoicePayload?.["Invoice No"],
//       city: Array.isArray(invoicePayload)
//         ? invoicePayload[0]?.City
//         : invoicePayload?.City,
//       shipToCity: Array.isArray(invoicePayload)
//         ? invoicePayload[0]?.["Ship To City"]
//         : invoicePayload?.["Ship To City"]
//     });
    
//     let response;
//     try {
//       response = await axios.post(
//         `${baseURL}${endpoint}`,
//         form,
//         {
//         timeout: Number(
//           process.env.INEBURA_TIMEOUT_MS ||
//           60000
//         ),

//         maxContentLength: Infinity,

//         maxBodyLength: Infinity,

//         headers: {
//           ...form.getHeaders(),

//           Accept:
//             "application/json",

//           "X-Integration-Token":
//             token,
//         },
//         }
//       );
//     } catch (error) {
//       error.submissionUncertain =
//         !error.response || Number(error.response.status) >= 500;
//       throw error;
//     }

//     const rejection = getIneburaRejection(response.data);
//     if (rejection) {
//       throw new Error(rejection);
//     }

//     return response.data;
//   };

//   const formatIneburaRequestError = (error) => {
//     if (error.message.startsWith("INEBURA rejected invoice")) {
//       return error;
//     }

//     const status =
//       error.response?.status;

//     const responseData =
//       error.response?.data;

//     const formattedError = new Error(
//       `INEBURA request failed${
//         status ? ` (${status})` : ""
//       }: ${
//         typeof responseData === "string"
//           ? responseData
//           : JSON.stringify(
//               responseData ||
//               error.message
//             )
//       }`
//     );
//     formattedError.submissionUncertain =
//       Boolean(error.submissionUncertain);
//     return formattedError;
//   };

//   try {
//     return await postInvoice(payload);
//   } catch (error) {
//     const invoiceRow = Array.isArray(payload)
//       ? payload[0]
//       : payload;
//     const city = normalize(invoiceRow?.City);
//     if (
//       error.message.startsWith("INEBURA rejected invoice") &&
//       /city.*not defined/i.test(error.message)
//     ) {
//       throw new Error(
//         `${error.message}. City sent: "${city || "blank"}". ` +
//         "Postal Code is sent separately; use a city name recognized by INEBURA."
//       );
//     }

//     throw formatIneburaRequestError(error);
//   }
// }

// function getStoredPayloadRow(item) {
//   return Array.isArray(item.preparedPayload)
//     ? item.preparedPayload[0]
//     : item.preparedPayload;
// }

// function createFailedInvoiceHistory(item, error, failedAt) {
//   const previous = state.failed[item.key] || {};
//   const payloadRow = getStoredPayloadRow(item);

//   return {
//     ...previous,
//     ...item,
//     status: "FAILED",
//     error,
//     failedAt,
//     sapCreatedDate:
//       item.sapCreatedDate ||
//       item.sapCreationDate ||
//       item.preparedCreationDate ||
//       previous.sapCreatedDate ||
//       null,
//     sapPostingDate:
//       item.sapPostingDate ||
//       item.preparedPostingDate ||
//       previous.sapPostingDate ||
//       "",
//     accountingDocumentType:
//       item.accountingDocumentType ||
//       item.preparedAccountingDocumentType ||
//       previous.accountingDocumentType ||
//       "",
//     invoiceNo:
//       item.preparedInvoiceNo || item.invoiceNo || previous.invoiceNo || "",
//     accountingDoc:
//       item.preparedAccountingDoc ||
//       item.accountingDoc ||
//       previous.accountingDoc ||
//       "",
//     customerCode:
//       payloadRow?.["Customer Code"] ||
//       item.customerCode ||
//       previous.customerCode ||
//       "",
//     client:
//       payloadRow?.Client ||
//       item.client ||
//       previous.client ||
//       getClientFromProfitCenter(item.profitCenter),
//     profitCenter: item.profitCenter || previous.profitCenter || "",
//     retryCount: Number(previous.retryCount ?? item.retryCount) || 0,
//     errorMessage: error,
//     lastRetryDate: previous.lastRetryDate || item.lastRetryDate || null,
//     lastRetryStatus: previous.lastRetryStatus || item.lastRetryStatus || "",
//     lastRetryError: previous.lastRetryError || item.lastRetryError || "",
//   };
// }

// // function reconcileFailedQueueItems() {
// //   let migrated = 0;

// //   for (const item of state.queue) {
// //     const key =
// //       item.key ||
// //       `${item.companyCode || ""}|${item.accountingDoc || item.preparedAccountingDoc || ""}|${item.invoiceNo || item.preparedInvoiceNo || ""}`;
// //     if (
// //       String(item.status || "").toUpperCase() !== "FAILED" ||
// //       key === "||" ||
// //       state.failed[key] ||
// //       state.sent[key] ||
// //       state.duplicates[key]
// //     ) {
// //       continue;
// //     }

// //     state.failed[key] = createFailedInvoiceHistory(
// //       { ...item, key },
// //       item.error || item.preparationError || "Invoice failed without an error message.",
// //       item.failedAt || item.updatedAt || new Date().toISOString()
// //     );
// //     migrated += 1;
// //   }

// //   for (const item of manualReconciliation.queue) {
// //     const key = item.key;
// //     if (
// //       String(item.status || "").toUpperCase() !== "FAILED" ||
// //       !key ||
// //       state.failed[key] ||
// //       state.sent[key] ||
// //       state.duplicates[key]
// //     ) {
// //       continue;
// //     }

// //     const error = item.error || "Manual reconciliation failed without an error message.";
// //     const failedAt =
// //       item.failedAt || item.updatedAt || item.createdAt || new Date().toISOString();
// //     state.failed[key] = createFailedInvoiceHistory(
// //       getManualFailedInvoiceRecord(item),
// //       error,
// //       failedAt
// //     );
// //     migrated += 1;
// //   }

// //   if (migrated > 0) {
// //     saveState();
// //     log(`Recovered ${migrated} failed invoice(s) from processing queues into failed history.`);
// //   }

// //   return migrated;
// // }


// function reconcileFailedQueueItems() {
//   let migrated = 0;

//   const remainingQueue = [];

//   for (const item of state.queue) {
//     const key =
//       item.key ||
//       `${item.companyCode || ""}|${item.accountingDoc || item.preparedAccountingDoc || ""}|${item.invoiceNo || item.preparedInvoiceNo || ""}`;

//     const errorMessage =
//       item.error || item.preparationError || "";

//     const isPdfMismatch =
//       /PDF IDENTITY MISMATCH/i.test(errorMessage);

//     const isAlreadyFailed =
//       String(item.status || "").toUpperCase() === "FAILED";

//     if (
//       (isAlreadyFailed || isPdfMismatch) &&
//       key !== "||" &&
//       !state.sent[key] &&
//       !state.duplicates[key]
//     ) {
//       const failedAt =
//         item.failedAt ||
//         item.updatedAt ||
//         new Date().toISOString();

//       item.status = "FAILED";
//       item.preparationStatus = "FAILED";
//       item.error = errorMessage ||
//         "Invoice failed during preparation.";
//       item.preparationError = item.error;
//       item.failedAt = failedAt;
//       item.preparationNextAttemptAt = null;

//       state.failed[key] = createFailedInvoiceHistory(
//         { ...item, key },
//         item.error,
//         failedAt
//       );

//       migrated++;

//       log(
//         "Moved old failed invoice out of active queue:",
//         item.invoiceNo || key
//       );

//       continue;
//     }

//     remainingQueue.push(item);
//   }

//   state.queue = remainingQueue;

//   if (migrated > 0) {
//     saveState();
//     log(
//       `Moved ${migrated} failed invoice(s) from active queue to failed history.`
//     );
//   }

//   return migrated;
// }


// function isInvoiceCreatedPdfFailure(error) {
//   return /(?:invoice|record).{0,80}(?:created|saved|accepted).{0,100}(?:pdf|file).{0,40}(?:fail|error)|(?:pdf|file).{0,80}(?:fail|error).{0,100}(?:invoice|record).{0,40}(?:created|saved|accepted)/i
//     .test(error);
// }

// function updateFailedRetryHistory(item, fields) {
//   const failedAt = item.failedAt || new Date().toISOString();
//   const history = createFailedInvoiceHistory(
//     item,
//     item.error || "",
//     failedAt
//   );
//   state.failed[item.key] = {
//     ...history,
//     ...fields,
//     status: "FAILED",
//   };
//   saveState();
//   return state.failed[item.key];
// }

// async function retryFailedInvoice(key, agingRowsPromise) {
//   if (!state.failed[key]) {
//     return { outcome: "SKIPPED", error: "Failed invoice history record no longer exists." };
//   }
//   if (!acquireInvoiceLock(key)) {
//     return {
//       outcome: "SKIPPED",
//       error: "Invoice is already being processed by another worker.",
//     };
//   }

//   try {
//     return await retryFailedInvoiceWithLock(key, agingRowsPromise);
//   } finally {
//     releaseInvoiceLock(key);
//   }
// }

// async function retryFailedInvoiceWithLock(key, agingRowsPromise) {
//   const item = state.failed[key];
//   if (!item) {
//     return { outcome: "SKIPPED", error: "Failed invoice history record no longer exists." };
//   }

//   if (item.retryBlocked) {
//     return {
//       outcome: "SKIPPED",
//       error: "Retry blocked because INEBURA may have created the invoice but PDF filing failed; manual review is required.",
//     };
//   }

//   if (state.sent[key]) {
//     delete state.failed[key];
//     delete state.duplicates[key];
//     const queued = state.queue.find((candidate) => candidate.key === key);
//     if (queued) {
//       queued.status = "SENT";
//       queued.error = null;
//       queued.updatedAt = new Date().toISOString();
//     }
//     saveState();
//     return { outcome: "SKIPPED", error: "Already marked SENT." };
//   }

//   if (state.duplicates[key]) {
//     return { outcome: "SKIPPED", error: "Already exists in INEBURA." };
//   }

//   const competingQueueItem = state.queue.find(
//     (candidate) =>
//       candidate.key === key &&
//       candidate.id !== item.id &&
//       ["QUEUED", "PROCESSING"].includes(candidate.status)
//   );
//   if (competingQueueItem) {
//     return { outcome: "SKIPPED", error: "Invoice is already active in the queue." };
//   }

//   const retryDate = new Date().toISOString();
//   const retryCount = (Number(item.retryCount) || 0) + 1;
//   updateFailedRetryHistory(item, {
//     retryCount,
//     lastRetryDate: retryDate,
//     lastRetryStatus: "PROCESSING",
//     lastRetryError: "",
//   });

//   const markSkipped = (message) => {
//     item.error = message;
//     item.lastRetryStatus = "SKIPPED";
//     item.lastRetryError = message;
//     item.lastRetryDate = retryDate;
//     item.retryCount = retryCount;
//     state.failed[key] = createFailedInvoiceHistory(
//       item,
//       message,
//       item.failedAt || retryDate
//     );
//     Object.assign(state.failed[key], {
//       lastRetryDate: retryDate,
//       lastRetryStatus: "SKIPPED",
//       lastRetryError: message,
//       retryCount,
//     });
//     saveState();
//     return { outcome: "SKIPPED", error: message };
//   };

//   let latestRow;
//   let documentType;
//   let payload;
//   let pdfBuffer = null;
//   let resolvedBillingDocument = "";

//   try {
   
// latestRow = await fetchLatestInvoiceFromSAP(
//   item,
//   agingRowsPromise
// );

// documentType = getAccountingDocumentType(latestRow);

// if (["RV", "DG"].includes(documentType)) {
//   try {
//     validateFourReferenceMatch(latestRow, item);
//   } catch (error) {
//     return markSkipped(error.message);
//   }
// } else {
//   if (
//     makeInvoiceKey(latestRow) !== key ||
//     getAccountingDoc(latestRow) !== normalize(item.accountingDoc) ||
//     getInvoiceNumber(latestRow) !== normalize(item.invoiceNo)
//   ) {
//     return markSkipped(
//       "Latest SAP Accounting Document or Invoice Number does not match the failed invoice."
//     );
//   }
// }


//     documentType = getAccountingDocumentType(latestRow);
//     if (
//       !["RV", "DZ", "DR","DG"].includes(documentType) ||
//       (documentType === "RV" && !normalize(latestRow.BillingDocumentType))
//     ) {
//       return markSkipped(
//         `Latest SAP document type "${documentType || "missing"}" is not eligible for retry.`
//       );
//     }

//     payload = buildIneburaPayload(latestRow);
//     const missing = validatePayload(payload);
//     if (missing.length) {
//       return markSkipped(
//         `Required INEBURA fields missing: ${missing.join(", ")}`
//       );
//     }
//    if (!(payload[0].clientCode || payload[0].Client)) {
//       return markSkipped(
//         `No INEBURA Client mapping for Profit Center "${getProfitCenter(latestRow)}".`
//       );
//     }
//    if (
//   documentType !== "DZ" &&
//   (
//     normalize(payload[0]["Document Number"]) !== getAccountingDoc(latestRow) ||
//     normalize(payload[0]["Invoice No"]) !== getInvoiceNumber(latestRow)
//   )
// ) {
//       return markSkipped(
//         "Latest SAP payload Accounting Document or Invoice Number does not match."
//       );
//     }

 
// const billingDocumentCandidates =
//   getBillingDocumentCandidates(latestRow);

// // RV and DG both require a signed SAP PDF.
// if (["RV", "DG"].includes(documentType)) {
//   if (billingDocumentCandidates.length === 0) {
//     return markSkipped(
//       `Latest SAP ${documentType} invoice has no billing document reference for PDF retrieval.`
//     );
//   }

//   try {
//     // const pdfResult = await fetchBillingPdfFromCandidates(
//     //   billingDocumentCandidates,
//     //   getAccountingDoc(latestRow),
//     //   documentType
//     // );
//     const pdfResult = await fetchBillingPdfFromCandidates(
//   billingDocumentCandidates,
//   getAccountingDoc(latestRow),
//   documentType,
//   getInvoiceNumber(latestRow)
// );

//     pdfBuffer = pdfResult.pdfBuffer;
//     resolvedBillingDocument = pdfResult.billingDocument;
//   } catch (error) {
//     return markSkipped(
//       `Latest SAP ${documentType} invoice PDF is unavailable: ${error.message}`
//     );
//   }

//   if (!Buffer.isBuffer(pdfBuffer) || pdfBuffer.length === 0) {
//     return markSkipped(
//       `Latest SAP ${documentType} invoice PDF is unavailable.`
//     );
//   }
// }



//     if (pdfBuffer && pdfBuffer.subarray(0, 4).toString("ascii") !== "%PDF") {
//       return markSkipped("Latest SAP invoice attachment is not a valid PDF.");
//     }
//   } catch (error) {
//     return markSkipped(error.message);
//   }

//   if (state.sent[key]) {
//     delete state.failed[key];
//     saveState();
//     return { outcome: "SKIPPED", error: "Already marked SENT." };
//   }

//   try {
//    if (getCompanyCode(latestRow) !== "1000") {
//   return markSkipped(
//     `BLOCKED: Only Company Code 1000 is allowed. Found: ${
//       getCompanyCode(latestRow) || "MISSING"
//     }`
//   );
// }

// const ineburaResponse = await sendIneburaInvoiceWithPdf({
//   payload,
//   pdfBuffer,
//   invoiceNo: getInvoiceNumber(latestRow),
// });

//     const sentAt = new Date().toISOString();
//     state.sent[key] = {
//       key,
//       invoiceNo: getInvoiceNumber(latestRow),
//       accountingDoc: getAccountingDoc(latestRow),
//       sapCreationDate: latestRow.AccountingDocumentCreationDate,
//       sapCreatedDate:
//         item.sapCreatedDate ||
//         item.sapCreationDate ||
//         item.preparedCreationDate ||
//         latestRow.AccountingDocumentCreationDate,
//       sapPostingDate: latestRow.PostingDate,
//       customerCode:
//         payload[0]?.["Customer Code"] ||
//         item.customerCode ||
//         "",
//       client:
//         payload[0]?.Client ||
//         item.client ||
//         getClientFromProfitCenter(item.profitCenter),
//       profitCenter:
//         getProfitCenter(latestRow) ||
//         item.profitCenter ||
//         "",
//       accountingDocumentType: documentType,
//       signedPdfSent: Boolean(pdfBuffer),
//       pdfSource: pdfBuffer ? "SAP_GOS_ATTACHMENT" : "",
//       sentAt,
//       failedAt: item.failedAt || "",
//       retryCount,
//       lastRetryDate: retryDate,
//       lastRetryStatus: "SENT",
//       lastRetryError: "",
//       ineburaResponse,
//     };
//     delete state.duplicates[key];
//     delete state.failed[key];
//     const queued = state.queue.find((candidate) => candidate.key === key);
//     if (queued) {
//       queued.status = "SENT";
//       queued.error = null;
//       queued.failedAt = null;
//       queued.updatedAt = sentAt;
//     }
//     saveState();

// await syncInvoiceFinalStatusToCbo(
//   "SENT",
//   item,
//   state.sent[key]
// );

// return { outcome: "SENT", error: "" };
//   } catch (error) {
//     if (isIneburaDuplicateRejection(error.message)) {
//      moveDuplicateFailureToHistory(key, {
//   ...item,
//   error: error.message,
//   failedAt: item.failedAt || retryDate,
// });

// saveState();

// await syncInvoiceFinalStatusToCbo(
//   "DUPLICATE",
//   item,
//   state.duplicates[key]
// );

// return { outcome: "SKIPPED", error: error.message };
//     }

//     const submissionUncertain = Boolean(error.submissionUncertain);
//     const partialInvoiceCreated = isInvoiceCreatedPdfFailure(error.message);
//     item.error = error.message;
//     item.retryCount = retryCount;
//     item.lastRetryDate = retryDate;
//     item.lastRetryStatus = submissionUncertain
//       ? "SUBMISSION_UNCERTAIN"
//       : partialInvoiceCreated
//         ? "PDF_FILING_FAILED"
//         : "FAILED";
//     item.retryBlocked = submissionUncertain || partialInvoiceCreated;
//     item.lastRetryError = error.message;
//     state.failed[key] = createFailedInvoiceHistory(
//       item,
//       error.message,
//       item.failedAt || retryDate
//     );
//     Object.assign(state.failed[key], {
//       retryCount,
//       lastRetryDate: retryDate,
//       lastRetryStatus: item.lastRetryStatus,
//       lastRetryError: error.message,
//       retryBlocked: item.retryBlocked,
//       preparedBillingDocument: resolvedBillingDocument,
//     });
//     saveState();

// await syncInvoiceFinalStatusToCbo(
//   "FAILED",
//   item,
//   state.failed[key]
// );

// return {
//   outcome: "FAILED",
//   error: error.message,
// };
//   }
// }


// // 

// async function prepareQueueItem(item, agingRowsPromise) {
//   const existingDocumentType = normalize(
//     item.preparedAccountingDocumentType ||
//     item.accountingDocumentType
//   ).toUpperCase();

//   if (item.preparationStatus === "READY") {
//     if (!["RV", "DG"].includes(existingDocumentType)) {
//       return true;
//     }

//     try {
//       validateFourReferenceMatch(
//         item.preparedReferenceSnapshot,
//         item
//       );

//       return true;
//     } catch (error) {
//       log(
//         "Existing READY preparation requires fresh SAP validation:",
//         error.message
//       );

//       item.preparationStatus = "WAITING";
//       item.preparationError = error.message;
//       item.preparedReferenceSnapshot = null;
//       saveState();
//     }
//   }


//   log("Preparing invoice during delay window:", item.invoiceNo || item.key);

//   try {
//     // STEP 1: Get latest SAP AR data
//     const latestRow = await fetchLatestInvoiceFromSAP(
//       item,
//       agingRowsPromise
//     );

//     log("========== QUEUE REFERENCE CHECK ==========");

// log("Queue Invoice:", item.invoiceNo);
// log("Queue Accounting Document:", item.accountingDoc);

// log("SAP AccountingDocument:", latestRow?.AccountingDocument);
// log("SAP DocumentReferenceID:", latestRow?.DocumentReferenceID);
// log("SAP AccountingDocumentType:", latestRow?.AccountingDocumentType);
// log("SAP ReferenceDocument:", latestRow?.ReferenceDocument);

// log("===========================================");

// if (
//   !isMissingInvoiceItem(item) &&
//   !isTodayInvoice(latestRow)
// ) {
//   skipPreviousDayQueueItem(
//     item,
//     getInvoiceEligibilityDate(latestRow)
//   );

//   saveState();
//   return false;
// }

//     const documentType =
//       getAccountingDocumentType(latestRow);

//     if (!INVOICE_DOCUMENT_TYPES.has(documentType)) {
//       item.status = "SKIPPED";
//       item.error =
//         `Not processed: SAP document type "${documentType || "missing"}" is not supported.`;
//       item.updatedAt = new Date().toISOString();
//       saveState();
//       return false;
//     }

//     if (
//       documentType === "RV" &&
//       !normalize(latestRow.BillingDocumentType)
//     ) {
//       item.status = "SKIPPED";
//       item.error =
//         "Not processed: RV invoice has no SAP BillingDocumentType.";
//       item.updatedAt = new Date().toISOString();
//       saveState();
//       return false;
//     }

//     item.accountingDocumentType = documentType;
//     item.sapCreationDate =
//       latestRow.AccountingDocumentCreationDate;
//     item.sapPostingDate =
//       latestRow.PostingDate;

//     // STEP 2: Get billing document
//     const billingDocumentCandidates =
//       getBillingDocumentCandidates(latestRow);
//     const billingDocument =
//       billingDocumentCandidates[0] || "";

//     if (!billingDocument && documentType === "RV") {
//       throw new Error(
//         "Billing document / invoice number is missing; cannot fetch PDF."
//       );
//     }

//     // STEP 3: Build payload
//     const payload = buildIneburaPayload(latestRow);

//     // STEP 4: Validate payload
//     const missing = validatePayload(payload);

//     if (missing.length) {
//       const describedMissingFields = missing.map((field) =>
//         field === "City"
//           ? "City (not maintained in SAP)"
//           : field
//       );
//       throw new Error(
//         `Required INEBURA fields missing: ${describedMissingFields.join(", ")}`
//       );
//     }

//     // STEP 5: Client validation
//     if (!(payload[0].clientCode || payload[0].Client)) {
//       throw new Error(
//         `No INEBURA Client mapping for Profit Center "${getProfitCenter(latestRow)}".`
//       );
//     }

//     // STEP 6: Duplicate check
//     const latestKey = makeInvoiceKey(latestRow);

//     if (state.sent[latestKey]) {
//       item.status = "SENT";
//       item.message =
//         "Already sent; duplicate prevented.";
//       item.updatedAt = new Date().toISOString();
//       saveState();
//       return true;
//     }

//     // RV invoices require the signed GOS attachment. DR debit notes include
//     // it when SAP has one; otherwise they are sent as invoice data only.
//     // RV and DG require the signed GOS attachment.
// // DR remains optional, as in the existing implementation.
// let pdfBuffer = null;
// let resolvedBillingDocument = "";

// if (
//   ["RV", "DG"].includes(documentType) &&
//   billingDocumentCandidates.length > 0
// ) {
//   // const pdfResult = await fetchBillingPdfFromCandidates(
//   //   billingDocumentCandidates,
//   //   getAccountingDoc(latestRow),
//   //   documentType
//   // );
//   const pdfResult = await fetchBillingPdfFromCandidates(
//   billingDocumentCandidates,
//   getAccountingDoc(latestRow),
//   documentType,
//   getInvoiceNumber(latestRow)
// );

//   pdfBuffer = pdfResult.pdfBuffer;
//   resolvedBillingDocument = pdfResult.billingDocument;
// }

// if (
//   ["RV", "DG"].includes(documentType) &&
//   !pdfBuffer
// ) {
//   throw new Error(
//     `Signed GOS PDF NOT AVAILABLE for ${billingDocument || item.invoiceNo}.`
//   );
// }


//     if (pdfBuffer) {
//       if (
//         !Buffer.isBuffer(pdfBuffer) ||
//         pdfBuffer.length === 0
//       ) {
//         throw new Error(
//           `Signed GOS PDF NOT AVAILABLE for ${billingDocument}.`
//         );
//       }

//       const pdfHeader = pdfBuffer
//         .subarray(0, 4)
//         .toString("ascii");

//       if (pdfHeader !== "%PDF") {
//         throw new Error(
//           `Invalid PDF received for ${billingDocument}.`
//         );
//       }
//     }

//     // STEP 9: Match SAP invoice and queue invoice
//     const sapInvoiceNo = getInvoiceNumber(latestRow);
//     const queueInvoiceNo = normalize(item.invoiceNo);

//     const invoiceMatch =
//       sapInvoiceNo &&
//       queueInvoiceNo
//         ? sapInvoiceNo === queueInvoiceNo
//         : true;

//     if (!invoiceMatch) {
//       throw new Error(
//         `AR/PDF invoice mismatch. SAP Invoice=${sapInvoiceNo}, Queue Invoice=${queueInvoiceNo}.`
//       );
//     }

//     // STEP 10: Save PDF to disk
//     let pdfPath = null;
//     if (pdfBuffer) {
//       pdfPath = path.join(
//         PDF_DIR,
//         `${item.id}.pdf`
//       );

//       fs.writeFileSync(pdfPath, pdfBuffer);
//     }

//     // STEP 11: Mark preparation complete
//    item.preparationStatus = "READY";

// item.preparedAt = new Date().toISOString();

// if (isMissingInvoiceItem(item)) {
//   item.processAfter = getItemProcessAfterPreparation(
//     item,
//     new Date(item.preparedAt)
//   );
// }
//     item.preparedPayload = payload;
//     item.preparedAccountingDocumentType = documentType;

//     if (["RV", "DG"].includes(documentType)) {
//   item.preparedReferenceSnapshot = {
//   DocumentReferenceID:
//     normalize(latestRow.DocumentReferenceID),

//   AccountingDocument:
//     getAccountingDoc(latestRow),

//   AccountingDocumentType:
//     getAccountingDocumentType(latestRow),

//   AssignmentReference:
//     normalize(latestRow.AssignmentReference),

//   ReferenceDocument:
//     normalize(latestRow.ReferenceDocument),
// };
// }


//     item.preparedBillingDocument =
//       resolvedBillingDocument || billingDocument;
//     item.preparedBillingDocumentCandidates =
//       [...new Set([
//         ...billingDocumentCandidates,
//         resolvedBillingDocument,
//       ].filter(Boolean))];
//     item.preparedCreationDate =
//       latestRow.AccountingDocumentCreationDate;
//     item.preparedPostingDate =
//       latestRow.PostingDate;
//     item.preparedInvoiceNo = sapInvoiceNo;
//     item.preparedAccountingDoc =
//       getAccountingDoc(latestRow);
//     item.preparedKey = latestKey;
//     item.preparedPdfPath = pdfPath;

//     item.preparationError = null;
//     item.preparationAttempts = 0;
//     item.preparationNextAttemptAt = null;
//     item.updatedAt = new Date().toISOString();

//     saveState();

//     log(
//       `PREPARED: ${sapInvoiceNo} - AR + signed GOS PDF + MATCH confirmed.`
//     );

//     return true;

  
// } catch (error) {
//   const failedAt = new Date().toISOString();
//   const errorMessage = error?.message || String(error);

//   item.status = "FAILED";
//   item.error = errorMessage;
//   item.failedAt = failedAt;

//   item.preparationStatus = "FAILED";
//   item.preparationError = errorMessage;
//   item.preparationNextAttemptAt = null;

//   // Remove from active queue
//   const queueIndex = state.queue.findIndex(
//     (queuedItem) => queuedItem.id === item.id
//   );

//   if (queueIndex !== -1) {
//     state.queue.splice(queueIndex, 1);
//   }

//   // Add to failed invoices
//   state.failed[item.key] = createFailedInvoiceHistory(
//     item,
//     errorMessage,
//     failedAt
//   );

//   item.updatedAt = failedAt;

//   saveState();

//   try {
//     await syncInvoiceFinalStatusToCbo(
//       "FAILED",
//       item,
//       state.failed[item.key]
//     );
//   } catch (cboError) {
//     log("CBO FAILED status update error:", cboError.message);
//   }

//   log(
//     `INVOICE MOVED TO FAILED: ${item.invoiceNo || item.key}:`,
//     errorMessage
//   );

//   return false;
// }

// }

// /* =========================================================
//    PROCESS ONE QUEUE ITEM
// ========================================================= */

// async function processQueueItem(item) {
//   const lockKey = item.key;
//   if (!acquireInvoiceLock(lockKey)) {
//     item.status = "QUEUED";
//     item.updatedAt = new Date().toISOString();
//     saveState();
//     log(
//       `Skipped queue send because another worker holds the invoice lock: ${item.invoiceNo || lockKey}`
//     );
//     return;
//   }

//   try {
//     await processQueueItemWithLock(item, lockKey);
//   } finally {
//     releaseInvoiceLock(lockKey);
//   }
// }

// async function processQueueItemWithLock(item, lockKey) {
//   const latestKey = item.preparedKey || lockKey;

//   if (state.sent[lockKey] || state.sent[latestKey]) {
//     item.status = "SENT";
//     item.message = "Already sent; duplicate prevented.";
//     item.updatedAt = new Date().toISOString();
//     saveState();
//     return;
//   }

//   if (state.duplicates[lockKey] || state.duplicates[latestKey]) {
//     const duplicate = state.duplicates[lockKey] || state.duplicates[latestKey];
//     item.status = "DUPLICATE";
//     item.error =
//       duplicate.error || "Invoice already exists in INEBURA.";
//     item.updatedAt = new Date().toISOString();
//     saveState();
//     return;
//   }

//  if (
//   !isMissingInvoiceItem(item) &&
//   skipPreviousDayQueueItem(item)
// ) {
//   saveState();

//   log(
//     `Skipped prior-day invoice; carry-forward is disabled: ${item.invoiceNo || item.key}`
//   );

//   return;
// }

//   log(
//     "10-minute window completed. Sending prepared invoice:",
//     item.invoiceNo || item.key
//   );

//   // Safety: NEVER send before the delay is complete
//   if (
//     new Date(item.processAfter).getTime() >
//     Date.now()
//   ) {
//     log(
//       `Not ready to send yet: ${item.invoiceNo || item.key}`
//     );
//     item.status = "QUEUED";
//     return;
//   }

//   if (!getItemPostingDate(item)) {
//     throw new Error(
//       `Invoice ${item.invoiceNo || item.key} does not have a saved SAP posting date. Do not send.`
//     );
//   }

//   item.preparedPostingDate = getItemPostingDate(item);

//   // Preparation must already be complete
//   if (
//     item.preparationStatus !== "READY" ||
//     !item.preparedPayload
//   ) {
//     throw new Error(
//       `Invoice ${item.invoiceNo || item.key} was not fully prepared during the 10-minute window. AR/PDF validation is not complete. Do not send.`
//     );
//   }

//   const finalDocumentType = normalize(
//   item.preparedAccountingDocumentType ||
//   item.accountingDocumentType
// ).toUpperCase();

// if (["RV", "DG"].includes(finalDocumentType)) {
//   try {
//     validateFourReferenceMatch(
//       item.preparedReferenceSnapshot,
//       item
//     );

//     log(
//       `FINAL FOUR-REFERENCE CHECK PASSED: ${item.invoiceNo}`
//     );
//   } catch (error) {
//     throw new Error(
//       `BLOCKED BEFORE INEBURA: ${error.message}`
//     );
//   }
// }


//   // Duplicate protection
//   if (state.sent[latestKey]) {
//     item.status = "SENT";
//     item.message =
//       "Already sent; duplicate prevented.";
//     item.updatedAt = new Date().toISOString();

//     saveState();

//     return;
//   }

//   const documentType =
//     item.preparedAccountingDocumentType ||
//     item.accountingDocumentType ||
//     getItemAccountingDocumentType(item);
//  const pdfRequired = ["RV", "DG"].includes(documentType);

//   let pdfBuffer = null;
//   const preparedPdfExists =
//     item.preparedPdfPath &&
//     fs.existsSync(item.preparedPdfPath);

//   if (preparedPdfExists) {
//     pdfBuffer = fs.readFileSync(item.preparedPdfPath);
//  } else if (pdfRequired) {
//     const billingDocumentCandidates =
//       item.preparedBillingDocumentCandidates ||
//       [
//         item.preparedBillingDocument,
//         item.assignmentReference,
//         item.preparedInvoiceNo,
//         item.invoiceNo,
//       ];

//     log(
//       `Prepared PDF is missing on this app instance; recovering it from SAP for ${item.invoiceNo}.`
//     );

//     try {
// //      const pdfResult = await fetchBillingPdfFromCandidates(
// //   billingDocumentCandidates,
// //   item.preparedAccountingDoc || item.accountingDoc,
// //   documentType
// // );

// const pdfResult = await fetchBillingPdfFromCandidates(
//   billingDocumentCandidates,
//   item.preparedAccountingDoc || item.accountingDoc,
//   documentType,
//   item.preparedInvoiceNo || item.invoiceNo
// );


//       pdfBuffer = pdfResult.pdfBuffer;
//       item.preparedBillingDocument =
//         pdfResult.billingDocument || item.preparedBillingDocument;
//     } catch (error) {
//       if (documentType !== "DR" || !isBillingPdfNotFound(error)) {
//         throw new Error(
//           `Prepared PDF is missing and could not be recovered from SAP for ${item.invoiceNo}: ${error.message}`
//         );
//       }

//       log(
//         `No signed GOS attachment maintained for DR debit note ${item.invoiceNo}; sending data only.`
//       );
//     }
//   }


//   // FINAL PDF IDENTITY CHECK BEFORE INEBURA
// if (pdfRequired && pdfBuffer) {
//   await verifyPdfIdentity(
//     pdfBuffer,
//     item.preparedInvoiceNo || item.invoiceNo,
//     item.preparedBillingDocument ||
//       item.billingDocument ||
//       "UNKNOWN"
//   );
// }

//   if (pdfBuffer && !pdfBuffer.length) {
//     throw new Error(
//       `Prepared PDF is empty for ${item.invoiceNo}. Do not send.`
//     );
//   }

//   if (!pdfBuffer && pdfRequired) {
//   throw new Error(
//     `Signed GOS PDF NOT AVAILABLE for ${documentType} invoice ${item.invoiceNo}. Do not send.`
//   );
// }

//   if (pdfBuffer) {
//     const pdfHeader = pdfBuffer
//       .subarray(0, 4)
//       .toString("ascii");

//     if (pdfHeader !== "%PDF") {
//       throw new Error(
//         `Prepared PDF is invalid for ${item.invoiceNo}. Do not send.`
//       );
//     }
//   }

//   if (
//   !isMissingInvoiceItem(item) &&
//   skipPreviousDayQueueItem(item)
// ) {
//     saveState();
//     log(
//       `Skipped prior-day invoice before INEBURA submission; carry-forward is disabled: ${item.invoiceNo || item.key}`
//     );
//     return;
//   }

//   log(
//     pdfBuffer
//       ? "AR DATA + signed GOS PDF + MATCH already confirmed."
//       : "AR DATA validated; no signed GOS attachment maintained for DR debit note."
//   );

//   log(
//     "10-minute delay completed. Sending to INEBURA:",
//     item.preparedInvoiceNo
//   );
//   const payloadRow = Array.isArray(item.preparedPayload)
//     ? item.preparedPayload[0]
//     : item.preparedPayload;
//   log(
//     `INEBURA city fields for ${item.preparedInvoiceNo}:`,
//     JSON.stringify({
//       city: payloadRow?.City || "",
//       postalCode: payloadRow?.["Postal Code"] || "",
//       shipToCity: payloadRow?.["Ship To City"] || "",
//     })
//   );

//   // One multipart request, with the signed GOS PDF when SAP has one.
//   const ineburaResponse =
//     await sendIneburaInvoiceWithPdf({
//       payload: item.preparedPayload,
//       pdfBuffer,
//       invoiceNo: item.preparedInvoiceNo,
//     });

//   // ONLY after successful INEBURA response
//   state.sent[latestKey] = {
//     key: latestKey,
//     invoiceNo: item.preparedInvoiceNo,
//     accountingDoc:
//       item.preparedAccountingDoc,
//     sapCreationDate:
//       item.preparedCreationDate ||
//       item.sapCreationDate,
//     sapCreatedDate:
//       item.preparedCreationDate ||
//       item.sapCreatedDate ||
//       item.sapCreationDate,
//     sapPostingDate:
//       item.preparedPostingDate ||
//       item.sapPostingDate,
//     customerCode:
//       payloadRow?.["Customer Code"] ||
//       item.customerCode ||
//       "",
//     client:
//       payloadRow?.Client ||
//       item.client ||
//       getClientFromProfitCenter(item.profitCenter),
//     profitCenter:
//       item.profitCenter ||
//       payloadRow?.["Profit Center"] ||
//       "",
//     accountingDocumentType:
//       item.preparedAccountingDocumentType ||
//       item.accountingDocumentType ||
//       getItemAccountingDocumentType(item),
//     signedPdfSent: Boolean(pdfBuffer),
//     pdfSource: pdfBuffer ? "SAP_GOS_ATTACHMENT" : "",
//     sentAt: new Date().toISOString(),
//     failedAt: "",
//     retryCount: 0,
//     lastRetryDate: "",
//     lastRetryStatus: "",
//     lastRetryError: "",
//     ineburaResponse,
//   };
//   delete state.duplicates[latestKey];

//   item.status = "SENT";
//   item.signedPdfSent = Boolean(pdfBuffer);
//   item.pdfSource = pdfBuffer ? "SAP_GOS_ATTACHMENT" : "";
//   item.updatedAt = new Date().toISOString();
//   item.response = {
//     ineburaResponse,
//   };

//   item.error = null;
//   item.failedAt = null;
//   delete state.duplicates[latestKey];
//   delete state.failed[latestKey];

//   saveState();
//   await syncInvoiceFinalStatusToCbo(
//   "SENT",
//   item,
//   state.sent[latestKey]
// );


//   // Remove temporary PDF after successful send
//   try {
//     try {
//       if (
//         item.preparedPdfPath &&
//         fs.existsSync(item.preparedPdfPath)
//       ) {
//         fs.unlinkSync(item.preparedPdfPath);
//       }
//     } catch (cleanupError) {
//       log(
//         "Duplicate invoice PDF cleanup failed:",
//         cleanupError.message
//       );
//     }
//   } catch (cleanupError) {
//     log(
//       "Prepared PDF cleanup failed:",
//       cleanupError.message
//     );
//   }

//   log(
//     `SUCCESS: Invoice ${item.preparedInvoiceNo}${pdfBuffer ? " + signed GOS PDF" : " data only"} sent to INEBURA.`
//   );
// }




// /* =========================================================
//    ADD SAP RECORD TO QUEUE
// ========================================================= */

// function enqueueRow(row) {
//   if (!isTodayInvoice(row)) {
//     return {
//       queued: false,
//       reason: "NOT_TODAY_INVOICE",
//     };
//   }

//   const documentType = getAccountingDocumentType(row);
//   if (!["RV", "DZ", "DR", "DG"].includes(documentType)) {
//     return {
//       queued: false,
//       reason: "UNSUPPORTED_DOCUMENT_TYPE",
//     };
//   }

//   if (
//     documentType === "RV" &&
//     !normalize(row.BillingDocumentType)
//   ) {
//     return {
//       queued: false,
//       reason: "RV_WITHOUT_BILLING_DOCUMENT_TYPE",
//     };
//   }

//   const profitCenter =
//     getProfitCenter(row);

//   /*
//     PROFIT CENTER CHECK
//   */

//   if (
//     !isAllowedProfitCenter(
//       profitCenter
//     )
//   ) {
//     return {
//       queued: false,

//       reason:
//         "PROFIT_CENTER_NOT_ALLOWED",
//     };
//   }

//   /*
//     UNIQUE KEY
//   */

//   const key =
//     makeInvoiceKey(row);

//   /*
//     ALREADY SENT
//   */

//   if (
//     state.sent[key]
//   ) {
//     return {
//       queued: false,

//       reason:
//         "ALREADY_SENT",

//       key,
//     };
//   }

//   if (state.duplicates[key]) {
//     return {
//       queued: false,
//       reason: "ALREADY_EXISTS_IN_INEBURA",
//       key,
//     };
//   }

//   if (state.failed[key]) {
//     return {
//       queued: false,
//       reason: "ALREADY_FAILED",
//       key,
//     };
//   }

//   /*
//     ALREADY IN QUEUE
//   */

//   const alreadyQueued =
//     state.queue.some(
//       (item) =>
//         item.key === key &&
//         [
//           "QUEUED",
//           "PROCESSING",
//         ].includes(
//           item.status
//         )
//     );

//   if (alreadyQueued) {
//     return {
//       queued: false,

//       reason:
//         "ALREADY_QUEUED",

//       key,
//     };
//   }

//   /*
//     CONFIGURED WAITING WINDOW
//   */

//   const queuedAt =
//     new Date();

//   const processAfter =
//     new Date(
//       queuedAt.getTime() +
//         delayMinutes *
//           60 *
//           1000
//     );

//   /*
//     CREATE QUEUE ITEM
//   */

//   const item = {
//     id:
//       `${Date.now()}-${Math.random()
//         .toString(36)
//         .slice(2, 8)}`,

//     key,

//     companyCode:
//       getCompanyCode(row),

//     accountingDoc:
//       getAccountingDoc(row),

//     invoiceNo:
//       getInvoiceNumber(row),

//       documentReferenceID:
//   normalize(row.DocumentReferenceID),

// assignmentReference:
//   normalize(row.AssignmentReference),

// referenceDocument:
//   normalize(row.ReferenceDocument),

//     profitCenter,
//     customerCode: normalize(row.Customer),
//     client: getClientFromProfitCenter(profitCenter),
//     accountingDocumentType: documentType,

//     queuedAt:
//       queuedAt.toISOString(),

//     processAfter:
//       processAfter.toISOString(),

//     status:
//       "QUEUED",

//     attempts: 0,

//     createdFrom:
//       "SAP_AR_AGING",

//     sapCreationDate:
//       row.AccountingDocumentCreationDate,
//     sapPostingDate:
//       row.PostingDate,
//   };

//   state.queue.push(
//     item
//   );

//   saveState();

//   return {
//     queued: true,

//     item,
//   };
// }

// /* =========================================================
//    SAP SYNC
// ========================================================= */

// async function syncSAP() {
//   if (syncRunning) {
//     return {
//       skipped: true,

//       reason:
//         "SYNC_ALREADY_RUNNING",
//     };
//   }

//   syncRunning = true;

//   const started =
//     new Date().toISOString();

//   let rows = [];

//   let queued = 0;
//   let skipped = 0;
//   let rejected = 0;

//   try {
//     /*
//       Fetch SAP AR Aging
//     */

//    rows = await fetchAllSAPRows();

//     log(
//       `SAP returned ${rows.length} records`
//     );

//     /*
//       Check each invoice
//     */

//     for (const row of rows) {

//   // Only process today's invoices.
//   if (!isTodayInvoice(row)) {
//     skipped++;
//     continue;
//   }

//   const result = enqueueRow(row);


//   if (result.queued) {
//     queued++;
//   } else if (
//     result.reason === "PROFIT_CENTER_NOT_ALLOWED"
//   ) {
//     rejected++;
//   } else if (
//   result.reason === "UNSUPPORTED_DOCUMENT_TYPE" ||
//   result.reason === "RV_WITHOUT_BILLING_DOCUMENT_TYPE"
//   ) {
//   skipped++;
//   } else {
//     skipped++;
//   }
// }

//     /*
//       Save sync result
//     */

//     state.lastSyncAt =
//       new Date().toISOString();

//     state.lastSyncResult = {
//       started,

//       rows:
//         rows.length,

//       queued,

//       skipped,

//       rejected,
//     };

//     saveState();

//     return (
//       state.lastSyncResult
//     );
//   } finally {
//     syncRunning = false;
//   }
// }

// /* =========================================================
//    PROCESS DUE QUEUE
// ========================================================= */

// async function processDueItems() {
//   if (processRunning) {
//     return;
//   }

//   processRunning = true;

//   try {
//     let skippedPreviousDayItems = 0;
//     for (const item of state.queue) {
//       if (
//   ["QUEUED", "PROCESSING"].includes(item.status) &&
//   !isMissingInvoiceItem(item) &&
//   skipPreviousDayQueueItem(item)
// ) {
//         skippedPreviousDayItems += 1;
//       }
//     }

//     if (skippedPreviousDayItems > 0) {
//       saveState();
//       log(
//         `Skipped ${skippedPreviousDayItems} unresolved invoice(s) with a prior-day SAP Posting Date; carry-forward is disabled.`
//       );
//     }

//     const concurrency = Math.max(
//       1,
//       Number(process.env.PROCESS_CONCURRENCY || 10)
//     );

//     const currentTime = Date.now();
//     const due = state.queue
//       .filter(
//         (item) =>
//           item.status === "QUEUED" &&
//             !activeInvoiceLocks.has(String(item.key || "").trim()) &&
//             item.preparationStatus === "READY" &&
//             (
//   isMissingInvoiceItem(item) ||
//   isTodayRecord(getItemEligibilityDate(item))
// ) &&
// Boolean(getItemEligibilityDate(item)) &&
// new Date(item.processAfter).getTime() <= currentTime
//       )
//       .sort(
//         (a, b) =>
//           new Date(a.processAfter).getTime() -
//           new Date(b.processAfter).getTime()
//       );

//     const availableSendSlots = Math.max(
//       0,
//       concurrency - activeSendCount
//     );
//     const itemsToProcess = due.slice(
//       0,
//       availableSendSlots
//     );

//     if (itemsToProcess.length > 0) {
//       log(
//         `Found ${due.length} prepared invoice(s) whose ` +
//         `delay is completed.`
//       );

//       for (const item of itemsToProcess) {
//         item.status = "PROCESSING";
//         item.attempts = (item.attempts || 0) + 1;
//         item.updatedAt = new Date().toISOString();
//       }

//       saveState();
//     }

//     async function sendItem(item, workerId) {
//       try {
//         log(
//           `Worker ${workerId} sending invoice: ${
//             item.preparedInvoiceNo ||
//             item.invoiceNo ||
//             item.key
//           }`
//         );

//         try {
//           await processQueueItem(item);
//         } catch (error) {
//           if (isIneburaDuplicateRejection(error.message)) {
//             const duplicateAt = new Date().toISOString();
//             item.status = "DUPLICATE";
//             item.error = error.message;
//             item.duplicateAt = duplicateAt;
//             item.updatedAt = duplicateAt;
//             state.duplicates[item.key] = {
//               ...item,
//               duplicateAt,
//             };
//            delete state.failed[item.key];
// saveState();

// await syncInvoiceFinalStatusToCbo(
//   "DUPLICATE",
//   item,
//   state.duplicates[item.key]
// );

//             if (
//               item.preparedPdfPath &&
//               fs.existsSync(item.preparedPdfPath)
//             ) {
//               fs.unlinkSync(item.preparedPdfPath);
//             }

//             log(
//               "Invoice already exists in INEBURA; moved out of Failed:",
//               item.key,
//               error.message
//             );
//             return;
//           }

//           item.status = "FAILED";
//           item.error = error.message;
//           item.retryBlocked =
//             Boolean(error.submissionUncertain) ||
//             isInvoiceCreatedPdfFailure(error.message);
//           item.updatedAt = new Date().toISOString();

//           const failedAt = new Date().toISOString();
//           item.failedAt = failedAt;
//           state.failed[item.key] = createFailedInvoiceHistory(
//   item,
//   error.message,
//   failedAt
// );

// saveState();

// await syncInvoiceFinalStatusToCbo(
//   "FAILED",
//   item,
//   state.failed[item.key]
// );

//           log(
//             "Queue item failed:",
//             item.key,
//             error.message
//           );
//         }
//       } finally {
//         activeSendCount -= 1;
//       }
//     }

//     activeSendCount += itemsToProcess.length;
//     itemsToProcess.forEach((item, index) => {
//       void sendItem(item, index + 1).catch((error) =>
//         log(
//           `Unexpected send worker error for ${item.invoiceNo || item.key}:`,
//           error.message
//         )
//       );
//     });

//     const preparingItems = state.queue
//       .filter(
//         (item) =>
//           item.status === "QUEUED" &&
//             !preparingQueueIds.has(item.id) &&
//            item.preparationStatus !== "READY" &&
// (
//   isMissingInvoiceItem(item) ||
//   isTodayRecord(getItemEligibilityDate(item))
// ) &&

// Number.isFinite(new Date(item.queuedAt).getTime()) &&

// new Date(item.queuedAt).getTime() +
//   getItemPreparationDelayMinutes(item) * 60 * 1000 <= Date.now() &&
// (
//   !item.preparationNextAttemptAt ||
//   !Number.isFinite(
//     new Date(item.preparationNextAttemptAt).getTime()
//   ) ||
//   new Date(item.preparationNextAttemptAt).getTime() <= Date.now()
// )
//       )
//       .sort(
//         (a, b) =>
//           new Date(a.queuedAt).getTime() -
//           new Date(b.queuedAt).getTime()
//       );

//     const canStartPreparation =
//       Date.now() - lastPreparationAt >= 5000;
//     const prepareConcurrency = canStartPreparation
//       ? Math.max(
//           0,
//           concurrency - activeSendCount - preparingQueueIds.size
//         )
//       : 0;
//     const itemsToPrepare = preparingItems.slice(0, prepareConcurrency);
//    const agingRowsPromise = itemsToPrepare.length > 0
//   ? getCachedSAPRows()
//   : null;

//     async function prepareItem(item, workerId) {
//       try {
//         if (item.status !== "QUEUED") {
//           return;
//         }

//         log(
//           `Worker ${workerId} preparing invoice: ${
//             item.invoiceNo || item.key
//           }`
//         );

//         await prepareQueueItem(item, agingRowsPromise);
//       } catch (error) {
//         log(
//           `Preparation worker error for ${
//             item.invoiceNo || item.key
//           }:`,
//           error.message
//         );
//       } finally {
//         preparingQueueIds.delete(item.id);
//       }
//     }

//     if (itemsToPrepare.length > 0) {
//       lastPreparationAt = Date.now();
//       itemsToPrepare.forEach((item, index) => {
//         preparingQueueIds.add(item.id);
//         void prepareItem(
//           item,
//           activeSendCount + index + 1
//         );
//       });
//     }
//   } finally {
//     processRunning = false;
//   }
// }

// function startFailedInvoiceRetry(source, requestedKeys = null) {
//   if (failedRetryRunning) {
//     return null;
//   }

//   reconcileFailedQueueItems();

//   const invoiceKeys = Object.keys(state.failed).filter(
//   (key) =>
//     (!requestedKeys || requestedKeys.includes(key)) &&
//     !state.sent[key] &&
//     !state.duplicates[key]
// );
//   const startedAt = new Date().toISOString();
//   failedRetryRunning = true;
//   failedRetryProgress = {
//     runId: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
//     source,
//     status: "RUNNING",
//     total: invoiceKeys.length,
//     startDate: null,
// endDate: null,
//     processed: 0,
//     succeeded: 0,
//     failed: 0,
//     skipped: 0,
//     latestErrors: [],
//     startedAt,
//     completedAt: null,
//   };

//   void (async () => {
//     try {
//      const agingRowsPromise = invoiceKeys.length
//   ? fetchAllSAPRows()
//   : Promise.resolve([]);

//       for (const key of invoiceKeys) {
//         try {
//           const result = await retryFailedInvoice(key, agingRowsPromise);
//           if (result.outcome === "SENT") {
//             failedRetryProgress.succeeded += 1;
//           } else if (result.outcome === "FAILED") {
//             failedRetryProgress.failed += 1;
//           } else {
//             failedRetryProgress.skipped += 1;
//           }
//           if (result.error) {
//             failedRetryProgress.latestErrors.unshift({
//               key,
//               invoiceNo:
//                 state.failed[key]?.invoiceNo ||
//                 state.sent[key]?.invoiceNo ||
//                 key,
//               error: result.error,
//               status: result.outcome,
//             });
//             failedRetryProgress.latestErrors =
//               failedRetryProgress.latestErrors.slice(0, 10);
//           }
//         } catch (error) {
//           const item = state.failed[key];
//           if (item) {
//             const retryDate = new Date().toISOString();
//             const retryCount = (Number(item.retryCount) || 0) + 1;
//             state.failed[key] = createFailedInvoiceHistory(
//               item,
//               error.message,
//               item.failedAt || retryDate
//             );
//             Object.assign(state.failed[key], {
//               retryCount,
//               lastRetryDate: retryDate,
//               lastRetryStatus: "FAILED",
//               lastRetryError: error.message,
//             });
//             saveState();
//           }
//           failedRetryProgress.failed += 1;
//           failedRetryProgress.latestErrors.unshift({
//             key,
//             invoiceNo: item?.invoiceNo || key,
//             error: error.message,
//             status: "FAILED",
//           });
//           failedRetryProgress.latestErrors =
//             failedRetryProgress.latestErrors.slice(0, 10);
//         } finally {
//           failedRetryProgress.processed += 1;
//         }
//       }

//       failedRetryProgress.status = "COMPLETED";
//     } catch (error) {
//       failedRetryProgress.status = "FAILED";
//       failedRetryProgress.latestErrors.unshift({
//         error: error.message,
//         status: "FAILED",
//       });
//       log(`Failed invoice retry run (${source}) failed:`, error.message);
//     } finally {
//       failedRetryProgress.completedAt = new Date().toISOString();
//       failedRetryRunning = false;
//     }
//   })();

//   return {
//     runId: failedRetryProgress.runId,
//     total: failedRetryProgress.total,
//   };
// }

// function getManualDateKey(value) {
//   const date = parseDate(value);
//   if (!date) {
//     return "";
//   }

//   return [
//     date.getUTCFullYear(),
//     String(date.getUTCMonth() + 1).padStart(2, "0"),
//     String(date.getUTCDate()).padStart(2, "0"),
//   ].join("-");
// }

// function getManualInvoicePreview(row, key) {
//   const documentType = getAccountingDocumentType(row);
//   const customerCode = normalize(
//     row.Customer ||
//       row.CustomerNumber ||
//       row.CustomerCode ||
//       ""
//   );
//   const profitCenter = getProfitCenter(row);
//   return {
//     key,
//     companyCode: getCompanyCode(row),
//     invoiceNo: getInvoiceNumber(row),
//     accountingDoc: getAccountingDoc(row),
//     documentType,
//     accountingDocumentType: documentType,
//     postingDate: row.PostingDate || row["Posting Date"] || "",
//     customer: customerCode,
//     customerCode,
//     client: getClientFromProfitCenter(profitCenter),
//     amount: getSAPAmount(
//       row.INVOICE_VALUE,
//       row.AmountInCompanyCodeCurrency,
//       row.TotalNotOvrdAmtInDspCrcy
//     ),
//     profitCenter,
//     pdfStatus: documentType === "RV" ? "Required on push" : "Not required",
//   };
// }

// function getManualFailedInvoiceRecord(item) {
//   const row = item.sapRow || {};
//   const profitCenter = getProfitCenter(row) || item.profitCenter || "";
//   const customerCode = normalize(
//     row.Customer ||
//       row.CustomerNumber ||
//       row.CustomerCode ||
//       item.customerCode ||
//       item.customer ||
//       ""
//   );

//   return {
//     id: item.queueId || item.id || item.key,
//     key: item.key,
//     companyCode:
//       getCompanyCode(row) ||
//       item.companyCode ||
//       String(item.key || "").split("|")[0],
//     invoiceNo: getInvoiceNumber(row) || item.invoiceNo || "",
//     accountingDoc: getAccountingDoc(row) || item.accountingDoc || "",
//     accountingDocumentType:
//       getAccountingDocumentType(row) ||
//       item.accountingDocumentType ||
//       item.documentType ||
//       "",
//     sapCreationDate:
//       row.AccountingDocumentCreationDate || item.sapCreationDate || "",
//     sapCreatedDate:
//       row.AccountingDocumentCreationDate || item.sapCreatedDate || "",
//     sapPostingDate:
//       row.PostingDate ||
//       row["Posting Date"] ||
//       item.sapPostingDate ||
//       item.postingDate ||
//       "",
//     customerCode,
//     client:
//       item.client || getClientFromProfitCenter(profitCenter),
//     profitCenter,
//     createdFrom: "MANUAL_RECONCILIATION",
//     retryBlocked:
//       Boolean(item.retryBlocked) ||
//       isInvoiceCreatedPdfFailure(item.error || ""),
//     retryCount: Number(item.retryCount) || 0,
//     lastRetryDate: item.lastRetryDate || null,
//     lastRetryStatus: item.lastRetryStatus || "",
//     lastRetryError: item.lastRetryError || "",
//   };
// }

// function getManualProgressResponse() {
//   const progress = manualReconciliation.progress;
//   const queue = progress
//     ? manualReconciliation.queue.filter(
//         (item) => item.runId === progress.runId
//       )
//     : [];
//   return {
//     progress,
//     failedInvoices: queue
//       .filter(
//         (item) =>
//           item.status === "FAILED" &&
//           state.failed[item.key] &&
//           !state.sent[item.key]
//       )
//       .map((item) => {
//         const failedItem = state.failed[item.key];
//         return {
//           key: item.key,
//           invoiceNo: failedItem.invoiceNo || item.invoiceNo,
//           accountingDoc: failedItem.accountingDoc || item.accountingDoc,
//           documentType:
//             failedItem.accountingDocumentType || item.documentType,
//           postingDate: failedItem.sapPostingDate || item.postingDate,
//           error: failedItem.error || item.error || "",
//         };
//       }),
//   };
// }

// function startManualReconciliation(items, source = "CHECK") {
//   if (manualReconciliation.progress?.status === "RUNNING") {
//     return null;
//   }

//   const runId = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
//   const startedAt = new Date().toISOString();
//   const runItems = items.map((item) => ({
//     ...item,
//     queueId: `${runId}-${Math.random().toString(36).slice(2, 8)}`,
//     runId,
//     source,
//     status: "QUEUED",
//     error: "",
//     createdAt: startedAt,
//     updatedAt: startedAt,
//   }));
//   manualReconciliation.queue.push(...runItems);
//   manualReconciliation.progress = {
//     runId,
//     source,
//     status: "RUNNING",
//     total: runItems.length,
//     processed: 0,
//     processing: 0,
//     succeeded: 0,
//     skipped: 0,
//     failed: 0,
//     currentInvoice: "",
//     latestErrors: [],
//     startedAt,
//     completedAt: null,
//   };
//   saveManualReconciliation();

//   void processManualReconciliationQueue(runId, runItems).catch((error) => {
//     log("Manual reconciliation process stopped unexpectedly:", error.message);
//     if (manualReconciliation.progress?.runId === runId) {
//       manualReconciliation.progress.status = "FAILED";
//       manualReconciliation.progress.processing = 0;
//       manualReconciliation.progress.currentInvoice = "";
//       manualReconciliation.progress.completedAt = new Date().toISOString();
//       manualReconciliation.progress.latestErrors.unshift({
//         error: error.message,
//         status: "FAILED",
//       });
//       manualReconciliation.progress.latestErrors =
//         manualReconciliation.progress.latestErrors.slice(0, 10);
//       try {
//         saveManualReconciliation();
//       } catch (saveError) {
//         log(
//           "Unable to persist failed manual reconciliation state:",
//           saveError.message
//         );
//       }
//     }
//   });
//   return { runId, total: runItems.length };
// }

// async function processManualReconciliationQueue(runId, items) {
//   const progress = manualReconciliation.progress;
//   if (!progress || progress.runId !== runId) {
//     return;
//   }

//   const manualDelayMinutes = Number(process.env.MANUAL_PUSH_DELAY_MINUTES || 0);
//   if (manualDelayMinutes > 0) await new Promise(r => setTimeout(r, manualDelayMinutes * 60 * 1000));

//   for (const item of items) {
//     progress.processing = 1;
//     progress.currentInvoice = item.invoiceNo || item.accountingDoc || item.key;
//     item.status = "PROCESSING";
//     item.updatedAt = new Date().toISOString();
//     saveManualReconciliation();

//     let lockAcquired = false;
//     try {
//       if (state.sent[item.key]) {
//         item.status = "SKIPPED";
//         item.error = "Already sent to INEBURA; duplicate prevented.";
//         progress.skipped += 1;
//       } else if (state.failed[item.key]) {
//         item.status = "SKIPPED";
//         item.error =
//           "Already recorded in Failed Invoices; use the shared retry control.";
//         progress.skipped += 1;
//       } else if (state.duplicates[item.key]) {
//         item.status = "SKIPPED";
//         item.error = "Already recorded as an INEBURA duplicate; sending was prevented.";
//         progress.skipped += 1;
//       } else if (
//         state.queue.some(
//           (queuedItem) =>
//             queuedItem.key === item.key &&
//             ["QUEUED", "PROCESSING"].includes(queuedItem.status)
//         )
//       ) {
//         item.status = "SKIPPED";
//         item.error = "Invoice is already in the automatic SAP queue.";
//         progress.skipped += 1;
//       } else if (!(lockAcquired = acquireInvoiceLock(item.key))) {
//         item.status = "SKIPPED";
//         item.error = "Another process is currently handling this invoice.";
//         progress.skipped += 1;
//       } else {
//         const row = item.sapRow;
//         // Validate Company Code before processing
// if (getCompanyCode(row) !== "1000") {
//   throw new Error(
//     `BLOCKED: Only Company Code 1000 is allowed. Found: ${
//       getCompanyCode(row) || "MISSING"
//     }`
//   );
// }

//         const documentType = getAccountingDocumentType(row);
//         if (!["RV", "DZ", "DR","DG"].includes(documentType)) {
//           throw new Error(
//             `Unsupported SAP document type "${documentType || "missing"}".`
//           );
//         }
//         if (
//           documentType === "RV" &&
//           !normalize(row.BillingDocumentType)
//         ) {
//           throw new Error("RV invoice has no SAP BillingDocumentType.");
//         }

//         const profitCenter = getProfitCenter(row);
//         if (!isAllowedProfitCenter(profitCenter)) {
//           throw new Error(
//             `Profit Center "${profitCenter || "missing"}" is not allowed.`
//           );
//         }

//         const payload = buildIneburaPayload(row);

// // Keep SAP currency for internal logging only.
// // Do not send unsupported SAP currency field names to INEBURA.
// const sapCurrency = normalize(
//   row.CompanyCodeCurrency || row.TransactionCurrency
// );

// log("SAP Company Code Currency:", sapCurrency || "MISSING");

//         const missingFields = validatePayload(payload);
//         if (missingFields.length) {
//           throw new Error(
//             `Required INEBURA fields missing: ${missingFields.join(", ")}`
//           );
//         }
//        if (!(payload[0].clientCode || payload[0].Client)) {
//           throw new Error(
//             `No INEBURA Client mapping for Profit Center "${profitCenter}".`
//           );
//         }

//         let pdfBuffer = null;
//         let billingDocument = "";
        

//         if (["RV", "DG"].includes(documentType)) {
//   const candidates = getBillingDocumentCandidates(row);

//   if (candidates.length === 0) {
//     throw new Error(
//       `Billing document / invoice number is missing; cannot fetch signed PDF for ${documentType}.`
//     );
//   }

//   // const pdfResult = await fetchBillingPdfFromCandidates(
//   //   candidates,
//   //   getAccountingDoc(row),
//   //   documentType
//   // );

//   const pdfResult = await fetchBillingPdfFromCandidates(
//   candidates,
//   getAccountingDoc(row),
//   documentType,
//   getInvoiceNumber(row)
// );


//   pdfBuffer = pdfResult.pdfBuffer;
//   billingDocument = pdfResult.billingDocument;

//   if (!Buffer.isBuffer(pdfBuffer) || pdfBuffer.length === 0) {
//     throw new Error(
//       `Signed SAP PDF is not available for ${documentType} invoice ${item.invoiceNo}.`
//     );
//   }

//   if (pdfBuffer.subarray(0, 4).toString("ascii") !== "%PDF") {
//     throw new Error(
//       `Invalid signed SAP PDF received for ${documentType} invoice ${item.invoiceNo}.`
//     );
//   }
// }

//         if (
//           state.sent[item.key] ||
//           state.failed[item.key] ||
//           state.duplicates[item.key]
//         ) {
//           item.status = "SKIPPED";
//           item.error = state.sent[item.key]
//             ? "Invoice was recorded in INEBURA during processing."
//             : state.failed[item.key]
//               ? "Invoice was recorded in Failed Invoices during processing."
//               : "Invoice was recorded as an INEBURA duplicate during processing.";
//           progress.skipped += 1;
//         } else {  
          
          
// const payloadRow = Array.isArray(payload)
//   ? payload[0]
//   : payload;

// log("========== INEBURA PRE-SEND CHECK ==========");

// log("SAP Accounting Document:", getAccountingDoc(row));

// log("INEBURA Document Number:",
//   payloadRow?.["Document Number"] || "NOT MAPPED"
// );

// log("SAP Invoice Number:", getInvoiceNumber(row));

// log("INEBURA Invoice Number:",
//   payloadRow?.["Invoice No"] || "NOT MAPPED"
// );

// log("SAP Billing Document:", billingDocument || "NOT FOUND");

// log("PDF Attached:", Boolean(pdfBuffer));

// log("PDF Size:", pdfBuffer?.length || 0);

// log("PDF Header:",
//   pdfBuffer
//     ? pdfBuffer.subarray(0, 4).toString("ascii")
//     : "NO PDF"
// );

// log("Transaction Currency:",
//   payloadRow?.TransactionCurrency || "MISSING"
// );

// log("============================================");


//  const ineburaResponse = await sendIneburaInvoiceWithPdf({
//             payload,
//             pdfBuffer,
//             invoiceNo: getInvoiceNumber(row),
//           });

//           const invoiceNo = getInvoiceNumber(row);
//           const accountingDoc = getAccountingDoc(row);
//           state.sent[item.key] = {
//             key: item.key,
//             invoiceNo,
//             accountingDoc,
//             sapCreationDate: row.AccountingDocumentCreationDate || "",
//             sapCreatedDate: row.AccountingDocumentCreationDate || "",
//             sapPostingDate: row.PostingDate || row["Posting Date"] || "",
//             customerCode: payload[0]?.["Customer Code"] || "",
//             client: payload[0]?.Client || "",
//             profitCenter: profitCenter || payload[0]?.["Profit Center"] || "",
//             accountingDocumentType: documentType,
//             signedPdfSent: Boolean(pdfBuffer),
//             pdfSource: pdfBuffer ? "SAP_GOS_ATTACHMENT" : "",
//             billingDocument,
//             sentAt: new Date().toISOString(),
//             failedAt: "",
//             retryCount: 0,
//             lastRetryDate: "",
//             lastRetryStatus: "",
//             lastRetryError: "",
//             ineburaResponse,
//           };
//           delete state.duplicates[item.key];
//           delete state.failed[item.key];
//           saveState();
//           item.status = "SENT";
//           item.signedPdfSent = Boolean(pdfBuffer);
//           item.updatedAt = new Date().toISOString();
//           progress.succeeded += 1;
//         }
//       }
//     } catch (error) {
//       item.error = error.message || "Manual invoice processing failed.";
//       item.retryBlocked = Boolean(error.submissionUncertain);
//       item.updatedAt = new Date().toISOString();

//       if (state.sent[item.key]) {
//         item.status = "SKIPPED";
//         item.error = "Already sent to INEBURA; no failed record was created.";
//         progress.skipped += 1;
//       } else if (state.failed[item.key]) {
//         item.status = "SKIPPED";
//         item.error =
//           "Already recorded in Failed Invoices; duplicate failure was not created.";
//         progress.skipped += 1;
//       } else if (state.duplicates[item.key]) {
//         item.status = "SKIPPED";
//         item.error = "Already recorded as an INEBURA duplicate; no failed record was created.";
//         progress.skipped += 1;
//       } else {
//         item.status = "FAILED";
//         item.failedAt = item.updatedAt;
//         state.failed[item.key] = createFailedInvoiceHistory(
//           getManualFailedInvoiceRecord(item),
//           item.error,
//           item.failedAt
//         );
//         saveState();
//         progress.failed += 1;
//         progress.latestErrors.unshift({
//           key: item.key,
//           invoiceNo: item.invoiceNo,
//           error: item.error,
//           status: "FAILED",
//         });
//         progress.latestErrors = progress.latestErrors.slice(0, 10);
//         log(
//           `Manual reconciliation failed for ${item.invoiceNo || item.key}:`,
//           item.error
//         );
//       }
//     } finally {
//       if (lockAcquired) {
//         releaseInvoiceLock(item.key);
//       }
//       progress.processed += 1;
//       progress.processing = 0;
//       progress.currentInvoice = "";
//       item.updatedAt = new Date().toISOString();
//       saveManualReconciliation();
//     }
//   }

//   progress.status = "COMPLETED";
//   progress.completedAt = new Date().toISOString();
//   progress.processing = 0;
//   progress.currentInvoice = "";
//   saveManualReconciliation();
// }


// //

// /* =========================================================
//    MISSING INVOICE AUTOMATION - 12 AM / 12 PM IST
// ========================================================= */

// let missingInvoiceJobRunning = false;
// let missingCboPendingCount = 0;
// let missingSaveCounter = 0;

// function addMissingInvoiceDays(dateKey, days) {
//   const date = new Date(`${dateKey}T00:00:00.000Z`);
//   date.setUTCDate(date.getUTCDate() + days);
//   return date.toISOString().slice(0, 10);
// }

// function getMissingInvoiceDateRange(runType, now = new Date()) {
//   const today = getIndiaDateKey(now);
//   const targetDate =
//     runType === "MIDNIGHT"
//       ? addMissingInvoiceDays(today, -1)
//       : today;

//   if (!missingInvoiceJobState.initialScanCompleted) {
//     return {
//       fromDate: addMissingInvoiceDays(targetDate, -29),
//       toDate: targetDate,
//       mode: "INITIAL_30_DAY",
//       hasWork: true,
//     };
//   }

//   if (runType === "RECOVERY") {
//     return {
//       fromDate: addMissingInvoiceDays(today, -29),
//       toDate: today,
//       mode: "RECOVERY_30_DAY",
//       hasWork: true,
//     };
//   }

//   const lastDate = missingInvoiceJobState.lastSuccessfulFullDate;
//   const fromDate = lastDate
//     ? addMissingInvoiceDays(lastDate, 1)
//     : targetDate;

//   if (fromDate > targetDate) {
//     return {
//       fromDate,
//       toDate: targetDate,
//       mode: "NO_NEW_DATE",
//       hasWork: false,
//     };
//   }

//   return {
//     fromDate,
//     toDate: targetDate,
//     mode: "INCREMENTAL",
//     hasWork: true,
//   };
// }

// function createMissingInvoiceItem(row, now = new Date()) {
//   const profitCenter = getProfitCenter(row);
//   const timestamp = now.toISOString();

//   return {
//     id: `missing-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
//     key: makeInvoiceKey(row),
//     companyCode: getCompanyCode(row),
//     accountingDoc: getAccountingDoc(row),
//     invoiceNo: getInvoiceNumber(row),
//     documentReferenceID: normalize(row.DocumentReferenceID),
//     assignmentReference: normalize(row.AssignmentReference),
//     referenceDocument: normalize(row.ReferenceDocument),
//     profitCenter,
//     customerCode: normalize(
//       row.Customer || row.CustomerNumber || row.CustomerCode
//     ),
//     client: getClientFromProfitCenter(profitCenter),
//     accountingDocumentType: getAccountingDocumentType(row),
//     sapCreationDate: row.AccountingDocumentCreationDate || "",
//     sapPostingDate: row.PostingDate || row["Posting Date"] || "",
//     queuedAt: timestamp,
//     processAfter: timestamp,
//     createdFrom: "MISSING_INVOICE_AUTOMATION",
//   };
// }

// function getMissingInvoiceRunState(runType) {
//   return missingInvoiceJobState[
//     runType === "MIDNIGHT"
//       ? "midnightRun"
//       : runType === "NOON"
//         ? "noonRun"
//         : "recoveryRun"
//   ];
// }

// function setMissingInvoiceResult(key, result) {
//   missingInvoiceJobState.invoiceResults[key] = { ...result, updatedAt: new Date().toISOString() };
//   const critical = ["SUBMISSION_PENDING", "UNCERTAIN"].includes(result.status);
//   missingSaveCounter += 1;
//   if (critical || missingSaveCounter % 25 === 0) saveMissingInvoiceJobState();
// }

// async function syncMissingInvoiceResultToCbo(
//   status,
//   item,
//   history = {}
// ) {
//   if (String(process.env.CBO_WRITES_ENABLED).toLowerCase() !== "true") return true;
//   const updated = await syncInvoiceFinalStatusToCbo(status, item, history);
//   if (!updated) {
//     missingCboPendingCount += 1;
//     log(`[MISSING] CBO ${status} update failed for ${item.key}; will retry on next run.`);
//   }
//   return updated;
// }

// async function persistMissingInvoiceFailure(item, error) {
//   const failedAt = new Date().toISOString();
//   const errorMessage = error.message || String(error);

//   const failed = createFailedInvoiceHistory(
//     item,
//     errorMessage,
//     failedAt
//   );

//   // Do not automatically retry uncertain INEBURA submissions.
//   failed.retryBlocked = Boolean(error.submissionUncertain);

//   // Save definite failures in the existing 11 PM retry history.
//   if (!error.submissionUncertain) {
//     state.failed[item.key] = failed;
//     saveState();
//   }

//   // Keep the independent missing-invoice job history.
//   setMissingInvoiceResult(item.key, {
//     status: error.submissionUncertain ? "UNCERTAIN" : "FAILED",
//     item,
//     history: failed,
//     error: errorMessage,
//     failedAt,
//   });

//   return failed;
// }

// async function submitMissingInvoice(row, allSapRows) {
//   const item = createMissingInvoiceItem(row);
//   const key = item.key;
//   let latestRow;
//   let payload;
//   let pdfBuffer = null;
//   let billingDocument = "";

//   if (item.companyCode !== "1000") {
//     throw new Error(
//       `Only Company Code 1000 is allowed. Found: ${item.companyCode || "MISSING"}.`
//     );
//   }
//   if (!isAllowedProfitCenter(item.profitCenter)) {
//     throw new Error(
//       `Profit Center "${item.profitCenter || "MISSING"}" is not enabled for invoice processing.`
//     );
//   }

//   latestRow = row;
//   const documentType = getAccountingDocumentType(latestRow);
//   if (!INVOICE_DOCUMENT_TYPES.has(documentType)) {
//     throw new Error(
//       `SAP document type "${documentType || "missing"}" is not supported.`
//     );
//   }
//   if (documentType === "RV" && !normalize(latestRow.BillingDocumentType)) {
//     throw new Error("RV invoice has no SAP BillingDocumentType.");
//   }
//   if (["RV", "DG"].includes(documentType)) {
//     validateFourReferenceMatch(latestRow, item);
//   } else if (
//     makeInvoiceKey(latestRow) !== key ||
//     getAccountingDoc(latestRow) !== item.accountingDoc ||
//     getInvoiceNumber(latestRow) !== item.invoiceNo
//   ) {
//     throw new Error(
//       "SAP Accounting Document or Invoice Number does not match the selected invoice."
//     );
//   }

//   payload = buildIneburaPayload(latestRow);
//   const missingFields = validatePayload(payload);
//   if (missingFields.length) {
//     throw new Error(
//       `Required INEBURA fields missing: ${missingFields.join(", ")}`
//     );
//   }

//   const payloadRow = Array.isArray(payload) ? payload[0] : payload;
//   if (!(payloadRow?.clientCode || payloadRow?.Client)) {
//     throw new Error(
//       `No INEBURA Client mapping for Profit Center "${getProfitCenter(latestRow)}".`
//     );
//   }
//   if (
//     documentType !== "DZ" &&
//     (
//       normalize(payloadRow["Document Number"]) !== getAccountingDoc(latestRow) ||
//       normalize(payloadRow["Invoice No"]) !== getInvoiceNumber(latestRow)
//     )
//   ) {
//     throw new Error(
//       "INEBURA payload Accounting Document or Invoice Number does not match SAP."
//     );
//   }

//   const billingDocumentCandidates = getBillingDocumentCandidates(latestRow);
//   if (["RV", "DG"].includes(documentType)) {
//     if (!billingDocumentCandidates.length) {
//       throw new Error(
//         `Billing document reference is missing; cannot retrieve signed PDF for ${documentType}.`
//       );
//     }

//     const pdfResult = await fetchBillingPdfFromCandidates(
//       billingDocumentCandidates,
//       getAccountingDoc(latestRow),
//       documentType,
//       getInvoiceNumber(latestRow)
//     );
//     pdfBuffer = pdfResult.pdfBuffer;
//     billingDocument = pdfResult.billingDocument;

//     if (!Buffer.isBuffer(pdfBuffer) || !pdfBuffer.length) {
//       throw new Error(
//         `Signed SAP PDF is not available for ${documentType} invoice ${item.invoiceNo}.`
//       );
//     }
//     if (pdfBuffer.subarray(0, 4).toString("ascii") !== "%PDF") {
//       throw new Error(
//         `Invalid signed SAP PDF received for ${documentType} invoice ${item.invoiceNo}.`
//       );
//     }
//     await verifyPdfIdentity(
//       pdfBuffer,
//       getInvoiceNumber(latestRow),
//       billingDocument
//     );
//   }

//   const postStartedAt = new Date().toISOString();
//   setMissingInvoiceResult(key, {
//     status: "SUBMISSION_PENDING",
//     item,
//     postStartedAt,
//   });

//   let ineburaResponse;
//   try {
//     ineburaResponse = await sendIneburaInvoiceWithPdf({
//       payload,
//       pdfBuffer,
//       invoiceNo: getInvoiceNumber(latestRow),
//     });
//   } catch (error) {
//     if (error.submissionUncertain) {
//       try {
//         setMissingInvoiceResult(key, {
//           status: "UNCERTAIN",
//           item,
//           postStartedAt,
//           error: error.message,
//           uncertainAt: new Date().toISOString(),
//         });
//       } catch (journalError) {
//         log(
//           `[MISSING] Could not persist uncertain POST result for ${key}; durable SUBMISSION_PENDING state remains:`,
//           journalError.message
//         );
//       }
//       return { status: "UNCERTAIN", item, error: error.message };
//     }

//     if (isIneburaDuplicateRejection(error.message)) {
//       const duplicateAt = new Date().toISOString();
//       const duplicate = {
//         ...item,
//         status: "DUPLICATE",
//         error: error.message,
//         duplicateAt,
//       };
//       state.duplicates[key] = duplicate;
//       delete state.failed[key];
//       saveState();
//       try {
//         setMissingInvoiceResult(key, {
//           status: "DUPLICATE",
//           item,
//           history: duplicate,
//           duplicateAt,
//         });
//       } catch (journalError) {
//         log(
//           `[MISSING] Could not persist duplicate result for ${key}; local duplicate history is saved:`,
//           journalError.message
//         );
//       }
//       return { status: "DUPLICATE", item, history: duplicate };
//     }

//     const failed = await persistMissingInvoiceFailure(item, error);
//     return { status: "FAILED", item, error: failed.error };
//   }

//   const sentAt = new Date().toISOString();
//   const sent = {
//     key,
//     invoiceNo: getInvoiceNumber(latestRow),
//     accountingDoc: getAccountingDoc(latestRow),
//     sapCreationDate: latestRow.AccountingDocumentCreationDate || "",
//     sapCreatedDate: latestRow.AccountingDocumentCreationDate || "",
//     sapPostingDate: latestRow.PostingDate || latestRow["Posting Date"] || "",
//     customerCode: payloadRow["Customer Code"] || item.customerCode || "",
//     client: payloadRow.Client || payloadRow.clientCode || item.client || "",
//     profitCenter: getProfitCenter(latestRow),
//     accountingDocumentType: documentType,
//     signedPdfSent: Boolean(pdfBuffer),
//     pdfSource: pdfBuffer ? "SAP_GOS_ATTACHMENT" : "",
//     billingDocument,
//     sentAt,
//     failedAt: "",
//     retryCount: 0,
//     lastRetryDate: "",
//     lastRetryStatus: "",
//     lastRetryError: "",
//     ineburaResponse,
//   };
//   state.sent[key] = sent;
//   delete state.failed[key];
//   delete state.duplicates[key];
//   try {
//     saveState();
//     setMissingInvoiceResult(key, {
//       status: "SENT",
//       item,
//       history: sent,
//       sentAt,
//     });
//     return { status: "SENT", item, history: sent };
//   } catch (error) {
//     log(
//       `[MISSING] INEBURA accepted ${key}, but local success tracking failed:`,
//       error.message
//     );
//     try {
//       setMissingInvoiceResult(key, {
//         status: "UNCERTAIN",
//         item,
//         postStartedAt,
//         error:
//           "INEBURA returned success, but local SENT tracking could not be fully persisted. Automatic resend is blocked.",
//         uncertainAt: new Date().toISOString(),
//       });
//     } catch (journalError) {
//       log(
//         `[MISSING] Could not persist post-success uncertainty for ${key}; durable SUBMISSION_PENDING state remains:`,
//         journalError.message
//       );
//     }
//     return {
//       status: "UNCERTAIN",
//       item,
//       error: "INEBURA accepted the request but local success tracking failed.",
//     };
//   }
// }



// // async function checkMissingInvoicesAgainstCbo(runType) {
// //   if (missingInvoiceJobRunning) {
// //     throw new Error("[MISSING] Another missing-invoice run is already active.");
// //   }

// //   if (String(process.env.CBO_WRITES_ENABLED).toLowerCase() !== "true") {
// //   throw new Error(
// //     "[MISSING] CBO_WRITES_ENABLED must be true. " +
// //     "Missing-invoice processing stopped before any INEBURA submission."
// //   );
// // }

// //   // missingInvoiceJobRunning = true;
// //   // missingCboPendingCount = 0;
// //   // const maxPerRun = Number(process.env.MISSING_MAX_PER_RUN || 5);
// //   // let submittedThisRun = 0;

// //   missingInvoiceJobRunning = true;
// // missingCboPendingCount = 0;

// // const maxPerRun = Number(
// //   process.env.MISSING_MAX_PER_RUN || 0
// // );

// // // const maxRuntimeMs = Number(
// // //   process.env.MISSING_JOB_MAX_RUNTIME_MS || 7200000
// // // );

// // // const deadlineAt = Date.now() + maxRuntimeMs;

// // const maxRuntimeMs = Number(
// //   process.env.MISSING_JOB_MAX_RUNTIME_MS || 7200000
// // );

// // // Fixed execution deadline based on India Standard Time
// // const indiaDate = getIndiaDateKey(new Date());

// // let deadlineAt;

// // // if (runType === "MIDNIGHT") {
// // //   // Stop starting new submissions at 02:00 AM IST
// // //   deadlineAt =
// // //     Date.parse(`${indiaDate}T00:00:00.000Z`) +
// // //     (20 * 60 + 30) * 60 * 1000;
// // if (runType === "MIDNIGHT") {
// //   // TEST: Stop new submissions at 11:30 AM IST
// //   deadlineAt =
// //     Date.parse(`${indiaDate}T00:00:00.000Z`) +
// //     (6 * 60) * 60 * 1000;

// // } else if (runType === "NOON") {
// //   // Stop starting new submissions at 02:00 PM IST
// //   deadlineAt =
// //     Date.parse(`${indiaDate}T00:00:00.000Z`) +
// //     (8 * 60 + 30) * 60 * 1000;

// // } else {
// //   // Weekly recovery
// //   deadlineAt = Date.now() + maxRuntimeMs;
// // }


// // let submittedThisRun = 0;
// // let processedInvoiceCount = 0;
// // let deadlineReached = false;

// //   const runState = getMissingInvoiceRunState(runType);
// //   const startedAt = new Date().toISOString();
// //   Object.assign(runState, {
// //     status: "RUNNING",
// //     startedAt,
// //     completedAt: null,
// //     error: null,
// //     summary: null,
// //   });
// //   saveMissingInvoiceJobState();

// //   const counts = {
// //     sapInvoiceCount: 0,
// //     cboRecordCount: 0,
// //     matchedCount: 0,
// //     sentCount: 0,
// //     failedCount: 0,
// //     duplicateCount: 0,
// //     uncertainCount: 0,
// //     localFinalCount: 0,
// //     deferredCount: 0,
// //     cboPendingCount: 0,
// //   };

// //   try {
// //     const { fromDate, toDate, mode, hasWork } =
// //       getMissingInvoiceDateRange(runType);
// //     const summary = {
// //       runType,
// //       mode,
// //       fromDate,
// //       toDate,
// //       ...counts,
// //     };
// //     runState.summary = summary;

// //     if (!hasWork) {
// //       runState.status = "COMPLETED";
// //       runState.completedAt = new Date().toISOString();
// //       saveMissingInvoiceJobState();
// //       return summary;
// //     }

// //     log("[MISSING] Starting SAP/CBO processing", {
// //       runType,
// //       mode,
// //       fromDate,
// //       toDate,
// //     });

// //     const [rvDrRows, dzRows, dgRows] = await Promise.all([
// //       fetchHistoricalAgingRows(toDate),
// //       fetchHistoricalDZAgingRows(fromDate, toDate),
// //       fetchHistoricalDGAgingRows(fromDate, toDate),
// //     ]);
// //     const allSapRows = [...rvDrRows, ...dzRows, ...dgRows];
// //     const sapInvoices = new Map();

// //     for (const row of allSapRows) {
// //       const type = getAccountingDocumentType(row);
// //       if (!INVOICE_DOCUMENT_TYPES.has(type)) continue;
// //       if (getCompanyCode(row) !== "1000") continue;

// //       const invoiceDate = getManualDateKey(getInvoiceEligibilityDate(row));
// //       if (!invoiceDate || invoiceDate < fromDate || invoiceDate > toDate) {
// //         continue;
// //       }

// //       const key = makeInvoiceKey(row);
// //       if (!getInvoiceNumber(row) || !getAccountingDoc(row) || key === "||") {
// //         throw new Error(
// //           `SAP invoice identity is incomplete for document ${getAccountingDoc(row) || "(missing)"}.`
// //         );
// //       }
// //       if (!sapInvoices.has(key)) sapInvoices.set(key, row);
// //     }
// //     counts.sapInvoiceCount = sapInvoices.size;

// //     const cboKeys = new Set();
// //     for await (const record of cboStorage.readRecords({ query: { $select: "InvoiceKey" } })) {
// //       counts.cboRecordCount++;
// //       const key = String(record.InvoiceKey || "").trim();
// //       if (key) cboKeys.add(key);
// //     }
// //     if (counts.cboRecordCount === 0 && sapInvoices.size > 0 &&
// //         String(process.env.MISSING_ALLOW_EMPTY_CBO).toLowerCase() !== "true") {
// //       throw new Error("CBO returned 0 records. Run aborted to avoid pushing every SAP invoice. " +
// //         "Check CBO write/read. Set MISSING_ALLOW_EMPTY_CBO=true only for a first test.");
// //     }

// //     for (const [key, row] of sapInvoices) {

// //   // Stop starting new invoice operations after 2 hours
// //   if (Date.now() >= deadlineAt) {

// //     deadlineReached = true;

// //     const remaining =
// //       sapInvoices.size - processedInvoiceCount;

// //     counts.deferredCount += remaining;

// //     log(
// //       `[MISSING] ${runType} maximum runtime reached. ` +
// //       `${remaining} invoices deferred.`
// //     );

// //     break;
// //   }

// //   processedInvoiceCount++;

// //   await new Promise((resolve) => setImmediate(resolve));

// //   if (cboKeys.has(key)) {
// //         counts.matchedCount++;
// //         continue;
// //       }

// //       const previousResult = missingInvoiceJobState.invoiceResults[key];
// //       const item =
// //         previousResult?.item || createMissingInvoiceItem(row);
// //       const localFinal = state.sent[key]
// //         ? { status: "SENT", history: state.sent[key] }
// //         : state.duplicates[key]
// //           ? { status: "DUPLICATE", history: state.duplicates[key] }
// //           : state.failed[key]
// //             ? { status: "FAILED", history: state.failed[key] }
// //             : null;

// //       if (
// //         previousResult?.status === "SUBMISSION_PENDING" ||
// //         previousResult?.status === "UNCERTAIN"
// //       ) {
// //         if (previousResult.status === "SUBMISSION_PENDING" && localFinal) {
// //           setMissingInvoiceResult(key, {
// //             status: localFinal.status,
// //             item,
// //             history: localFinal.history,
// //             recoveredAt: new Date().toISOString(),
// //           });
// //           await syncMissingInvoiceResultToCbo(
// //             localFinal.status,
// //             item,
// //             localFinal.history
// //           );
// //           counts.localFinalCount++;
// //           continue;
// //         }
// //         if (previousResult.status === "SUBMISSION_PENDING") {
// //           setMissingInvoiceResult(key, {
// //             ...previousResult,
// //             status: "UNCERTAIN",
// //             uncertainAt: new Date().toISOString(),
// //             error:
// //               "The server restarted while the INEBURA POST outcome was unknown. Automatic resend is blocked.",
// //           });
// //         }
// //         counts.uncertainCount++;
// //         continue;
// //       }

// //       if (
// //         ["SENT", "FAILED", "DUPLICATE"].includes(previousResult?.status)
// //       ) {
// //         await syncMissingInvoiceResultToCbo(
// //           previousResult.status,
// //           item,
// //           previousResult.history || {}
// //         );
// //         counts.localFinalCount++;
// //         continue;
// //       }

// //       if (localFinal) {
// //         await syncMissingInvoiceResultToCbo(
// //           localFinal.status,
// //           item,
// //           localFinal.history
// //         );
// //         counts.localFinalCount++;
// //         continue;
// //       }

// //       const activeQueueItem = state.queue.find(
// //         (queueItem) =>
// //           queueItem.key === key &&
// //           ["QUEUED", "PROCESSING"].includes(queueItem.status)
// //       );
// //       const activeManualItem = manualReconciliation.queue.some(
// //         (manualItem) =>
// //           manualItem.key === key &&
// //           ["QUEUED", "PROCESSING"].includes(manualItem.status)
// //       );
// //       if (
// //         activeQueueItem ||
// //         activeManualItem ||
// //         activeInvoiceLocks.has(key)
// //       ) {
// //         counts.deferredCount++;
// //         continue;
// //       }

// //       if (maxPerRun > 0 && submittedThisRun >= maxPerRun) {
// //   counts.deferredCount++;
// //   continue;
// // }
// //       if (!acquireInvoiceLock(key)) {
// //         counts.deferredCount++;
// //         continue;
// //       }

// //       try {
// //         let result;
// //         try {
// //           result = await submitMissingInvoice(row, allSapRows);
// //         } catch (error) {
// //           const failedItem = createMissingInvoiceItem(row);
// //           const failed = await persistMissingInvoiceFailure(
// //             failedItem,
// //             error
// //           );
// //           result = {
// //             status: "FAILED",
// //             item: failedItem,
// //             history: failed,
// //             error: failed.error,
// //           };
// //           log(
// //             `[MISSING] Invoice processing failed for ${key}:`,
// //             error.message
// //           );
// //         }
// //         submittedThisRun++;

// //         const finalResult =
// //           missingInvoiceJobState.invoiceResults[key];
// //         if (["SENT", "FAILED", "DUPLICATE"].includes(result.status)) {
// //           await syncMissingInvoiceResultToCbo(
// //             result.status,
// //             result.item,
// //             result.history || finalResult?.history || {}
// //           );
// //         }

// //         if (result.status === "SENT") counts.sentCount++;
// //         else if (result.status === "FAILED") counts.failedCount++;
// //         else if (result.status === "DUPLICATE") counts.duplicateCount++;
// //         else if (result.status === "UNCERTAIN") counts.uncertainCount++;
// //         summary.sentCount = counts.sentCount;
// //         summary.failedCount = counts.failedCount;
// //         summary.duplicateCount = counts.duplicateCount;
// //         summary.uncertainCount = counts.uncertainCount;
// //       } finally {
// //         releaseInvoiceLock(key);
// //       }
// //     }

// //     counts.cboPendingCount = missingCboPendingCount;

// // summary.deadlineReached = deadlineReached;

// // Object.assign(summary, counts);
// //     runState.summary = summary;
// //     const cleanRun = counts.deferredCount === 0 && counts.uncertainCount === 0;
// //     const yesterday = addMissingInvoiceDays(getIndiaDateKey(new Date()), -1);
// //     const cursorDate = toDate < yesterday ? toDate : yesterday;
// //     const lastDone = missingInvoiceJobState.lastSuccessfulFullDate;
// //     if (cleanRun && (mode === "INITIAL_30_DAY" || mode === "INCREMENTAL")) {
// //       if (!lastDone || cursorDate > lastDone) missingInvoiceJobState.lastSuccessfulFullDate = cursorDate;
// //       if (mode === "INITIAL_30_DAY") missingInvoiceJobState.initialScanCompleted = true;
// //     }
// //     if (runType === "RECOVERY") missingInvoiceJobState.lastRecoveryAt = new Date().toISOString();
// //     runState.status =
// //       counts.failedCount > 0 || counts.deferredCount > 0 ||
// //       counts.uncertainCount > 0 || counts.cboPendingCount > 0
// //         ? "COMPLETED_WITH_WARNINGS" : "COMPLETED";
// //     runState.completedAt = new Date().toISOString();
// //     runState.error = null;
// //     saveMissingInvoiceJobState();
// //     log("[MISSING] Processing completed", summary);
// //     return summary;
// //   } catch (error) {
// //     runState.status = "FAILED";
// //     runState.completedAt = new Date().toISOString();
// //     runState.error = error.message || String(error);
// //     runState.summary = { ...runState.summary, ...counts };
// //     saveMissingInvoiceJobState();
// //     log(`[MISSING] ${runType} run failed:`, runState.error);
// //     throw error;
// //   } finally {
// //     missingInvoiceJobRunning = false;
// //   }
// // }

// async function checkMissingInvoicesAgainstCbo(runType) {
//   if (missingInvoiceJobRunning) {
//     throw new Error("[MISSING] Another missing-invoice run is already active.");
//   }

//   if (String(process.env.CBO_WRITES_ENABLED).toLowerCase() !== "true") {
//   throw new Error(
//     "[MISSING] CBO_WRITES_ENABLED must be true. " +
//     "Missing-invoice processing stopped before any INEBURA submission."
//   );
// }

//   missingInvoiceJobRunning = true;
//   missingCboPendingCount = 0;

// const maxPerRun = Number(
//   process.env.MISSING_MAX_PER_RUN || 0
// );

// // const maxRuntimeMs = Number(
// //   process.env.MISSING_JOB_MAX_RUNTIME_MS || 7200000
// // );

// // const deadlineAt = Date.now() + maxRuntimeMs;

// const maxRuntimeMs = Number(
//   process.env.MISSING_JOB_MAX_RUNTIME_MS || 7200000
// );

// // Fixed execution deadline based on India Standard Time
// const indiaDate = getIndiaDateKey(new Date());

// let deadlineAt;
// // this is 12 AM IST, which is 6:30 PM UTC of the previous day
// if (runType === "MIDNIGHT") {
//   // Stop starting new submissions at 02:00 AM IST
//   deadlineAt =
//     Date.parse(`${indiaDate}T00:00:00.000Z`) +
//     (20 * 60 + 30) * 60 * 1000;


// // this is a test to stop new submissions at 11:30 AM IST
// // if (runType === "MIDNIGHT") {
// //   // TEST: Stop new submissions at 11:30 AM IST
// //   deadlineAt =
// //     Date.parse(`${indiaDate}T00:00:00.000Z`) +
// //     (6 * 60) * 60 * 1000;

// } else if (runType === "NOON") {
//   // Stop starting new submissions at 02:00 PM IST
//   deadlineAt =
//     Date.parse(`${indiaDate}T00:00:00.000Z`) +
//     (8 * 60 + 30) * 60 * 1000;

// } else {
//   // Weekly recovery
//   deadlineAt = Date.now() + maxRuntimeMs;
// }


// let enqueuedThisRun = 0;
// let processedInvoiceCount = 0;
// let deadlineReached = false;

//   const runState = getMissingInvoiceRunState(runType);
//   const startedAt = new Date().toISOString();
//   Object.assign(runState, {
//     status: "RUNNING",
//     startedAt,
//     completedAt: null,
//     error: null,
//     summary: null,
//   });
//   saveMissingInvoiceJobState();

//   const counts = {
//     sapInvoiceCount: 0,
//     cboRecordCount: 0,
//     matchedCount: 0,
//     queuedCount: 0,
//     sentCount: 0,
//     failedCount: 0,
//     duplicateCount: 0,
//     uncertainCount: 0,
//     localFinalCount: 0,
//     deferredCount: 0,
//     cboPendingCount: 0,
//   };

//   try {
//     const { fromDate, toDate, mode, hasWork } =
//       getMissingInvoiceDateRange(runType);
//     const summary = {
//       runType,
//       mode,
//       fromDate,
//       toDate,
//       ...counts,
//     };
//     runState.summary = summary;

//     if (!hasWork) {
//       runState.status = "COMPLETED";
//       runState.completedAt = new Date().toISOString();
//       saveMissingInvoiceJobState();
//       return summary;
//     }

//     log("[MISSING] Starting SAP/CBO processing", {
//       runType,
//       mode,
//       fromDate,
//       toDate,
//     });

//     const [rvDrRows, dzRows, dgRows] = await Promise.all([
//       fetchHistoricalAgingRows(toDate),
//       fetchHistoricalDZAgingRows(fromDate, toDate),
//       fetchHistoricalDGAgingRows(fromDate, toDate),
//     ]);
//     const allSapRows = [...rvDrRows, ...dzRows, ...dgRows];
//     const sapInvoices = new Map();

//     for (const row of allSapRows) {
//       const type = getAccountingDocumentType(row);
//       if (!INVOICE_DOCUMENT_TYPES.has(type)) continue;
//       if (getCompanyCode(row) !== "1000") continue;

//       const invoiceDate = getManualDateKey(getInvoiceEligibilityDate(row));
//       if (!invoiceDate || invoiceDate < fromDate || invoiceDate > toDate) {
//         continue;
//       }

//       const key = makeInvoiceKey(row);
//       if (!getInvoiceNumber(row) || !getAccountingDoc(row) || key === "||") {
//         throw new Error(
//           `SAP invoice identity is incomplete for document ${getAccountingDoc(row) || "(missing)"}.`
//         );
//       }
//       if (!sapInvoices.has(key)) sapInvoices.set(key, row);
//     }
//     counts.sapInvoiceCount = sapInvoices.size;

//     const cboKeys = new Set();
//     for await (const record of cboStorage.readRecords({ query: { $select: "InvoiceKey" } })) {
//       counts.cboRecordCount++;
//       const key = String(record.InvoiceKey || "").trim();
//       if (key) cboKeys.add(key);
//     }
//     if (counts.cboRecordCount === 0 && sapInvoices.size > 0 &&
//         String(process.env.MISSING_ALLOW_EMPTY_CBO).toLowerCase() !== "true") {
//       throw new Error("CBO returned 0 records. Run aborted to avoid pushing every SAP invoice. " +
//         "Check CBO write/read. Set MISSING_ALLOW_EMPTY_CBO=true only for a first test.");
//     }

//     for (const [key, row] of sapInvoices) {

//   // Stop starting new invoice operations after 2 hours
//   if (Date.now() >= deadlineAt) {

//     deadlineReached = true;

//     const remaining =
//       sapInvoices.size - processedInvoiceCount;

//     counts.deferredCount += remaining;

//     log(
//       `[MISSING] ${runType} maximum runtime reached. ` +
//       `${remaining} invoices deferred.`
//     );

//     break;
//   }

//   processedInvoiceCount++;

//   await new Promise((resolve) => setImmediate(resolve));

//   if (cboKeys.has(key)) {
//         counts.matchedCount++;
//         continue;
//       }

//       const previousResult = missingInvoiceJobState.invoiceResults[key];
//       const item =
//         previousResult?.item || createMissingInvoiceItem(row);
//       const localFinal = state.sent[key]
//         ? { status: "SENT", history: state.sent[key] }
//         : state.duplicates[key]
//           ? { status: "DUPLICATE", history: state.duplicates[key] }
//           : state.failed[key]
//             ? { status: "FAILED", history: state.failed[key] }
//             : null;

//       if (
//         previousResult?.status === "SUBMISSION_PENDING" ||
//         previousResult?.status === "UNCERTAIN"
//       ) {
//         if (previousResult.status === "SUBMISSION_PENDING" && localFinal) {
//           setMissingInvoiceResult(key, {
//             status: localFinal.status,
//             item,
//             history: localFinal.history,
//             recoveredAt: new Date().toISOString(),
//           });
//           await syncMissingInvoiceResultToCbo(
//             localFinal.status,
//             item,
//             localFinal.history
//           );
//           counts.localFinalCount++;
//           continue;
//         }
//         if (previousResult.status === "SUBMISSION_PENDING") {
//           setMissingInvoiceResult(key, {
//             ...previousResult,
//             status: "UNCERTAIN",
//             uncertainAt: new Date().toISOString(),
//             error:
//               "The server restarted while the INEBURA POST outcome was unknown. Automatic resend is blocked.",
//           });
//         }
//         counts.uncertainCount++;
//         continue;
//       }

//       if (
//         ["SENT", "FAILED", "DUPLICATE"].includes(previousResult?.status)
//       ) {
//         await syncMissingInvoiceResultToCbo(
//           previousResult.status,
//           item,
//           previousResult.history || {}
//         );
//         counts.localFinalCount++;
//         continue;
//       }

//       if (localFinal) {
//         await syncMissingInvoiceResultToCbo(
//           localFinal.status,
//           item,
//           localFinal.history
//         );
//         counts.localFinalCount++;
//         continue;
//       }

//       const activeQueueItem = state.queue.find(
//         (queueItem) =>
//           queueItem.key === key &&
//           ["QUEUED", "PROCESSING"].includes(queueItem.status)
//       );
//       const activeManualItem = manualReconciliation.queue.some(
//         (manualItem) =>
//           manualItem.key === key &&
//           ["QUEUED", "PROCESSING"].includes(manualItem.status)
//       );
//       if (
//         activeQueueItem ||
//         activeManualItem ||
//         activeInvoiceLocks.has(key)
//       ) {
//         counts.deferredCount++;
//         continue;
//       }

//       // This job only discovers missing invoices and adds them to the
//       // existing queue. The normal queue workers prepare and submit them.
//       if (maxPerRun > 0 && enqueuedThisRun >= maxPerRun) {
//         counts.deferredCount++;
//         continue;
//       }

//       const queuedAt = new Date();
//       const queueItem = {
//         ...createMissingInvoiceItem(row),
//         id: `missing-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
//         key,
//         queuedAt: queuedAt.toISOString(),
//         processAfter: new Date(
//   queuedAt.getTime() +
//   (
//     MISSING_PREPARATION_DELAY_MINUTES +
//     MISSING_ADDITIONAL_WAIT_MINUTES
//   ) * 60 * 1000
// ).toISOString(),
//         status: "QUEUED",
//         attempts: 0,
//         preparationStatus: "WAITING",
//         preparationError: null,
//         preparationAttempts: 0,
//         preparationNextAttemptAt: null,
//         preparedAt: null,
//         preparedPayload: null,
//         preparedPostingDate: null,
//         preparedInvoiceNo: null,
//         preparedAccountingDoc: null,
//         preparedKey: null,
//         preparedPdfPath: null,
//         createdFrom: "MISSING_INVOICE_AUTOMATION",
//         source: "MISSING_INVOICE_AUTO",
//         isMissingInvoice: true,
//         missingInvoiceFlag: "●",
//       };

//       state.queue.push(queueItem);
//       saveState();

//       setMissingInvoiceResult(key, {
//         status: "QUEUED",
//         item: queueItem,
//         queuedAt: queuedAt.toISOString(),
//       });

//       enqueuedThisRun++;
//       counts.queuedCount++;
//       summary.queuedCount = counts.queuedCount;

//       log(`[MISSING] Invoice ${key} added to the existing queue.`);
//     }

//     counts.cboPendingCount = missingCboPendingCount;

// summary.deadlineReached = deadlineReached;

// Object.assign(summary, counts);
//     runState.summary = summary;
//     const cleanRun = counts.deferredCount === 0 && counts.uncertainCount === 0;
//     const yesterday = addMissingInvoiceDays(getIndiaDateKey(new Date()), -1);
//     const cursorDate = toDate < yesterday ? toDate : yesterday;
//     const lastDone = missingInvoiceJobState.lastSuccessfulFullDate;
//     if (cleanRun && (mode === "INITIAL_30_DAY" || mode === "INCREMENTAL")) {
//       if (!lastDone || cursorDate > lastDone) missingInvoiceJobState.lastSuccessfulFullDate = cursorDate;
//       if (mode === "INITIAL_30_DAY") missingInvoiceJobState.initialScanCompleted = true;
//     }
//     if (runType === "RECOVERY") missingInvoiceJobState.lastRecoveryAt = new Date().toISOString();
//     runState.status =
//       counts.failedCount > 0 || counts.deferredCount > 0 ||
//       counts.uncertainCount > 0 || counts.cboPendingCount > 0
//         ? "COMPLETED_WITH_WARNINGS" : "COMPLETED";
//     runState.completedAt = new Date().toISOString();
//     runState.error = null;
//     saveMissingInvoiceJobState();
//     log("[MISSING] Processing completed", summary);
//     return summary;
//   } catch (error) {
//     runState.status = "FAILED";
//     runState.completedAt = new Date().toISOString();
//     runState.error = error.message || String(error);
//     runState.summary = { ...runState.summary, ...counts };
//     saveMissingInvoiceJobState();
//     log(`[MISSING] ${runType} run failed:`, runState.error);
//     throw error;
//   } finally {
//     missingInvoiceJobRunning = false;
//   }
// }

// function getNextIndiaScheduledTime(hour, minute, now = new Date()) {
//   const today = getIndiaDateKey(now);
//   const midnightUtc = Date.parse(`${today}T00:00:00.000Z`);
//   let nextRun =
//     midnightUtc + (hour * 60 + minute - 330) * 60 * 1000;
//   if (nextRun <= now.getTime()) nextRun += 24 * 60 * 60 * 1000;
//   return nextRun;
// }

// function getNextWeeklyRecoveryTime(now = new Date()) {
//   const today = getIndiaDateKey(now);
//   const todayMidnightUtc = Date.parse(`${today}T00:00:00.000Z`);

//   const dayOfWeek = new Date(todayMidnightUtc).getUTCDay();
//   const daysUntilSunday = (7 - dayOfWeek) % 7;

//   let nextRun =
//     todayMidnightUtc +
//     daysUntilSunday * 24 * 60 * 60 * 1000 -
//     330 * 60 * 1000;

//   if (nextRun <= now.getTime()) {
//     nextRun += 7 * 24 * 60 * 60 * 1000;
//   }

//   return nextRun;
// }

// function scheduleMissingInvoiceRun(runType, nextTime, reschedule) {
//   const nextRun = nextTime();
//   log(
//     `[MISSING] Next ${runType} run:`,
//     new Date(nextRun).toISOString()
//   );
//   setTimeout(() => {
//     void checkMissingInvoicesAgainstCbo(runType)
//       .catch((error) => {
//         log(`[MISSING] Scheduled ${runType} run error:`, error.message);
//       })
//       .finally(reschedule);
//   }, Math.max(0, nextRun - Date.now()));
// }

// function scheduleMissingInvoiceMidnight() {
//   scheduleMissingInvoiceRun(
//     "MIDNIGHT",
//     () => getNextIndiaScheduledTime(0, 0),
//     scheduleMissingInvoiceMidnight
//   );
// }

// function scheduleMissingInvoiceNoon() {
//   scheduleMissingInvoiceRun(
//     "NOON",
//     () => getNextIndiaScheduledTime(12, 0),
//     scheduleMissingInvoiceNoon
//   );
// }

// function scheduleMissingInvoiceWeeklyRecovery() {
//   scheduleMissingInvoiceRun(
//     "RECOVERY",
//     getNextWeeklyRecoveryTime,
//     scheduleMissingInvoiceWeeklyRecovery
//   );
// }

// /* ===== END MISSING INVOICE AUTOMATION ===== */



// //

// function getNextRetrySchedulerTime(now = new Date()) {
//   const indiaDate = new Intl.DateTimeFormat("en-CA", {
//     timeZone: "Asia/Kolkata",
//     year: "numeric",
//     month: "2-digit",
//     day: "2-digit",
//   }).formatToParts(now);
//   const values = Object.fromEntries(
//     indiaDate
//       .filter((part) => part.type !== "literal")
//       .map((part) => [part.type, Number(part.value)])
//   );
//   let nextRun = Date.UTC(
//     values.year,
//     values.month - 1,
//     values.day,
//     17,
//     30
//   );
//   if (nextRun <= now.getTime()) {
//     nextRun += 24 * 60 * 60 * 1000;
//   }
//   return nextRun;
// }

// function scheduleDailyFailedInvoiceRetry() {
//   const delay = Math.max(0, getNextRetrySchedulerTime() - Date.now());
//   log(
//     `Automatic failed-invoice retry scheduled for ${new Date(
//       getNextRetrySchedulerTime()
//     ).toISOString()} (23:00 Asia/Kolkata).`
//   );
//   setTimeout(() => {
//     const run = startFailedInvoiceRetry("SCHEDULED");
//     if (!run) {
//       log("Scheduled failed-invoice retry skipped; another retry run is active.");
//     }
//     scheduleDailyFailedInvoiceRetry();
//   }, delay);
// }

// const manualReconciliationChecks = new Map();

// app.post("/api/manual-reconciliation/check", async (req, res) => {
//   const { fromDate, toDate } = req.body || {};
//   const allowedTypes = new Set(["RV", "DZ", "DR", "DG"]);
//   const documentTypes = Array.isArray(req.body?.documentTypes)
//     ? [...new Set(req.body.documentTypes.map((type) => normalize(type).toUpperCase()))]
//     : [];
//   const fromKey = getManualDateKey(fromDate);
//   const toKey = getManualDateKey(toDate);

//   if (
//     !/^\d{4}-\d{2}-\d{2}$/.test(String(fromDate || "")) ||
//     !/^\d{4}-\d{2}-\d{2}$/.test(String(toDate || "")) ||
//     fromKey !== fromDate ||
//     toKey !== toDate ||
//     fromKey > toKey
//   ) {
//     return res.status(400).json({
//       ok: false,
//       error: "Select a valid From Date and To Date in chronological order.",
//     });
//   }
//   if (
//     documentTypes.length === 0 ||
//     documentTypes.some((type) => !allowedTypes.has(type))
//   ) {
//     return res.status(400).json({
//       ok: false,
//       error: "Select at least one supported document type: RV, DZ, DR, or DG.",
//     });
//   }

//   try {
//     const sapRows = [];

// if (documentTypes.includes("RV") || documentTypes.includes("DR")) {
//   const rvDrRows = await fetchHistoricalAgingRows(toKey);

//   sapRows.push(
//     ...rvDrRows.filter((row) => {
//       const type = getAccountingDocumentType(row);

//       return (
//         (documentTypes.includes("RV") && type === "RV") ||
//         (documentTypes.includes("DR") && type === "DR")
//       );
//     })
//   );
// }

// if (documentTypes.includes("DZ")) {
//   const dzRows = await fetchHistoricalDZAgingRows(fromKey, toKey);

//   sapRows.push(
//     ...dzRows.filter(
//       (row) => getAccountingDocumentType(row) === "DZ"
//     )
//   );
// }

// if (documentTypes.includes("DG")) {
//   const dgRows = await fetchHistoricalDGAgingRows(fromKey, toKey);

//   sapRows.push(
//     ...dgRows.filter(
//       (row) => getAccountingDocumentType(row) === "DG"
//     )
//   );
// }

//     reconcileFailedQueueItems();
//     const cboStatusByKey = new Map();
//     if (String(process.env.CBO_WRITES_ENABLED).toLowerCase() === "true") {
//       try {
//         for await (const record of cboStorage.readRecords({ query: { $select: "InvoiceKey,ProcessingStatus" } })) {
//           const k = String(record.InvoiceKey || "").trim();
//           if (k) cboStatusByKey.set(k, String(record.ProcessingStatus || "").toUpperCase());
//         }
//       } catch (cboError) {
//         log("[CHECK] CBO read failed; using local history only:", cboError.message);
//       }
//     }
//     const invoicesByKey = new Map();
//     for (const row of sapRows) {
     
//         const documentType = getAccountingDocumentType(row);

// const selectedDate = getManualDateKey(
//   documentType === "DZ" || documentType === "DG"
//     ? row.AccountingDocumentCreationDate
//     : row.PostingDate || row["Posting Date"]
// );

// if (
//   !selectedDate ||
//   selectedDate < fromKey ||
//   selectedDate > toKey ||
//   !documentTypes.includes(documentType)
// ) {
//   continue;
// }

//       const invoiceNo = getInvoiceNumber(row);
//       const accountingDoc = getAccountingDoc(row);
//       if (!invoiceNo || !accountingDoc) {
//         continue;
//       }
//       const key = makeInvoiceKey(row);
//       if (!invoicesByKey.has(key)) {
//        invoicesByKey.set(key, {
//   key,
//   row,
//   documentType,
//   postingDate: selectedDate,
// });
//       }
//     }

//     const selectedInvoices = [...invoicesByKey.values()];
//     const typeCounts = { RV: 0, DZ: 0, DR: 0, DG: 0 };
//     const missingInvoices = [];
//     let alreadySentCount = 0;
//     let duplicateCount = 0;
//     let queuedCount = 0;
//     let alreadyFailedCount = 0;

//     for (const invoice of selectedInvoices) {
//       typeCounts[invoice.documentType] += 1;
//       const cboStatus = cboStatusByKey.get(invoice.key);
//       const inInebura = Boolean(state.sent[invoice.key]) || cboStatus === "SENT";
//       const knownDuplicate = Boolean(state.duplicates[invoice.key]) || cboStatus === "DUPLICATE";
//       const alreadyFailed = Boolean(state.failed[invoice.key]);
//       const inAutomaticQueue = state.queue.some(
//         (item) =>
//           item.key === invoice.key &&
//           ["QUEUED", "PROCESSING"].includes(item.status)
//       );

//       if (inInebura) {
//         alreadySentCount += 1;
//       } else if (knownDuplicate) {
//         duplicateCount += 1;
//       } else if (inAutomaticQueue) {
//         queuedCount += 1;
//       } else if (alreadyFailed) {
//         alreadyFailedCount += 1;
//       } else {
//         missingInvoices.push({
//           ...getManualInvoicePreview(invoice.row, invoice.key),
//           sapRow: invoice.row,
//         });
//       }
//     }

//     const checkId = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
//     manualReconciliationChecks.set(checkId, {
//       fromDate: fromKey,
//       toDate: toKey,
//       documentTypes,
//       invoices: missingInvoices,
//     });
//     while (manualReconciliationChecks.size > 10) {
//       manualReconciliationChecks.delete(
//         manualReconciliationChecks.keys().next().value
//       );
//     }

//     return res.json({
//       ok: true,
//       checkId,
//       fromDate: fromKey,
//       toDate: toKey,
//       totalSapInvoicesFound: selectedInvoices.length,
//       alreadySentCount,
//       duplicateCount,
//       queuedCount,
//       alreadyFailedCount,
//       missingCount: missingInvoices.length,
//       typeCounts,
//       missingInvoices: missingInvoices.map(({ sapRow: _sapRow, ...invoice }) => invoice),
//     });
//   } catch (error) {
//     console.error("Manual invoice check error:", error);
//     return res.status(500).json({
//       ok: false,
//       error: error.message || "Unable to check SAP invoices.",
//     });
//   }
// });

// app.post("/api/manual-reconciliation/start", (req, res) => {
//   const { checkId, keys } = req.body || {};
//   const check = manualReconciliationChecks.get(checkId);
//   if (!check) {
//     return res.status(400).json({
//       ok: false,
//       error: "The invoice check has expired. Check SAP invoices again before pushing.",
//     });
//   }
//   if (!Array.isArray(keys) || keys.some((key) => typeof key !== "string")) {
//     return res.status(400).json({
//       ok: false,
//       error: "Provide the checked invoice keys to start the manual push.",
//     });
//   }
//   if (manualReconciliation.progress?.status === "RUNNING") {
//     return res.status(409).json({
//       ok: false,
//       error: "A manual reconciliation process is already running.",
//       ...getManualProgressResponse(),
//     });
//   }

//   const selectedKeys = new Set(keys);
//   const items = check.invoices
//     .filter((invoice) => selectedKeys.has(invoice.key))
//     .map((invoice) => ({
//       ...invoice,
//       sapRow: invoice.sapRow,
//       postingDate: invoice.postingDate,
//     }));
//   if (items.length === 0 || items.length !== selectedKeys.size) {
//     return res.status(400).json({
//       ok: false,
//       error: "No eligible missing invoices were selected from this check.",
//     });
//   }

//   const run = startManualReconciliation(items);
//   if (!run) {
//     return res.status(409).json({
//       ok: false,
//       error: "A manual reconciliation process is already running.",
//     });
//   }
//   return res.status(202).json({ ok: true, ...run });
// });

// app.get("/api/manual-reconciliation/progress", (req, res) => {
//   return res.json({ ok: true, ...getManualProgressResponse() });
// });

// app.get("/api/missing-invoice-report", (req, res) => {
//   const invoiceResults = Object.entries(
//     missingInvoiceJobState.invoiceResults || {}
//   ).map(([key, result]) => ({
//     key,
//     status:
//       result.status === "SUBMISSION_PENDING"
//         ? "UNCERTAIN"
//         : result.status,
//     invoiceNo: result.item?.invoiceNo || result.history?.invoiceNo || "",
//     accountingDoc:
//       result.item?.accountingDoc || result.history?.accountingDoc || "",
//     error: result.error || result.history?.error || "",
//     updatedAt: result.updatedAt || result.uncertainAt || null,
//   }));

//   const noonRun = missingInvoiceJobState.noonRun || {};
//   const midnightRun = missingInvoiceJobState.midnightRun || {};

//   const latestRun = noonRun.summary
//     ? noonRun
//     : midnightRun.summary
//       ? midnightRun
//       : null;

//   const summary = latestRun?.summary || {};

//   return res.json({
//     ok: true,

//     totalSapInvoices: summary.sapInvoiceCount || 0,
//     matchedCount: summary.matchedCount || 0,

//     missingCount: (summary.failedCount || 0) + (summary.uncertainCount || 0) + (summary.deferredCount || 0),

//     sentCount: summary.sentCount || 0,
//     failedCount: summary.failedCount || 0,

//     initialScanCompleted: missingInvoiceJobState.initialScanCompleted,
//     lastSuccessfulFullDate:
//       missingInvoiceJobState.lastSuccessfulFullDate,
//     lastRecoveryAt: missingInvoiceJobState.lastRecoveryAt,

//     midnightRun,
//     noonRun,
//     recoveryRun: missingInvoiceJobState.recoveryRun,

//     uncertainInvoices: invoiceResults.filter(
//       (result) => result.status === "UNCERTAIN"
//     ),

//     invoiceResults,
//   });
// });

// app.post("/api/manual-reconciliation/retry", (req, res) => {
//   const keys = req.body?.keys;
//   if (!Array.isArray(keys) || keys.some((key) => typeof key !== "string")) {
//     return res.status(400).json({
//       ok: false,
//       error: "Provide failed manual invoice keys to retry.",
//     });
//   }
//   if (manualReconciliation.progress?.status === "RUNNING") {
//     return res.status(409).json({
//       ok: false,
//       error: "A manual reconciliation process is already running.",
//       ...getManualProgressResponse(),
//     });
//   }

//   reconcileFailedQueueItems();

//   const failedQueue = manualReconciliation.queue.filter(
//     (item) =>
//       item.runId === manualReconciliation.progress?.runId &&
//       item.status === "FAILED" &&
//       keys.includes(item.key) &&
//       state.failed[item.key] &&
//       !state.sent[item.key] &&
//       !state.duplicates[item.key]
//   );
//   const uniqueFailed = [
//     ...new Map(failedQueue.map((item) => [item.key, item])).values(),
//   ];
//   if (uniqueFailed.length === 0) {
//     return res.status(404).json({
//       ok: false,
//       error: "No eligible failed manual invoices were found for retry.",
//     });
//   }

//   const run = startFailedInvoiceRetry(
//     "MANUAL",
//     uniqueFailed.map((item) => item.key)
//   );
//   if (!run) {
//     return res.status(409).json({
//       ok: false,
//       error: "A failed-invoice retry process is already running.",
//       progress: failedRetryProgress,
//     });
//   }
//   return res.status(202).json({ ok: true, ...run });
// });

// /* =========================================================
//    HEALTH CHECK
// ========================================================= */

// app.get(
//   "/api/health",
//   (req, res) => {
//     res.json({
//       ok: true,

//       service:
//         "SAP-INEBURA",

//       time:
//         new Date().toISOString(),

//       queue:
//         state.queue.length,

//       sent:
//         Object.keys(
//           state.sent
//         ).length,
//     });
//   }
// );

// /* =========================================================
//    STATUS API
// ========================================================= */
// app.get("/api/history", (req, res) => {
//   try {
//     reconcileFailedQueueItems();

//     const requestedDate = normalize(req.query.date);
//     const today = getTodaySAPKeyDate();

//     const [todayYear, todayMonth, todayDay] =
//       today.split("-").map(Number);

//     const yesterday = new Date(
//       Date.UTC(todayYear, todayMonth - 1, todayDay - 1)
//     ).toISOString().slice(0, 10);

//     const dateKey = requestedDate || yesterday;
//     const dateParts = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateKey);

//     if (!dateParts) {
//       return res.status(400).json({
//         ok: false,
//         error: "Date must use YYYY-MM-DD format."
//       });
//     }

//     const [, year, month, day] = dateParts;

//     const parsed = new Date(
//       Date.UTC(Number(year), Number(month) - 1, Number(day))
//     );

//     if (
//       parsed.getUTCFullYear() !== Number(year) ||
//       parsed.getUTCMonth() !== Number(month) - 1 ||
//       parsed.getUTCDate() !== Number(day)
//     ) {
//       return res.status(400).json({
//         ok: false,
//         error: "Date is not a valid calendar date."
//       });
//     }

//     return res.json(buildDailyInvoiceReport(dateKey));

//   } catch (error) {
//     console.error("DAILY HISTORY API ERROR:", error);

//     return res.status(500).json({
//       ok: false,
//       error: "Unable to build daily invoice history.",
//       details: error.message
//     });
//   }
// });




// app.get(
//   "/api/invoice-search",
//   (req, res) => {
//     const searchTerm = normalize(req.query.invoiceNo).toLocaleLowerCase();
//     if (!searchTerm) {
//       return res.status(400).json({
//         ok: false,
//         error: "invoiceNo query parameter is required.",
//         invoiceNo: "",
//         total: 0,
//         results: [],
//       });
//     }

//     reconcileFailedQueueItems();

//     const matchesByKey = new Map();
//     const matchAliases = new Map();
//     const sources = [
//       ["failed", state.failed],
//       ["sent", state.sent],
//       ["duplicates", state.duplicates],
//       ["queue", state.queue],
//     ];

//     for (const [source, records] of sources) {
//       const entries = Array.isArray(records)
//         ? records.map((item, index) => [item.key || item.id || `queue-${index}`, item])
//         : Object.entries(records || {});

//       for (const [storedKey, item] of entries) {
//         const payloadRow = getStoredPayloadRow(item) || {};
//         const invoiceNo = normalize(
//           item.preparedInvoiceNo ||
//             item.invoiceNo ||
//             item.invoiceNumber ||
//             item.InvoiceNumber ||
//             item.InvoiceNo ||
//             payloadRow["Invoice No"]
//         );
//         if (!invoiceNo.toLocaleLowerCase().includes(searchTerm)) {
//           continue;
//         }

//         const accountingDoc = normalize(
//           item.preparedAccountingDoc ||
//             item.accountingDoc ||
//             item.accountingDocument ||
//             item.AccountingDocument ||
//             payloadRow["Document Number"]
//         );
//         const client =
//           normalize(item.client || payloadRow.Client) ||
//           getClientFromProfitCenter(item.profitCenter || payloadRow["Profit Center"]);
//         const existingKey = normalize(item.key || storedKey).toLocaleLowerCase();
//         const invoiceIdentity =
//           accountingDoc && invoiceNo && client
//             ? `invoice:${accountingDoc.toLocaleLowerCase()}|${invoiceNo.toLocaleLowerCase()}|${client.toLocaleLowerCase()}`
//             : "";
//         const identity =
//           matchAliases.get(existingKey) ||
//           matchAliases.get(invoiceIdentity) ||
//           existingKey ||
//           invoiceIdentity ||
//           `${accountingDoc}|${invoiceNo}|${client}`.toLocaleLowerCase();
//         const match = matchesByKey.get(identity) || {
//           key: existingKey || identity,
//           sources: {},
//         };
//         if (
//           !match.sources[source] ||
//           normalize(item.updatedAt || item.sentAt || item.duplicateAt) >=
//             normalize(
//               match.sources[source].updatedAt ||
//                 match.sources[source].sentAt ||
//                 match.sources[source].duplicateAt
//             )
//         ) {
//           match.sources[source] = item;
//         }
//         match.invoiceNo = invoiceNo;
//         match.accountingDoc = accountingDoc;
//         match.key = existingKey || identity;
//         matchesByKey.set(identity, match);
//         if (existingKey) {
//           matchAliases.set(existingKey, identity);
//         }
//         if (invoiceIdentity) {
//           matchAliases.set(invoiceIdentity, identity);
//         }
//       }
//     }

//     const results = [...matchesByKey.values()].map((match) => {
//       const { failed, sent, duplicates, queue } = match.sources;
//       const queueStatus = normalize(queue?.status).toUpperCase();
//       const status = sent || queueStatus === "SENT"
//         ? "SENT"
//         : queueStatus === "PROCESSING"
//           ? "PROCESSING"
//           : queueStatus === "QUEUED"
//             ? "QUEUED"
//             : duplicates
//               ? "DUPLICATE"
//               : failed
//                 ? "FAILED"
//                 : queueStatus || "UNKNOWN";
//       const detailRecords = [
//         sent,
//         queue,
//         duplicates,
//         failed,
//       ].filter(Boolean);
//       const pick = (...fields) => {
//         for (const item of detailRecords) {
//           for (const field of fields) {
//             const value = item[field];
//             if (value !== undefined && value !== null && value !== "") {
//               return value;
//             }
//           }
//           const payloadRow = getStoredPayloadRow(item);
//           if (payloadRow) {
//             for (const field of fields) {
//               const payloadField = {
//                 customerCode: "Customer Code",
//                 client: "Client",
//                 profitCenter: "Profit Center",
//               }[field];
//               const value = payloadField ? payloadRow[payloadField] : undefined;
//               if (value !== undefined && value !== null && value !== "") {
//                 return value;
//               }
//             }
//           }
//         }
//         return "";
//       };
//       const profitCenter = pick("profitCenter") || "";
//       const client =
//         pick("client") || getClientFromProfitCenter(profitCenter);
//       const createdDate =
//         pick("sapCreatedDate", "sapCreationDate", "preparedCreationDate") || "";
//       const postingDate =
//         pick("sapPostingDate", "preparedPostingDate") || "";
//       let message = "";

//       if (status === "SENT") {
//         message = "This invoice has already been successfully sent to INEBURA.";
//       } else if (status === "FAILED") {
//         message = pick("error", "preparationError") || "Invoice failed without an error message.";
//       } else if (status === "DUPLICATE") {
//         message = pick("error") || "Invoice already exists in INEBURA.";
//       } else if (status === "QUEUED") {
//         message = "Invoice is waiting in the integration queue.";
//       } else if (status === "PROCESSING") {
//         message = "Invoice is currently processing.";
//       } else {
//         message = pick("error", "preparationError") || "";
//       }

//       return {
//         key: match.key,
//         status,
//         invoiceNo: match.invoiceNo,
//         sapCreatedDate: createdDate,
//         sapPostingDate: postingDate,
//         accountingDoc:
//           match.accountingDoc ||
//           pick("preparedAccountingDoc", "accountingDoc", "accountingDocument"),
//         customerCode: pick("customerCode"),
//         client,
//         profitCenter,
//         message,
//         error: status === "FAILED" ? message : "",
//         retryCount: Number(pick("retryCount")) || 0,
//         lastRetryDate: pick("lastRetryDate"),
//         lastRetryStatus: pick("lastRetryStatus"),
//         lastRetryError: pick("lastRetryError"),
//         sentAt: pick("sentAt"),
//         duplicateAt: pick("duplicateAt"),
//         queuedAt: pick("queuedAt"),
//         updatedAt: pick("updatedAt"),
//       };
//     });

//     const priority = {
//       SENT: 0,
//       PROCESSING: 1,
//       QUEUED: 2,
//       DUPLICATE: 3,
//       FAILED: 4,
//     };
//     results.sort(
//       (a, b) =>
//         (priority[a.status] ?? 5) - (priority[b.status] ?? 5) ||
//         a.invoiceNo.localeCompare(b.invoiceNo)
//     );

//     return res.json({
//       ok: true,
//       invoiceNo: normalize(req.query.invoiceNo),
//       total: results.length,
//       results,
//     });
//   }
// );




// app.get(
//   "/api/status",
//   (req, res) => {
//     reconcileFailedQueueItems();

//     let normalizedDuplicateFailures = false;
//     for (const [key, item] of Object.entries(state.failed)) {
//       normalizedDuplicateFailures =
//         moveDuplicateFailureToHistory(key, item) ||
//         normalizedDuplicateFailures;
//     }
//     if (normalizedDuplicateFailures) {
//       saveState();
//     }

//       // The queue contains only invoices with today's SAP posting date.
//       // Sent/failed sections show outcomes recorded today.
//       // =====================================================

//    const visibleQueue = state.queue.filter(
//   (item) =>
//     ["QUEUED", "PROCESSING"].includes(item.status) &&
//     (
//       isMissingInvoiceItem(item) ||
//       isTodayRecord(getItemEligibilityDate(item))
//     ) &&
//     Boolean(getItemEligibilityDate(item))
// );

//     const todaySent = Object.values(
//       state.sent
//     )
//       .filter(
//         (item) => {
//           return isTodayRecord(item.sentAt);
//         }
//       )
//       .sort(
//         (a, b) =>
//           String(b.sentAt).localeCompare(
//             String(a.sentAt)
//           )
//       );

//     const todayFailed = Object.values(
//       state.failed
//     )
//       .filter(
//         (item) => {
//           if (state.sent[item.key]) {
//             return false;
//           }

//           const activeQueueItem = state.queue.find(
//             (queuedItem) =>
//               queuedItem.key === item.key &&
//               ["QUEUED", "PROCESSING"].includes(
//                 queuedItem.status
//               )
//           );

//           if (activeQueueItem) {
//             return false;
//           }

//           return isTodayRecord(item.failedAt);
//         }
//       )
//       .sort(
//         (a, b) =>
//           String(b.failedAt).localeCompare(
//             String(a.failedAt)
//           )
//       );

//     const todayDuplicates = Object.values(
//       state.duplicates
//     )
//       .filter((item) =>
//         !state.sent[item.key] &&
//         isTodayRecord(item.duplicateAt)
//       )
//       .sort(
//         (a, b) =>
//           String(b.duplicateAt).localeCompare(
//             String(a.duplicateAt)
//           )
//       );
//    const failedHistory = Object.values(state.failed)
//   .filter(
//     (item) =>
//       !state.sent[item.key] &&
//       !state.duplicates[item.key]
//   )
//       .sort(
//         (a, b) =>
//           String(b.failedAt || "").localeCompare(
//             String(a.failedAt || "")
//           )
//       );
//     const queueByKey = new Map(state.queue.map((q) => [q.key, q]));
//     const sentHistory = Object.values(state.sent)
//       .map((item) => {
//         const queueItem = queueByKey.get(item.key);
//         const payloadRow =
//           getStoredPayloadRow(item) ||
//           getStoredPayloadRow(queueItem || {}) ||
//           {};

//         return {
//           key: item.key,
//           invoiceNo:
//             item.invoiceNo ||
//             item.preparedInvoiceNo ||
//             queueItem?.preparedInvoiceNo ||
//             "",
//           accountingDoc:
//             item.accountingDoc ||
//             item.preparedAccountingDoc ||
//             queueItem?.preparedAccountingDoc ||
//             "",
//           sapCreatedDate:
//             item.sapCreatedDate ||
//             item.sapCreationDate ||
//             item.preparedCreationDate ||
//             queueItem?.preparedCreationDate ||
//             queueItem?.sapCreationDate ||
//             "",
//           sapPostingDate:
//             item.sapPostingDate ||
//             item.preparedPostingDate ||
//             queueItem?.preparedPostingDate ||
//             queueItem?.sapPostingDate ||
//             "",
//           customerCode:
//             item.customerCode ||
//             payloadRow["Customer Code"] ||
//             queueItem?.customerCode ||
//             "",
//           client:
//             item.client ||
//             payloadRow.Client ||
//             queueItem?.client ||
//             getClientFromProfitCenter(item.profitCenter || queueItem?.profitCenter),
//           profitCenter:
//             item.profitCenter ||
//             payloadRow["Profit Center"] ||
//             queueItem?.profitCenter ||
//             "",
//           sentAt: item.sentAt || "",
//           failedAt: item.failedAt || "",
//           retryCount: Number(item.retryCount) || 0,
//           lastRetryDate: item.lastRetryDate || "",
//           lastRetryStatus: item.lastRetryStatus || "",
//           lastRetryError: item.lastRetryError || "",
//           status: "SENT",
//           error: "",
//         };
//       })
//       .sort((a, b) =>
//         String(b.sentAt || "").localeCompare(String(a.sentAt || ""))
//       );
//     const duplicateHistory = Object.values(state.duplicates)
//       .filter((item) => !state.sent[item.key])
//       .map((item) => ({
//         key: item.key,
//         invoiceNo: item.preparedInvoiceNo || item.invoiceNo || "",
//         accountingDoc: item.preparedAccountingDoc || item.accountingDoc || "",
//         sapCreatedDate:
//           item.sapCreatedDate ||
//           item.sapCreationDate ||
//           item.preparedCreationDate ||
//           "",
//         sapPostingDate:
//           item.sapPostingDate || item.preparedPostingDate || "",
//         customerCode: item.customerCode || "",
//         client:
//           item.client || getClientFromProfitCenter(item.profitCenter),
//         profitCenter: item.profitCenter || "",
//         status: "SKIPPED",
//         error: item.error || "Invoice was skipped as a duplicate.",
//         failedAt: item.failedAt || "",
//         duplicateAt: item.duplicateAt || "",
//         retryCount: Number(item.retryCount) || 0,
//         lastRetryDate: item.lastRetryDate || "",
//         lastRetryStatus: "SKIPPED",
//         lastRetryError: item.lastRetryError || item.error || "",
//       }))
//       .sort((a, b) =>
//         String(b.duplicateAt || "").localeCompare(
//           String(a.duplicateAt || "")
//         )
//       );

//     res.json({
//       lastSyncAt:
//         state.lastSyncAt,

//       lastSyncResult:
//         state.lastSyncResult,

//       // Active queue items only; SENT and FAILED appear separately.
//       queue:
//         visibleQueue,

//       // TODAY ONLY
//       sent:
      
//         todaySent,

//       // TODAY ONLY
//       failed:
//         todayFailed,

//       failedHistory,
//       failedCount: failedHistory.length,
//       sentHistory,
//       duplicateHistory,
//       failedRetryDateRange: getFailedInvoiceDateRange(),
//       failedRetryProgress,

//       duplicates:
//         todayDuplicates,

//       config: {
//         delayMinutes,
//         preparationDelayMinutes,

//         allowedProfitCenters:
//           parseAllowedProfitCenters(),

//         pollEnabled:
//           String(
//             process.env.AUTO_SYNC_ENABLED ||
//             "false"
//           ).toLowerCase() === "true",

//         pollMinutes:
//           Number(
//             process.env.AUTO_SYNC_MINUTES ||
//             1
//           ),

//         failedRetryTime: "23:00 Asia/Kolkata",
//       },
//     });
//   }
// );

// /* =========================================================
//    MANUAL SAP SYNC
// ========================================================= */

// app.post(
//   "/api/sync",
//   async (req, res) => {
//     try {
//       const result =
//         await syncSAP();

//       res.json({
//         ok: true,

//         result,
//       });
//     } catch (error) {
//       console.error(
//         "SAP sync error:",
//         error
//       );

//       res.status(500).json({
//         ok: false,

//         error:
//           error.message,
//       });
//     }
//   }
// );

// app.post(
//   "/api/retry-failed",
//   (req, res) => {
//     const requestedKeys = req.body?.keys;
//     if (
//       requestedKeys !== undefined &&
//       (!Array.isArray(requestedKeys) ||
//         requestedKeys.some((key) => typeof key !== "string"))
//     ) {
//       return res.status(400).json({
//         ok: false,
//         error: "Retry keys must be an array of invoice-history keys.",
//       });
//     }

//     if (
//       requestedKeys &&
//       !requestedKeys.some(
//         (key) =>
//           state.failed[key] &&
          
//           !state.sent[key] &&
//           !state.duplicates[key]
//       )
//     ) {
//       return res.status(404).json({
//         ok: false,
//         error: "No eligible failed invoice was found for retry.",
//       });
//     }

//     const run = startFailedInvoiceRetry("MANUAL", requestedKeys || null);
//     if (!run) {
//       return res.status(409).json({
//         ok: false,
//         error: "A failed-invoice retry process is already running.",
//         progress: failedRetryProgress,
//       });
//     }

//     return res.status(202).json({
//       ok: true,
//       ...run,
//     });
//   }
// );

// /* =========================================================
//    PROCESS DUE QUEUE MANUALLY
// ========================================================= */

// app.post(
//   "/api/process-now",
//   async (req, res) => {
//     try {
//       await processDueItems();

//       res.json({
//         ok: true,
//       });
//     } catch (error) {
//       res.status(500).json({
//         ok: false,

//         error:
//           error.message,
//       });
//     }
//   }
// );

// /* =========================================================
//    RETRY FAILED QUEUE ITEM
// ========================================================= */

// app.post(
//   "/api/retry/:id",
//   async (req, res) => {
//     const item =
//       state.queue.find(
//         (x) =>
//           x.id ===
//           req.params.id
//       );

//     if (!item) {
//       return res.status(404).json({
//         ok: false,
//         error:
//           "Queue item not found",
//       });
//     }

//     const sentKey = item.preparedKey || item.key;
//     if (state.sent[sentKey]) {
//       delete state.failed[item.key];
//       item.status = "SENT";
//       item.error = null;
//       item.failedAt = null;
//       item.updatedAt = new Date().toISOString();
//       saveState();

//       return res.json({
//         ok: true,
//         alreadySent: true,
//         item,
//       });
//     }

//     if (state.duplicates[sentKey]) {
//       return res.status(409).json({
//         ok: false,
//         error:
//           "INEBURA already has this client and invoice number in Authorized Invoices. It is listed under Already Exists and should not be retried.",
//       });
//     }

//     const previousPdfPath = path.join(
//       PDF_DIR,
//       `${item.id}.pdf`
//     );

//     if (!getItemPostingDate(item)) {
//       return res.status(409).json({
//         ok: false,
//         error:
//           "This invoice cannot be retried because its SAP posting date is missing.",
//       });
//     }

//     if (!isTodayRecord(getItemEligibilityDate(item))) {
//       return res.status(409).json({
//         ok: false,
//         error:
//           "This invoice cannot be retried because its SAP eligibility date is not today",
//       });
//     }

//     if (fs.existsSync(previousPdfPath)) {
//       fs.unlinkSync(previousPdfPath);
//     }

//     item.status =
//       "QUEUED";

//     item.error = null;
//     item.failedAt = null;
//     delete state.failed[item.key];

//     item.pdfError = null;
//     item.preparationStatus = "WAITING";
//     item.preparationError = null;
//     item.preparationAttempts = 0;
//     item.preparationNextAttemptAt = null;
//     item.preparedAt = null;
//     item.preparedPayload = null;
//     item.preparedPostingDate = null;
//     item.preparedInvoiceNo = null;
//     item.preparedAccountingDoc = null;
//     item.preparedKey = null;
//     item.preparedPdfPath = null;

//     const retryStartedAt = new Date();
//     item.queuedAt = retryStartedAt.toISOString();
//     item.processAfter = new Date(
//       retryStartedAt.getTime() + delayMinutes * 60 * 1000
//     ).toISOString();

//     saveState();

//     await processDueItems();

//     res.json({
//       ok: true,

//       item,
//     });
//   }
// );

// /* =========================================================
//    DELETE QUEUE ITEM
// ========================================================= */

// app.delete(
//   "/api/queue/:id",
//   (req, res) => {
//     const index =
//       state.queue.findIndex(
//         (x) =>
//           x.id ===
//           req.params.id
//       );

//     if (index < 0) {
//       return res.status(404).json({
//         ok: false,

//         error:
//           "Queue item not found",
//       });
//     }

//     const removed =
//       state.queue.splice(
//         index,
//         1
//       )[0];

//     saveState();

//     res.json({
//       ok: true,

//       removed,
//     });
//   }
// );

// /* =========================================================
//    OPTIONAL AUTOMATIC SAP DISCOVERY
// ========================================================= */

// /*
//   IMPORTANT:

//   You said Event Mesh is NOT available.

//   Therefore this is optional polling.

//   AUTO_SYNC_ENABLED=false
//       -> no automatic SAP calls

//   AUTO_SYNC_ENABLED=true
//       -> SAP AR Aging is checked every
//          AUTO_SYNC_MINUTES

//   The configured invoice queue delay
//   is completely separate.
// */

// const autoSyncEnabled =
//   String(
//     process.env
//       .AUTO_SYNC_ENABLED ||
//       "false"
//   ).toLowerCase() ===
//   "true";

// const pollMinutes =
//   Math.max(
//     1,

//     Number(
//       process.env
//         .AUTO_SYNC_MINUTES ||
//         10
//     )
//   );

// if (
//   autoSyncEnabled
// ) {
//   log(
//     `Automatic SAP sync enabled: every ${pollMinutes} minutes`
//   );

//   const runAutomaticSync = () => {
//     syncSAP().catch((error) =>
//       log(
//         "Automatic SAP sync failed:",
//         error.message
//       )
//     );
//   };

//   setInterval(
//     runAutomaticSync,
//     pollMinutes * 60 * 1000
//   );

//   setImmediate(runAutomaticSync);
// } else {
//   log(
//     "Automatic SAP sync disabled."
//   );
// }

// /* =========================================================
//    QUEUE PROCESSOR
// ========================================================= */

// function runQueueProcessor() {
//   processDueItems().catch(
//     (error) =>
//       log(
//         "Queue processing failed:",
//         error.message
//       )
//   );
// }

// setInterval(
//   runQueueProcessor,
//   processCheckSeconds * 1000
// );

// setImmediate(runQueueProcessor);

// scheduleDailyFailedInvoiceRetry();
// if (
//   String(process.env.MISSING_INVOICE_JOB_ENABLED)
//     .toLowerCase() === "true"
// ) {
//   scheduleMissingInvoiceMidnight();
//   scheduleMissingInvoiceNoon();
//   scheduleMissingInvoiceWeeklyRecovery();
// } else {
//   log("Missing invoice automation disabled.");
// }

// function runPdfRetentionCleanup() {
//   try {
//     cleanupExpiredInvoiceData();
//     cleanupExpiredPreparedPdfs();
//   } catch (error) {
//     log(
//       "Invoice and PDF retention cleanup failed:",
//       error.message
//     );
//   }
// }




// // ===== MIDNIGHT SCHEDULE FOR LOCAL CLEANUP ONLY (1-day retention) =====
// function scheduleLocalMidnightCleanup() {
//   const now = new Date();
//   const nextMidnight = new Date(now);
//   nextMidnight.setHours(24, 0, 0, 0);  // Next 00:00
//   const msUntilMidnight = nextMidnight.getTime() - now.getTime();

//   setTimeout(() => {
//     runPdfRetentionCleanup();
//     setInterval(runPdfRetentionCleanup, 24 * 60 * 60 * 1000);
//   }, msUntilMidnight);

//   runPdfRetentionCleanup(); // Run once on startup
// }

// scheduleLocalMidnightCleanup();
// // ===== END LOCAL MIDNIGHT SCHEDULE =====


// // ===== CBO 30-DAY ROTATION (simple daily, not midnight) =====
// // Runs once on startup, then every 24h from whenever server started
// setInterval(cleanupCboRecords, 24 * 60 * 60 * 1000);
// cleanupCboRecords();
// // ===== END CBO ROTATION =====

// // Optional: Manual trigger endpoint
// app.post('/api/cbo/cleanup', async (req, res) => {
//   try {
//     await cleanupCboRecords();
//     res.json({ ok: true, message: 'CBO expired records removed' });
//   } catch (e) {
//     log('CBO cleanup endpoint error:', e);
//     res.status(500).json({ ok: false, error: e.message });
//   }
// });
// // ===== END CBO CLEANUP =====


// //

// app.use(express.static(path.join(__dirname, "dist")));

// app.get("/api/{*splat}", (req, res) => {
//   res.status(404).json({ error: "API route not found" });
// });

// app.get("/{*splat}", (req, res) => {
//   res.sendFile(path.join(__dirname, "dist", "index.html"));
// });



// /* =========================================================
//    START SERVER
// ========================================================= */

// app.listen(
//   PORT,
//   () => {
//     log(
//       `SAP-INEBURA backend running on http://localhost:${PORT}`
//     );

//     log(
//       `Auto SAP sync: ${
//         autoSyncEnabled
//           ? `ON every ${pollMinutes} minutes`
//           : "OFF"
//       }`
//     );

//     log(
//       `Queue delay: ${
//         delayMinutes
//       } minutes`
//     );

//     log(
//       `Queue processor: every ${processCheckSeconds} seconds`
//     );
//   }
// );








// new one  missing invoice send atuo ( 12 am,12pm)






import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import express from "express";
import cors from "cors";
import axios from "axios";
import fs from "fs";
import FormData from "form-data";
import { createCboStorage } from "./cboStorage.js";

const app = express();

const INDIA_DATE_FORMATTER = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit",
});
function toIndiaDateKey(date) {
  const values = {};
  for (const part of INDIA_DATE_FORMATTER.formatToParts(date)) {
    if (part.type !== "literal") values[part.type] = part.value;
  }
  return `${values.year}-${values.month}-${values.day}`;
}

const INVOICE_DOCUMENT_TYPES = new Set(["RV", "DR", "DZ", "DG"]);

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);




dotenv.config({
  path: path.join(__dirname, ".env"),
});


const cboStorage = createCboStorage();


function toCboText(value, maxLength = 500) {
  if (value === undefined || value === null || value === "") {
    return undefined;
  }

  return String(value).slice(0, maxLength);
}

function toCboJson(value, maxLength = 500) {
  if (value === undefined || value === null || value === "") {
    return undefined;
  }

  let result;

  try {
    result = typeof value === "string"
      ? value
      : JSON.stringify(value);
  } catch {
    result = String(value);
  }

  return result.slice(0, maxLength);
}

async function syncInvoiceFinalStatusToCbo(status, item, history = {}) {
  try {
    if (String(process.env.CBO_WRITES_ENABLED).toLowerCase() !== "true") {
      return false;
    }

   const invoiceKey = history.key || item?.key;

if (!invoiceKey) {
  log("CBO sync skipped: InvoiceKey is missing.");
  return false;
}
    // Preserve the original queue timestamp.
    // Do not generate a new timestamp for old invoices.
    if (!item.queuedAt) {
      log("CBO sync skipped: queuedAt is missing for", item.key);
      return false;
    }

    const normalizedStatus = String(status || "").toUpperCase();

    if (!["SENT", "FAILED", "DUPLICATE"].includes(normalizedStatus)) {
      log("CBO sync skipped: unsupported final status", normalizedStatus);
      return false;
    }

    const finalAt =
      normalizedStatus === "SENT"
        ? history.sentAt || new Date().toISOString()
        : normalizedStatus === "FAILED"
          ? history.failedAt || new Date().toISOString()
          : history.duplicateAt || new Date().toISOString();

    const changes = {
      InvoiceKey: toCboText(invoiceKey, 100),
      QueuedAt: item.queuedAt,
      ProcessAfter: item.processAfter || undefined,

      AccountingDocument: toCboText(
        history.accountingDoc || item.accountingDoc,
        20
      ),

      CompanyCode: toCboText(item.companyCode, 20),

      DocumentType: toCboText(
        history.accountingDocumentType ||
        item.accountingDocumentType,
        20
      ),

      Customer: toCboText(
        history.customerCode || item.customerCode,
        20
      ),

      ProfitCenter: toCboText(
        history.profitCenter || item.profitCenter,
        20
      ),

      IneburaClient: toCboText(
        history.client || item.client,
        20
      ),

      InvoiceNumber: toCboText(
        history.invoiceNo ||
        history.preparedInvoiceNo ||
        item.invoiceNo ||
        item.preparedInvoiceNo,
        20
      ),

      ProcessingStatus: normalizedStatus,

      RetryCount: Number(
        history.retryCount ?? item.retryCount ?? 0
      ),

      LastAttemptAt:
        history.lastRetryDate ||
        history.lastAttemptAt ||
        finalAt,

      LastUpdatedAt: new Date().toISOString(),

     LastError:
  normalizedStatus === "SENT"
    ? null
    : toCboText(
        history.lastRetryError ||
        history.error ||
        item.lastRetryError ||
        item.error,
        500
      ),

     INEBURAResponse: toCboJson(
  history.ineburaResponse ||
  history.response?.ineburaResponse ||
  item.response?.ineburaResponse,
  500
),

      RetryBlocked: Boolean(
        history.retryBlocked || item.retryBlocked
      ),
    };

    if (normalizedStatus === "SENT") {
      changes.SentAt = finalAt;
    } else if (normalizedStatus === "FAILED") {
      changes.FailedAt = finalAt;
    } else {
      changes.DuplicateAt = finalAt;
    }

    // Remove undefined fields so they are not sent to SAP.
    for (const field of Object.keys(changes)) {
      if (changes[field] === undefined) {
        delete changes[field];
      }
    }

    if (normalizedStatus === "SENT") {
      await cboStorage.markSent(invoiceKey, changes);
    } else if (normalizedStatus === "FAILED") {
     await cboStorage.markFailed(invoiceKey, changes);
    } else {
     await cboStorage.markDuplicate(invoiceKey, changes);
    }

    log(`CBO final status updated: ${item.key} - ${normalizedStatus}`);
    return true;
  } catch (error) {
    const detail = error.response?.data ? JSON.stringify(error.response.data).slice(0, 600) : "";
    log(`CBO final status update failed for ${item?.key}:`, error.message, detail);
    return false;
  }
}


/* =========================================================
   SERVER CONFIGURATION
========================================================= */

const PORT = Number(process.env.PORT || 5000);
const configuredDelayMinutes = Number(
  process.env.DELAY_MINUTES || 45
);
const delayMinutes =
  Number.isFinite(configuredDelayMinutes) &&
  configuredDelayMinutes > 0
    ? configuredDelayMinutes
    : 10;
const configuredPreparationDelayMinutes = Number(
  process.env.PREPARATION_DELAY_MINUTES || 30
);
const preparationDelayMinutes =
  Number.isFinite(configuredPreparationDelayMinutes) &&
  configuredPreparationDelayMinutes >= 0 &&
  configuredPreparationDelayMinutes < delayMinutes
    ? configuredPreparationDelayMinutes
    : Math.max(0, delayMinutes - 15);
    // Missing invoice timing
const MISSING_PREPARATION_DELAY_MINUTES = 30;
const MISSING_ADDITIONAL_WAIT_MINUTES = 15;

const configuredProcessCheckSeconds = Number(
  process.env.PROCESS_CHECK_SECONDS || 1
);
const processCheckSeconds =
  Number.isFinite(configuredProcessCheckSeconds) &&
  configuredProcessCheckSeconds > 0
    ? configuredProcessCheckSeconds
    : 1;

app.use(
  cors({
    origin: "*",
    credentials: false,
  })
);

app.use(express.json({ limit: "50mb" }));

/* =========================================================
   FILE-BASED STATE
========================================================= */

const DATA_DIR = path.join(__dirname, "data");
const STATE_FILE = path.join(DATA_DIR, "state.json");
const MANUAL_RECONCILIATION_FILE = path.join(
  DATA_DIR,
  "manual-reconciliation.json"
);
const PDF_DIR = path.join(DATA_DIR, "prepared-pdfs");

const MISSING_INVOICE_JOB_FILE = path.join(
  DATA_DIR,
  "missing-invoice-job.json"
);

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(PDF_DIR, { recursive: true });

// Missing invoice job state is stored separately from the main state file.

const DEFAULT_MISSING_INVOICE_JOB_STATE = {
  initialScanCompleted: false,
  lastSuccessfulFullDate: null,
  lastRecoveryAt: null,
  invoiceResults: {},
  midnightRun: {
    status: "NOT_RUN",
    startedAt: null,
    completedAt: null,
    error: null,
  },
  noonRun: {
    status: "NOT_RUN",
    startedAt: null,
    completedAt: null,
    error: null,
  },
  recoveryRun: {
    status: "NOT_RUN",
    startedAt: null,
    completedAt: null,
    error: null,
  },
};

function loadMissingInvoiceJobState() {
  try {
    if (!fs.existsSync(MISSING_INVOICE_JOB_FILE)) {
      return structuredClone(
        DEFAULT_MISSING_INVOICE_JOB_STATE
      );
    }

    const savedState = JSON.parse(
      fs.readFileSync(MISSING_INVOICE_JOB_FILE, "utf8")
    );
    return {
      ...structuredClone(DEFAULT_MISSING_INVOICE_JOB_STATE),
      ...savedState,
      invoiceResults:
        savedState.invoiceResults &&
        typeof savedState.invoiceResults === "object" &&
        !Array.isArray(savedState.invoiceResults)
          ? savedState.invoiceResults
          : {},
      midnightRun: {
        ...DEFAULT_MISSING_INVOICE_JOB_STATE.midnightRun,
        ...savedState.midnightRun,
      },
      noonRun: {
        ...DEFAULT_MISSING_INVOICE_JOB_STATE.noonRun,
        ...savedState.noonRun,
      },
      recoveryRun: {
        ...DEFAULT_MISSING_INVOICE_JOB_STATE.recoveryRun,
        ...savedState.recoveryRun,
      },
    };
  } catch (error) {
    log(
      "[MISSING] Job state read error:",
      error.message
    );

    throw error;
  }
}

let missingInvoiceJobState =
  loadMissingInvoiceJobState();

function saveMissingInvoiceJobState() {
  const tempFile =
    `${MISSING_INVOICE_JOB_FILE}.tmp`;

  fs.writeFileSync(
    tempFile,
    JSON.stringify(missingInvoiceJobState)
  );

  fs.renameSync(
    tempFile,
    MISSING_INVOICE_JOB_FILE
  );
}

const interruptedMissingRuns = [];
for (const [runType, runState] of [
  ["MIDNIGHT", missingInvoiceJobState.midnightRun],
  ["NOON", missingInvoiceJobState.noonRun],
  ["RECOVERY", missingInvoiceJobState.recoveryRun],
]) {
  if (runState.status !== "RUNNING") continue;
  runState.status = "INTERRUPTED";
  runState.completedAt = new Date().toISOString();
  runState.error =
    "Backend restarted before this scan completed. Existing queue items are preserved.";
  interruptedMissingRuns.push(runType);
}
if (interruptedMissingRuns.length > 0) {
  saveMissingInvoiceJobState();
  log(
    "[MISSING] Marked interrupted runs after backend restart:",
    interruptedMissingRuns.join(", ")
  );
}


const emptyState = {
  queue: [],
  missingQueue: [],
  sent: {},
  failed: {},
  duplicates: {},
  lastSyncAt: null,
  lastSyncResult: null,
};

function getAccountingDocumentType(row) {
  return normalize(row?.AccountingDocumentType).toUpperCase();
}

function getItemAccountingDocumentType(item) {
  const payload = Array.isArray(item.preparedPayload)
    ? item.preparedPayload[0]
    : item.preparedPayload;

  return normalize(
    item.preparedAccountingDocumentType ||
      item.accountingDocumentType ||
      payload?.["Document Type"]
  ).toUpperCase();
}

function getIneburaRejection(result) {
  if (!result || typeof result !== "object") {
    return "";
  }

  const rejectedCount = Number(result.rejected || 0);
  const rejectedInvoices = Array.isArray(result.invoices)
    ? result.invoices.filter(
        (invoice) =>
          String(invoice.status || "").toUpperCase() ===
          "REJECTED"
      )
    : [];

  if (
    result.success !== false &&
    rejectedCount === 0 &&
    rejectedInvoices.length === 0
  ) {
    return "";
  }

  const rejectionDetails = rejectedInvoices
    .map(
      (invoice) =>
        `${invoice.invoiceNo || invoice.index || "Invoice"}: ${invoice.reason || "Rejected"}`
    )
    .join("; ");

  return (
    `INEBURA rejected invoice${rejectedCount === 1 ? "" : "s"}` +
    (rejectionDetails
      ? `: ${rejectionDetails}`
      : result.message
        ? `: ${result.message}`
        : "")
  );
}

function isIneburaDuplicateRejection(message) {
  return /deduplication check on client and invoice no|invoice already exists in authorized invoices/i
    .test(message);
}

function moveDuplicateFailureToHistory(key, item) {
  if (!isIneburaDuplicateRejection(item.error || "")) {
    return false;
  }

  if (state.sent[key]) {
    delete state.failed[key];
    delete state.duplicates[key];
    const sentQueueItem = findQueueItem(key);
    if (sentQueueItem) {
      sentQueueItem.status = "SENT";
      sentQueueItem.error = null;
      sentQueueItem.duplicateAt = null;
      sentQueueItem.updatedAt = new Date().toISOString();
    }
    return true;
  }

  const duplicateAt =
    item.failedAt || new Date().toISOString();
  state.duplicates[key] = {
    ...item,
    status: "DUPLICATE",
    duplicateAt,
  };

  const queueItem = findQueueItem(key);
  if (queueItem) {
    queueItem.status = "DUPLICATE";
    queueItem.error = item.error;
    queueItem.duplicateAt = duplicateAt;
    queueItem.updatedAt = duplicateAt;
  }

  delete state.failed[key];
  return true;
}

function loadState() {
  try {
    if (!fs.existsSync(STATE_FILE)) {
      fs.writeFileSync(
        STATE_FILE,
        JSON.stringify(emptyState, null, 2)
      );

      return structuredClone(emptyState);
    }

    return JSON.parse(
      fs.readFileSync(STATE_FILE, "utf8")
    );
  } catch (error) {
    console.error(
      "State load error:",
      error.message
    );

    return structuredClone(emptyState);
  }
}

let state = loadState();
state.queue = Array.isArray(state.queue) ? state.queue : [];
state.missingQueue = Array.isArray(state.missingQueue)
  ? state.missingQueue
  : [];
state.duplicates ||= {};
state.queue.push(...state.missingQueue);
state.missingQueue = [];

let correctedRejectedSentRecords = false;
let adjustedQueueDeadlines = false;
let skippedOlderQueueItems = false;
let migratedQueuePostingDates = false;
let clearedStaleFailureRecords = false;
let migratedDuplicateFailures = false;
let migratedFailedHistoryFields = false;
let migratedQueueFailures = false;
let recoveredProcessingItems = false;
let resetEarlyPreparations = false;
let resetPostalCodeCityPreparations = false;
let skippedPreviousDayQueueItems = 0;

for (const [key, item] of Object.entries(state.failed)) {
  migratedDuplicateFailures =
    moveDuplicateFailureToHistory(key, item) ||
    migratedDuplicateFailures;
}

for (const [key, item] of Object.entries(state.failed)) {
  const history = createFailedInvoiceHistory(
    { ...item, key: item.key || key },
    item.error || item.errorMessage || "",
    item.failedAt || item.lastRetryDate || new Date().toISOString()
  );
  if (
    item.sapCreatedDate === undefined ||
    item.customerCode === undefined ||
    item.client === undefined ||
    item.retryCount === undefined ||
    item.lastRetryDate === undefined ||
    item.lastRetryStatus === undefined ||
    item.lastRetryError === undefined ||
    item.errorMessage === undefined ||
    item.invoiceNumber === undefined ||
    item.accountingDocument === undefined
  ) {
    state.failed[key] = history;
    migratedFailedHistoryFields = true;
  }
}

for (const item of state.queue) {
  const key = item.key;
  if (
    String(item.status || "").toUpperCase() !== "FAILED" ||
    !key ||
    state.failed[key] ||
    state.sent[key] ||
    state.duplicates[key]
  ) {
    continue;
  }

  state.failed[key] = createFailedInvoiceHistory(
    item,
    item.error || item.preparationError || "Invoice failed without an error message.",
    item.failedAt || item.updatedAt || new Date().toISOString()
  );
  migratedQueueFailures = true;
}

for (const item of state.queue) {
  if (item.status === "PROCESSING") {
    item.status = "QUEUED";
    item.updatedAt = new Date().toISOString();
    recoveredProcessingItems = true;
  }

  const preparedInvoice = Array.isArray(item.preparedPayload)
    ? item.preparedPayload[0]
    : item.preparedPayload;
  if (
  item.status === "QUEUED" &&
  item.preparationStatus === "READY" &&
  preparedInvoice
) {
  item.preparationStatus = "WAITING";
  item.preparationError = null;
  item.preparedAt = null;
  item.preparedPayload = null;
  item.preparedBillingDocument = null;
  item.preparedBillingDocumentCandidates = null;
  item.preparedAccountingDocumentType = null;
  item.preparedCreationDate = null;
  item.preparedPostingDate = null;
  item.preparedInvoiceNo = null;
  item.preparedAccountingDoc = null;
  item.preparedKey = null;
  item.preparedPdfPath = null;

  resetPostalCodeCityPreparations = true;
}

  const preparationQueuedAt = new Date(item.queuedAt).getTime();
  const preparedAt = new Date(item.preparedAt).getTime();
const preparationStartsAt =
  preparationQueuedAt +
  getItemPreparationDelayMinutes(item) * 60 * 1000;
  if (
    item.status === "QUEUED" &&
    item.preparationStatus === "READY" &&
    Number.isFinite(preparationQueuedAt) &&
    (!Number.isFinite(preparedAt) || preparedAt < preparationStartsAt)
  ) {
    item.preparationStatus = "WAITING";
    item.preparationError = null;
    item.preparedAt = null;
    item.preparedPayload = null;
    item.preparedBillingDocument = null;
    item.preparedBillingDocumentCandidates = null;
    item.preparedAccountingDocumentType = null;
    item.preparedCreationDate = null;
    item.preparedPostingDate = null;
    item.preparedInvoiceNo = null;
    item.preparedAccountingDoc = null;
    item.preparedKey = null;
    item.preparedPdfPath = null;
    resetEarlyPreparations = true;
  }


  const storedPostingDate = getItemPostingDate(item);

  if (
    storedPostingDate &&
    !item.preparedPostingDate &&
    !item.sapPostingDate
  ) {
    item.preparedPostingDate = storedPostingDate;
    migratedQueuePostingDates = true;
  }

  if (
    ["QUEUED", "PROCESSING"].includes(item.status) &&
    !storedPostingDate
  ) {
    item.status = "SKIPPED";
    item.error =
      "Not processed: SAP posting date is missing from the queued invoice.";
    item.updatedAt = new Date().toISOString();
    skippedOlderQueueItems = true;
    continue;
  }

  const storedEligibilityDate = getItemEligibilityDate(item);

if (
  ["QUEUED", "PROCESSING"].includes(item.status) &&
  !storedEligibilityDate
) {
  item.status = "SKIPPED";
  item.error =
    "Not processed: SAP eligibility date is missing from the queued invoice.";
  item.updatedAt = new Date().toISOString();
  skippedOlderQueueItems = true;
  continue;
}



 if (
  ["QUEUED", "PROCESSING"].includes(item.status) &&
  !isMissingInvoiceItem(item) &&
  skipPreviousDayQueueItem(item)
) {
    skippedPreviousDayQueueItems += 1;
    continue;
  }

  if (
    item.status !== "QUEUED" ||
    !item.queuedAt ||
    !item.processAfter
  ) {
    continue;
  }

  const queuedAt = new Date(item.queuedAt).getTime();
  const currentDeadline =
    new Date(item.processAfter).getTime();
  const configuredDeadline =
  queuedAt +
  (
    isMissingInvoiceItem(item)
      ? MISSING_PREPARATION_DELAY_MINUTES +
        MISSING_ADDITIONAL_WAIT_MINUTES
      : delayMinutes
  ) * 60 * 1000;

  if (
    Number.isFinite(queuedAt) &&
    Number.isFinite(currentDeadline) &&
    configuredDeadline !== currentDeadline
  ) {
    item.processAfter =
      new Date(configuredDeadline).toISOString();
    adjustedQueueDeadlines = true;
  }
}

for (const [key, sentRecord] of Object.entries(state.sent)) {
  const rejection =
    getIneburaRejection(sentRecord.ineburaResponse);

  if (!rejection) {
    continue;
  }

  delete state.sent[key];
  correctedRejectedSentRecords = true;

  for (const item of state.queue) {
    if (item.key === key && item.status === "SENT") {
      item.status = "FAILED";
      item.error = rejection;
      item.failedAt = new Date().toISOString();
      item.updatedAt = item.failedAt;
      state.failed[key] = createFailedInvoiceHistory(
        item,
        rejection,
        item.failedAt
      );
    }
  }
}

for (const key of Object.keys(state.failed)) {
  if (state.sent[key]) {
    delete state.failed[key];
    clearedStaleFailureRecords = true;
  }
}

let migratedMissingQueueItems = 0;
state.queue = state.queue.filter((item) => {
  if (!isMissingInvoiceItem(item)) return true;
  state.missingQueue.push(item);
  migratedMissingQueueItems += 1;
  return false;
});

let syncRunning = false;
let processRunning = false;
let failedRetryRunning = false;
let failedRetryProgress = null;
let activeSendCount = 0;
let activeMissingSendCount = 0;
let lastPreparationAt = 0;
let lastMissingPreparationAt = 0;
const preparingQueueIds = new Set();
const preparingMissingQueueIds = new Set();
const activeInvoiceLocks = new Set();

function acquireInvoiceLock(key) {
  const invoiceKey = String(key || "").trim();
  if (!invoiceKey || activeInvoiceLocks.has(invoiceKey)) {
    return false;
  }

  activeInvoiceLocks.add(invoiceKey);
  return true;
}

function releaseInvoiceLock(key) {
  activeInvoiceLocks.delete(String(key || "").trim());
}

let saveStateTimer = null;
function saveStateNow() {
  const tempFile = `${STATE_FILE}.tmp`;
  fs.writeFileSync(tempFile, JSON.stringify(state));
  fs.renameSync(tempFile, STATE_FILE);
}
function saveState() {
  if (saveStateTimer) return;
  saveStateTimer = setTimeout(() => {
    saveStateTimer = null;
    try { saveStateNow(); } catch (error) { log("State save failed:", error.message); }
  }, 300);
}
function flushStateOnExit() {
  if (saveStateTimer) { clearTimeout(saveStateTimer); saveStateTimer = null; }
  try { saveStateNow(); } catch {}
}
process.on("SIGINT", () => { flushStateOnExit(); process.exit(0); });
process.on("SIGTERM", () => { flushStateOnExit(); process.exit(0); });

function loadManualReconciliation() {
  try {
    if (!fs.existsSync(MANUAL_RECONCILIATION_FILE)) {
      return { queue: [], progress: null };
    }

    const saved = JSON.parse(
      fs.readFileSync(MANUAL_RECONCILIATION_FILE, "utf8")
    );
    return {
      queue: Array.isArray(saved.queue) ? saved.queue : [],
      progress: saved.progress || null,
    };
  } catch (error) {
    console.error("Manual reconciliation state load error:", error.message);
    throw error;
  }
}

let manualReconciliation = loadManualReconciliation();
let manualRecoveryNeeded = false;
let interruptedManualItems = 0;

for (const item of manualReconciliation.queue) {
  if (item.status === "PROCESSING" || item.status === "QUEUED") {
    item.status = "FAILED";
    item.error = "Manual reconciliation was interrupted by a server restart.";
    item.updatedAt = new Date().toISOString();
    interruptedManualItems += 1;
    manualRecoveryNeeded = true;
  }
}
if (manualReconciliation.progress?.status === "RUNNING") {
  manualReconciliation.progress.status = "FAILED";
  manualReconciliation.progress.failed =
    (Number(manualReconciliation.progress.failed) || 0) +
    interruptedManualItems;
  manualReconciliation.progress.processed = Math.min(
    manualReconciliation.progress.total,
    (Number(manualReconciliation.progress.processed) || 0) +
      interruptedManualItems
  );
  manualReconciliation.progress.processing = 0;
  manualReconciliation.progress.currentInvoice = "";
  manualReconciliation.progress.completedAt = new Date().toISOString();
  manualReconciliation.progress.latestErrors = [
    ...(manualReconciliation.progress.latestErrors || []),
    {
      error: "Manual reconciliation was interrupted by a server restart.",
      status: "FAILED",
    },
  ].slice(-10);
  manualRecoveryNeeded = true;
}

function saveManualReconciliation() {
  const tempFile = `${MANUAL_RECONCILIATION_FILE}.tmp`;
  fs.writeFileSync(tempFile, JSON.stringify(manualReconciliation, null, 2));
  fs.renameSync(tempFile, MANUAL_RECONCILIATION_FILE);
}

if (manualRecoveryNeeded) {
  saveManualReconciliation();
}

// // Keep completed invoice records and unused PDFs for 1 day (24 hours).
const INVOICE_RETENTION_MS = 1 * 24 * 60 * 60 * 1000;

// Run cleanup every hour.
// const PDF_CLEANUP_INTERVAL_MS = 60 * 60 * 1000;

// ===== CBO 30-DAY CLEANUP HELPER =====
async function cleanupCboRecords() {
  try {
    const result = await cboStorage.deleteExpiredRecords();
    log(`[CBO cleanup] checked ${result.checked} records, deleted ${result.deleted}`);
  } catch (err) {
    log('[CBO cleanup] FAILED:', err.message);
  }
}
// ===== END CBO HELPER =====


function getInvoiceRetentionTimestamp(item) {
  const retentionDate =
    item.sentAt ||
    item.failedAt ||
    item.duplicateAt ||
    item.updatedAt ||
    item.queuedAt ||
    item.preparedAt ||
    item.sapCreationDate ||
    item.preparedCreationDate;

  const parsedDate = parseDate(retentionDate);
  return parsedDate ? parsedDate.getTime() : null;
}

function cleanupExpiredInvoiceData() {
  const expirationTime = Date.now() - INVOICE_RETENTION_MS;
  let deletedRecords = 0;

  for (const queueName of ["queue", "missingQueue"]) {
    state[queueName] = state[queueName].filter((item) => {
      if (["QUEUED", "PROCESSING"].includes(item.status)) {
        return true;
      }

      const timestamp = getInvoiceRetentionTimestamp(item);
      if (timestamp === null || timestamp > expirationTime) {
        return true;
      }

      deletedRecords += 1;
      return false;
    });
  }

 

  if (deletedRecords > 0) {
    saveState();
    log(
     `Invoice retention cleanup deleted ${deletedRecords} invoice record(s) older than 1 day.`
    );
  }
}

function cleanupExpiredPreparedPdfs() {
  const expirationTime = Date.now() - INVOICE_RETENTION_MS;
  const activePdfPaths = new Set(
    getAllQueueItems()
      .filter((item) =>
        ["QUEUED", "PROCESSING"].includes(item.status)
      )
      .map((item) =>
        item.preparedPdfPath
          ? path.resolve(item.preparedPdfPath)
          : ""
      )
      .filter(Boolean)
  );
  let deletedCount = 0;

  for (const entry of fs.readdirSync(PDF_DIR, { withFileTypes: true })) {
    if (!entry.isFile() || path.extname(entry.name).toLowerCase() !== ".pdf") {
      continue;
    }

    const pdfPath = path.join(PDF_DIR, entry.name);
    if (activePdfPaths.has(path.resolve(pdfPath))) {
      continue;
    }

    const stats = fs.statSync(pdfPath);
    if (stats.mtimeMs > expirationTime) {
      continue;
    }

    fs.unlinkSync(pdfPath);
    deletedCount += 1;
  }

  if (deletedCount > 0) {
    log(
     `PDF retention cleanup deleted ${deletedCount} prepared PDF(s) older than 1 day.`
    );
  }
}

if (
  correctedRejectedSentRecords ||
  adjustedQueueDeadlines ||
  skippedOlderQueueItems ||
  migratedQueuePostingDates ||
  clearedStaleFailureRecords ||
  migratedDuplicateFailures ||
  migratedFailedHistoryFields ||
  migratedQueueFailures ||
  recoveredProcessingItems ||
  migratedMissingQueueItems ||
  resetEarlyPreparations ||
  resetPostalCodeCityPreparations ||
  skippedPreviousDayQueueItems
) {
  saveStateNow();
  if (correctedRejectedSentRecords) {
    console.warn(
      "Moved previously rejected INEBURA invoices from SENT to FAILED."
    );
  }
  if (adjustedQueueDeadlines) {
    console.log(
      `Updated queued invoice deadlines to the configured ${delayMinutes}-minute delay.`
    );
  }
  if (skippedOlderQueueItems) {
    console.log(
      "Skipped queued invoices with no saved SAP posting date."
    );
  }
  if (migratedQueuePostingDates) {
    console.log(
      "Recovered missing queued SAP posting dates from validated invoice payloads."
    );
  }
  if (clearedStaleFailureRecords) {
    console.log(
      "Cleared failed records for invoices already accepted by INEBURA."
    );
  }
  if (migratedDuplicateFailures) {
    console.log(
      "Moved INEBURA duplicate rejections from Failed to Already Exists."
    );
  }
  if (recoveredProcessingItems) {
    console.warn(
      "Requeued invoices left in PROCESSING when the backend stopped; INEBURA duplicate checks will prevent a second invoice from being created."
    );
  }
  if (migratedMissingQueueItems > 0) {
    log(
      `Moved ${migratedMissingQueueItems} missing invoice item(s) to the separate queue.`
    );
  }
  if (resetEarlyPreparations) {
    console.log(
      `Reset invoice checks completed before the ${preparationDelayMinutes}-minute check window.`
    );
  }
  if (resetPostalCodeCityPreparations) {
    console.log(
      "Reset queued invoice payloads that used the postal code in the City field; they will be prepared again with the SAP city name."
    );
  }
  if (skippedPreviousDayQueueItems) {
    console.log(
      `Skipped ${skippedPreviousDayQueueItems} unresolved invoice(s) with a prior-day SAP Posting Date; carry-forward is disabled.`
    );
  }
}

/* =========================================================
   LOGGING
========================================================= */

function log(...args) {
  console.log(
    new Date().toISOString(),
    ...args
  );
}

/* =========================================================
   ENVIRONMENT HELPERS
========================================================= */

function required(name) {
  if (!process.env[name]) {
    throw new Error(
      `Missing environment variable: ${name}`
    );
  }

  return process.env[name];
}

/* =========================================================
   GENERAL HELPERS
========================================================= */

function isMissingInvoiceItem(item) {
  return (
    item?.isMissingInvoice === true ||
    item?.source === "MISSING_INVOICE_AUTO"
  );
}

function getAllQueueItems() {
  return [...state.queue, ...state.missingQueue];
}

function getQueueArrayForItem(item) {
  return isMissingInvoiceItem(item)
    ? state.missingQueue
    : state.queue;
}

function findQueueItem(key) {
  return getAllQueueItems().find((item) => item.key === key);
}

function findActiveQueueItem(key, excludeId = null) {
  return getAllQueueItems().find(
    (item) =>
      item.key === key &&
      item.id !== excludeId &&
      ["QUEUED", "PROCESSING"].includes(item.status)
  );
}

function getItemPreparationDelayMinutes(item) {
  return isMissingInvoiceItem(item)
    ? MISSING_PREPARATION_DELAY_MINUTES
    : preparationDelayMinutes;
}

function getItemAdditionalWaitMinutes(item) {
  return isMissingInvoiceItem(item)
    ? MISSING_ADDITIONAL_WAIT_MINUTES
    : Math.max(
        0,
        delayMinutes - preparationDelayMinutes
      );
}

function getItemProcessAfterPreparation(item, preparedAt = new Date()) {
  const additionalMinutes =
    getItemAdditionalWaitMinutes(item);

  return new Date(
    preparedAt.getTime() +
    additionalMinutes * 60 * 1000
  ).toISOString();
}


function normalize(value) {
  if (
    value === null ||
    value === undefined
  ) {
    return "";
  }

  return String(value).trim();
}



function parseDate(value) {
  if (!value) {
    return null;
  }

  const dateOnlyMatch = String(value).match(
    /^(\d{2})[-/](\d{2})[-/](\d{4})$/
  );

  if (dateOnlyMatch) {
    const day = Number(dateOnlyMatch[1]);
    const month = Number(dateOnlyMatch[2]);
    const year = Number(dateOnlyMatch[3]);
    const date = new Date(Date.UTC(year, month - 1, day));

    if (
      date.getUTCFullYear() !== year ||
      date.getUTCMonth() !== month - 1 ||
      date.getUTCDate() !== day
    ) {
      return null;
    }

    return date;
  }

  // SAP OData V2 date format:
  // /Date(1791244800000)/
  const sapDateMatch = String(value).match(
    /^\/Date\((\d+)(?:[+-]\d+)?\)\/$/
  );

  if (sapDateMatch) {
    const date = new Date(Number(sapDateMatch[1]));

    if (!Number.isNaN(date.getTime())) {
      return date;
    }

    return null;
  }
  // Normal JavaScript/ISO date
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return null;
  }
  return date;
}

function formatDDMMYYYY(value) {
  const date = parseDate(value);

  if (!date) {
    return "";
  }

  return (
    `${String(date.getDate()).padStart(2, "0")}-` +
    `${String(date.getMonth() + 1).padStart(2, "0")}-` +
    `${date.getFullYear()}`
  );
}

function formatInvoiceDueDate(value) {
  const slashDateMatch = normalize(value).match(
    /^(\d{2})\/(\d{2})\/(\d{4})$/
  );

  if (slashDateMatch) {
    const [, day, month, year] = slashDateMatch;
    const date = new Date(
      Number(year),
      Number(month) - 1,
      Number(day)
    );

    if (
      date.getFullYear() === Number(year) &&
      date.getMonth() === Number(month) - 1 &&
      date.getDate() === Number(day)
    ) {
      return `${day}-${month}-${year}`;
    }

    return "";
  }

  return formatDDMMYYYY(value);
}

function formatMonthYear(value) {
  const date = parseDate(value);

  if (!date) {
    return "";
  }

  return date.toLocaleString(
    "en-US",
    {
      month: "long",
      year: "numeric",
    }
  );
}

function getTodaySAPKeyDate() {
  return toIndiaDateKey(new Date());
}

// function isTodayInvoice(row) {
//   return isTodayRecord(
//     row.PostingDate || row["Posting Date"]
//   );
// }


function getInvoiceEligibilityDate(row) {
  const documentType = getAccountingDocumentType(row);

  if (documentType === "DZ" || documentType === "DG") {
    return row.AccountingDocumentCreationDate || "";
  }

  return row.PostingDate || row["Posting Date"] || "";
}

function isTodayInvoice(row) {
  return isTodayRecord(getInvoiceEligibilityDate(row));
}

// KEEP this existing function
function getItemPostingDate(item) {
  if (item.preparedPostingDate || item.sapPostingDate) {
    return item.preparedPostingDate || item.sapPostingDate;
  }

  const payload = Array.isArray(item.preparedPayload)
    ? item.preparedPayload[0]
    : item.preparedPayload;

  return payload?.["Posting Date"] || "";
}

function getItemEligibilityDate(item) {
  const documentType = getItemAccountingDocumentType(item);

  if (documentType === "DZ" || documentType === "DG") {
    return item.preparedCreationDate || item.sapCreationDate || "";
  }

  return (
    item.preparedPostingDate ||
    item.sapPostingDate ||
    getItemPostingDate(item)
  );
}

function skipPreviousDayQueueItem(
  item,
  eligibilityDate = getItemEligibilityDate(item)
) {
  if (!eligibilityDate || isTodayRecord(eligibilityDate)) {
    return false;
  }

  const documentType = getItemAccountingDocumentType(item);
  const dateLabel =
    documentType === "DZ" || documentType === "DG"
      ? "Creation Date"
      : "Posting Date";

  const skippedAt = new Date().toISOString();

  item.status = "SKIPPED";
  item.error =
    `Not processed: SAP ${dateLabel} ${formatDDMMYYYY(eligibilityDate) || eligibilityDate} ` +
    `is not today (${getTodaySAPKeyDate()}); carry-forward is disabled.`;

  item.skippedAt = skippedAt;
  item.updatedAt = skippedAt;

  return true;
}




function isTodayRecord(dateValue) {
  if (!dateValue) return false;
  const date = parseDate(dateValue);
  if (!date || Number.isNaN(date.getTime())) return false;
  return toIndiaDateKey(date) === getTodaySAPKeyDate();
}

function getIndiaDateKey(dateValue) {
  const date = parseDate(dateValue);
  if (!date || Number.isNaN(date.getTime())) return "";
  return toIndiaDateKey(date);
}

function getInvoiceCreationDate(item) {
  return (
    item.sapCreationDate ||
    item.preparedCreationDate ||
    ""
  );
}

function getFailedInvoiceDateRange(now = new Date()) {
  const endDate = getIndiaDateKey(now);
  const end = new Date(`${endDate}T00:00:00.000Z`);
  end.setUTCDate(1);
  end.setUTCMonth(end.getUTCMonth() - 1);
  return {
    startDate: end.toISOString().slice(0, 10),
    endDate,
  };
}

function getFailedInvoiceHistoryDate(item) {
  const createdDate =
    item.sapCreatedDate ||
    getInvoiceCreationDate(item) ||
    item.failedAt;
  return getIndiaDateKey(createdDate);
}

function isWithinFailedInvoiceRetryRange(item, range = getFailedInvoiceDateRange()) {
  const relevantDates = [
    getFailedInvoiceHistoryDate(item),
    getIndiaDateKey(item.failedAt),
    getIndiaDateKey(item.lastRetryDate),
  ].filter(Boolean);

  return relevantDates.some(
    (date) => date >= range.startDate && date <= range.endDate
  );
}

function normalizeHistoryStatus(value) {
  const status = String(value || "")
    .trim()
    .toUpperCase();

  if (
    ["SENT", "SUCCESS", "SUCCESSFUL", "COMPLETED"].includes(status)
  ) {
    return "SENT";
  }

  if (
    ["FAILED", "FAILURE", "ERROR"].includes(status)
  ) {
    return "FAILED";
  }

  if (
    ["QUEUED", "PENDING"].includes(status)
  ) {
    return "QUEUED";
  }

  if (status === "PROCESSING") {
    return "PROCESSING";
  }

  if (status === "READY") {
    return "READY";
  }

  if (status === "DUPLICATE") {
    return "DUPLICATE";
  }

  return status;
}

async function buildDailyInvoiceReport(dateKey) {
  const [rvDrRows, dzRows, dgRows] = await Promise.all([
    dailyHistoryFetchRvDrRows(dateKey),
    fetchHistoricalDZAgingRows(dateKey, dateKey),
    fetchHistoricalDGAgingRows(dateKey, dateKey),
  ]);
  const allSapRows = [...rvDrRows, ...dzRows, ...dgRows];

  const cboMap = new Map();
  const cboBusinessKeyMap = new Map();
  const cboAccountingDocumentMap = new Map();
  const cboTypedAccountingDocumentMap = new Map();
  for await (const record of cboStorage.readRecords({
    query: {
      $select: "InvoiceKey,ProcessingStatus,SentAt,FailedAt,DuplicateAt,LastError,CompanyCode,AccountingDocument,DocumentType,InvoiceNumber",
    },
  })) {
    const key = String(record.InvoiceKey || "").trim();
    const cboRecord = {
      status: normalizeHistoryStatus(record.ProcessingStatus),
      sentAt: record.SentAt,
      failedAt: record.FailedAt,
      duplicateAt: record.DuplicateAt,
      error: record.LastError || "",
    };
    if (key) {
      cboMap.set(key, cboRecord);
    }

    const businessKey = [
      normalize(record.CompanyCode),
      normalize(record.AccountingDocument),
      normalize(record.InvoiceNumber),
    ].join("|");
    if (businessKey !== "||") {
      cboBusinessKeyMap.set(businessKey, cboRecord);
    }

    const companyCode = normalize(record.CompanyCode);
    const accountingDocument = normalize(record.AccountingDocument);
    const documentType = normalize(record.DocumentType).toUpperCase();
    if (companyCode && accountingDocument) {
      const accountingDocumentKey = `${companyCode}|${accountingDocument}`;
      if (!cboAccountingDocumentMap.has(accountingDocumentKey)) {
        cboAccountingDocumentMap.set(accountingDocumentKey, cboRecord);
      } else if (
        cboAccountingDocumentMap.get(accountingDocumentKey) !== cboRecord
      ) {
        cboAccountingDocumentMap.set(accountingDocumentKey, null);
      }

      if (documentType) {
        cboTypedAccountingDocumentMap.set(
          `${accountingDocumentKey}|${documentType}`,
          cboRecord
        );
      }
    }
  }

  const invoiceMap = new Map();
  const unmatchedSapKeys = [];

  for (const row of allSapRows) {
    if (getManualDateKey(row.AccountingDocumentCreationDate) !== dateKey) continue;
    if (getCompanyCode(row) !== "1000") continue;

    const documentType = getAccountingDocumentType(row);
    if (!INVOICE_DOCUMENT_TYPES.has(documentType)) continue;

    const invoiceNo = getInvoiceNumber(row);
    const accountingDoc = getAccountingDoc(row);
    if (!invoiceNo || !accountingDoc) continue;

    const key = makeInvoiceKey(row);
    if (!key || key === "||" || invoiceMap.has(key)) continue;

    const businessKey = [
      getCompanyCode(row),
      getAccountingDoc(row),
      getInvoiceNumber(row),
    ].join("|");
    const accountingDocumentKey =
      `${getCompanyCode(row)}|${getAccountingDoc(row)}`;
    const typedAccountingDocumentKey =
      `${accountingDocumentKey}|${documentType}`;
    const cbo =
      cboMap.get(key) ||
      cboBusinessKeyMap.get(businessKey) ||
      cboTypedAccountingDocumentMap.get(typedAccountingDocumentKey) ||
      cboAccountingDocumentMap.get(accountingDocumentKey);
    const cboStatus = normalizeHistoryStatus(cbo?.status);

    if (!cbo && unmatchedSapKeys.length < 3) {
      unmatchedSapKeys.push(key);
    }

    const terminalCandidates = [
      { status: "SENT", timestamp: cbo?.sentAt },
      { status: "FAILED", timestamp: cbo?.failedAt },
      { status: "DUPLICATE", timestamp: cbo?.duplicateAt },
    ]
      .map((candidate) => ({
        ...candidate,
        time: Date.parse(candidate.timestamp),
      }))
      .filter((candidate) => Number.isFinite(candidate.time))
      .sort((a, b) => b.time - a.time);

    let integrationStatus = "MISSING";
    if (terminalCandidates.length) {
      integrationStatus = terminalCandidates[0].status;
    } else if (cboStatus) {
      integrationStatus = cboStatus;
    }

    invoiceMap.set(key, {
      ...getManualInvoicePreview(row, key),
      key,
      invoiceNo,
      accountingDoc,
      accountingDocumentType: documentType,
      creationDate: row.AccountingDocumentCreationDate,
      cboStatus: cboStatus || "Not found",
      integrationStatus,
      status: integrationStatus,
      signedPdfSent: null,
      error: integrationStatus === "FAILED"
        ? (cbo?.error || "")
        : "",
    });
  }

  const invoices = [...invoiceMap.values()].sort((a, b) =>
    String(a.invoiceNo).localeCompare(String(b.invoiceNo))
  );

  const sent = invoices.filter((x) => x.integrationStatus === "SENT").length;
  const failed = invoices.filter((x) => x.integrationStatus === "FAILED").length;
  const queued = invoices.filter((x) =>
    ["QUEUED", "PROCESSING", "READY"].includes(x.integrationStatus)
  ).length;
  const missing = invoices.filter(
    (x) => x.integrationStatus === "MISSING"
  ).length;
  const other = invoices.length - sent - failed - queued;

  log("[DAILY HISTORY]", {
    date: dateKey,
    sapRows: { rvdr: rvDrRows.length, dz: dzRows.length, dg: dgRows.length },
    cboRecords: cboMap.size,
    created: invoices.length,
    sent,
    failed,
    queued,
    missing,
    other,
    unmatchedSapKeys,
  });

  return {
    ok: true,
    date: dateKey,
    source: "SAP + CBO",
    created: invoices.length,
    sent,
    failed,
    queued,
    missing,
    other,
    invoices,
  };
}

async function dailyHistoryFetchRvDrRows(dateKey) {
  const client = getSAPClient();
  const basePath = required("SAP_AR_AGING_PATH").replace(/\/+$/, "");
  const endpoint =
    `${basePath}(P_KeyDate=datetime'${dateKey}T00:00:00')/Results`;
  const nextDate = new Date(
    new Date(`${dateKey}T00:00:00Z`).getTime() + 86400000
  ).toISOString().slice(0, 10);
  const dateFilter =
    `AccountingDocumentCreationDate ge datetime'${dateKey}T00:00:00' and ` +
    `AccountingDocumentCreationDate lt datetime'${nextDate}T00:00:00'`;
  const rows = [];
  let nextUrl = endpoint;
  let firstPage = true;

  try {
    while (nextUrl) {
      const response = await client.get(nextUrl, firstPage ? {
        params: {
          $top: process.env.SAP_AR_AGING_TOP || "1000",
          $filter: dateFilter,
          $orderby: "AccountingDocumentCreationDate desc,AccountingDocument desc",
          $format: "json",
        },
      } : undefined);
      const payload = response.data;
      rows.push(...getResultRows(payload));
      nextUrl = payload?.d?.__next || payload?.["@odata.nextLink"] || "";
      firstPage = false;
    }
  } catch (error) {
    const status = error.response?.status;
    if (status !== 400 && status !== 501) {
      throw error;
    }

    log(
      "[DAILY HISTORY] RV/DR creation-date filter unsupported; falling back to historical aging rows.",
      error.message
    );
    return fetchHistoricalAgingRows(dateKey);
  }

  return filterIntegrationCompanyCode(rows).filter(
    (row) => getManualDateKey(row.AccountingDocumentCreationDate) === dateKey
  );
}

/* =========================================================
   PROFIT CENTER CONFIGURATION
========================================================= */

function parseAllowedProfitCenters() {
    
  return (
    process.env.ALLOWED_PROFIT_CENTERS || ""
  )
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);
}

function isAllowedProfitCenter(
  profitCenter
) {
  const allowed =
    parseAllowedProfitCenters();

  /*
    If no profit centers are configured,
    allow everything.
  */

  if (!allowed.length) {
    return true;
  }

  return allowed.includes(
    profitCenter
  );
}

/* =========================================================
   SAP AXIOS CLIENT
========================================================= */

function getSAPClient(documentType = "RV") {
  const useDZCredentials = ["DZ", "DG"].includes(
    String(documentType).toUpperCase()
  );

  const baseURL = required("SAP_BASE_URL").replace(/\/+$/, "");

  const username = required(
    useDZCredentials ? "SAP_DZ_USERNAME" : "SAP_USERNAME"
  );

  const password = required(
    useDZCredentials ? "SAP_DZ_PASSWORD" : "SAP_PASSWORD"
  );

  return axios.create({
    baseURL,
    timeout: Number(process.env.SAP_TIMEOUT_MS || 60000),
    auth: { username, password },
    headers: { Accept: "application/json" },
  });
}


/* =========================================================
   ODATA RESULT HANDLER
========================================================= */

function getResultRows(payload) {
  /*
    OData V2
  */

  if (
    payload?.d?.results
  ) {
    return payload.d.results;
  }

  /*
    OData V4
  */

  if (
    Array.isArray(payload?.value)
  ) {
    return payload.value;
  }

  /*
    Direct array
  */

  if (Array.isArray(payload)) {
    return payload;
  }

  return [];
}

/* =========================================================
   SAP FIELD HELPERS
========================================================= */

function getAccountingDoc(row) {
  return normalize(
    row.AccountingDocument ||
      row.AccountingDocumentNumber ||
      row.AccountingDocNumber ||
      row.AccountingDocumentNo ||
      row.JournalEntry ||
      row.JournalEntryNumber
  );
}

function getCompanyCode(row) {
  return normalize(
    row.CompanyCode ||
      row.Company_Code ||
      row.Companycode
  );
}

function filterIntegrationCompanyCode(rows) {
  return rows.filter((row) => getCompanyCode(row) === "1000");
}

function getProfitCenter(row) {
  return normalize(
    row.SPROFIT_CENTRE ||
      row.ProfitCenter ||
      row.Profit_Center ||
      row.Profitcentre ||
      row.ProfitCentre
  );
}


// function getSAPCity(row) {
//   return normalize(row.CityName);
// }

function getSAPCity(row) {
  const preferredCity = normalize(row.YY1_City_PTD);

  if (preferredCity && preferredCity.toUpperCase() !== "MULTIPLE") {
    return preferredCity;
  }

  return normalize(row.CityName);
}


function getClientFromProfitCenter(profitCenter) {
  const clientByProfitCenter = {
    IFMSSAAAAA: "IFM",
    IFMCHAAAAA: "IFM",
    IFMPCAAAAA: "IFM",
    IFMHSAAAAA: "IFM",
    IFSCSAAAAA: "Food",
    IFMCCAAAAA: "IFM",
    IFSCSAAAFH: "Archer",
    IFSICAAAAA: "Food",
    IFMSSAAAFM: "Archer",
    IFMHEAAAAA: "IFM",
    IAMMETAAAA: "Hofincons",
    IAMGOVAAAA: "Hofincons",
    IAMINDAAAA: "Hofincons",
    IAMSMIAAAA: "Hofincons",
    IAMWDIAAAA: "Hofincons",
    IAMCPWAAAA: "Hofincons",
    IAMPWRAAAA: "Hofincons",
    IAMPANAAAA: "Hofincons",
    IAMOAGAAAA: "Hofincons",
    IAMDAMAAAA: "Hofincons",
    IAMPHAAAAA: "Hofincons",
    IAMREPAAAA: "Hofincons",
    IAMUTPAAAA: "Hofincons",
  };

  return clientByProfitCenter[
    normalize(profitCenter).toUpperCase()
  ] || "";
}

function getInvoiceNumber(row) {
  const documentType = getAccountingDocumentType(row);

  if (documentType === "DZ") {
    return getAccountingDoc(row);
  }

  if (["RV", "DG"].includes(documentType)) {
    return normalize(row.DocumentReferenceID);
  }

  // Preserve existing DR logic
  return normalize(
    row.InvoiceNumber ||
    row.InvoiceNo ||
    row.BillingDocument ||
    row.ODN ||
    row.DocumentReferenceID
  );
}


//
function getBillingDocumentCandidates(row) {
  const documentType = getAccountingDocumentType(row);

  // RV: AssignmentReference only
  if (documentType === "RV") {
    const ref = normalize(row.AssignmentReference);
    return ref ? [ref] : [];
  }

  // DG: ReferenceDocument only
  if (documentType === "DG") {
    const ref = normalize(row.ReferenceDocument);
    return ref ? [ref] : [];
  }

  // DR, DZ and other types: preserve OLD candidate logic
  const candidates = [
    row.BillingDocument,
    row.BillingDocumentNumber,
    row.BillingDocumentNo,
    row.AssignmentReference,
    getInvoiceNumber(row),
  ];

  return [...new Set(
    candidates.map(normalize).filter(Boolean)
  )];
}


/* =========================================================
   UNIQUE INVOICE KEY
========================================================= */

function makeInvoiceKey(row) {
  const companyCode =
    getCompanyCode(row);

  const accountingDoc =
    getAccountingDoc(row);

  const invoiceNo =
    getInvoiceNumber(row);

  return (
    `${companyCode}|` +
    `${accountingDoc}|` +
    `${invoiceNo}`
  );
}





/* =========================================================
   SAP AR AGING API
========================================================= */


function getDetailedSAPApiError(apiName, error) {
  const status = error.response?.status;
  const responseData = error.response?.data;
  const requestUrl = error.config?.url || "";

  let responseText = "";

  if (responseData) {
    responseText =
      typeof responseData === "string"
        ? responseData
        : JSON.stringify(responseData, null, 2);
  }

  return [
    `${apiName} FAILED`,
    status ? `HTTP Status: ${status}` : "",
    requestUrl ? `URL: ${requestUrl}` : "",
    responseText
      ? `SAP Response: ${responseText}`
      : `Error: ${error.message}`,
  ]
    .filter(Boolean)
    .join(" | ");
}

function logSAPApiError(apiName, error) {
  const detailedError = getDetailedSAPApiError(apiName, error);

  console.error("❌", detailedError);

  return detailedError;
}




async function fetchAgingRows() {
  const client = getSAPClient();

  const basePath = required(
    "SAP_AR_AGING_PATH"
  ).replace(/\/+$/, "");

  const keyDate = getTodaySAPKeyDate();

  const endpoint =
    `${basePath}(P_KeyDate=datetime'${keyDate}T00:00:00')/Results`;

  const top =
    process.env.SAP_AR_AGING_TOP || "1000";

  log(
    "Fetching SAP AR Aging:",
    endpoint
  );

 let response;

try {
  response = await client.get(endpoint, {
    params: {
      $top: top,
      $orderby: "AccountingDocumentCreationDate desc,AccountingDocument desc",
      $format: "json",
    },
  });
} catch (error) {
  const detailedError = logSAPApiError(
    "RV/DR AR AGING API",
    error
  );

  throw new Error(detailedError);
}
  return filterIntegrationCompanyCode(
    getResultRows(response.data)
  );
}

async function fetchHistoricalAgingRows(keyDate) {
  const client = getSAPClient();
  const basePath = required("SAP_AR_AGING_PATH").replace(/\/+$/, "");
  const endpoint =
    `${basePath}(P_KeyDate=datetime'${keyDate}T00:00:00')/Results`;
  const top = process.env.SAP_AR_AGING_TOP || "1000";

  log("Fetching SAP AR Aging for manual reconciliation:", endpoint);

  const response = await client.get(endpoint, {
    params: {
      $top: top,
      $orderby: "AccountingDocumentCreationDate desc,AccountingDocument desc",
      $format: "json",
    },
  });

  return filterIntegrationCompanyCode(getResultRows(response.data));
}

// DZ invoices are not included in the AR Aging response, so we need to fetch them separately

async function fetchDZAgingRows() {
  const client = getSAPClient("DZ");

  const basePath = required("SAP_DZ_API_PATH").replace(/\/+$/, "");

  const keyDate = getTodaySAPKeyDate();

const endpoint = basePath;

  const top = process.env.SAP_DZ_API_TOP || "5000";

  log("Fetching SAP DZ API:", endpoint);

  let response;

try {
 const nextDate = new Date(
  new Date(`${keyDate}T00:00:00Z`).getTime() + 86400000
).toISOString().slice(0, 10);

const dzFilter =
  `AccountingDocumentType eq 'DZ' and ` +
  `AccountingDocumentCreationDate ge datetime'${keyDate}T00:00:00' and ` +
  `AccountingDocumentCreationDate lt datetime'${nextDate}T00:00:00'`;

response = await client.get(endpoint, {
  params: {
    $top: top,
    $filter: dzFilter,
    $format: "json",
  },
});
} catch (error) {
  const detailedError = logSAPApiError(
    "DZ FBL5N API",
    error
  );

  throw new Error(detailedError);
}

 const rawDZRows = getResultRows(response.data);

 const dzTodayRows = rawDZRows.filter((row) =>
  isTodayRecord(row.AccountingDocumentCreationDate)
);


const filteredDZRows = filterIntegrationCompanyCode(rawDZRows);

console.log("DZ records after company code filter:", filteredDZRows.length);

console.log(
  "DZ document type values:",
  [...new Set(rawDZRows.map(row => JSON.stringify({
    AccountingDocumentType: row.AccountingDocumentType,
    JournalEntryType: row.JournalEntryType
  })))]
);

console.log("==================================");

return filteredDZRows;
}



async function fetchHistoricalDZAgingRows(fromDate, toDate) {
  const client = getSAPClient("DZ");

  const basePath = required("SAP_DZ_API_PATH").replace(/\/+$/, "");
  const top = process.env.SAP_DZ_API_TOP || "5000";

  // Include the complete selected date range.
  const nextDate = new Date(
    new Date(`${toDate}T00:00:00Z`).getTime() + 86400000
  ).toISOString().slice(0, 10);

const dzFilter =
  `AccountingDocumentType eq 'DZ' and ` +
  `AccountingDocumentCreationDate ge datetime'${fromDate}T00:00:00' and ` +
  `AccountingDocumentCreationDate lt datetime'${nextDate}T00:00:00'`;


  log("Fetching historical DZ invoices:", {
    fromDate,
    toDate,
    endpoint: basePath,
    filter: dzFilter,
  });

  try {
    const response = await client.get(basePath, {
      params: {
        $top: top,
        $filter: dzFilter,
        $format: "json",
      },
    });

    const rows = filterIntegrationCompanyCode(
      getResultRows(response.data)
    );

    console.log("HISTORICAL DZ RESULT:", {
      totalRows: rows.length,
      fromDate,
      toDate,
      documentTypes: [
        ...new Set(rows.map(getAccountingDocumentType)),
      ],
      accountingDocuments: rows.map(
        row => row.AccountingDocument
      ),
    });

    return rows;
  } catch (error) {
    logSAPApiError("Historical DZ API", error);
    throw error;
  }
}


// 

// DG invoices: same DZ API URL and DZ credentials, with DG document filter.
async function fetchDGAgingRows() {
  const client = getSAPClient("DG");
  const endpoint = required("SAP_DZ_API_PATH").replace(/\/+$/, "");
  const keyDate = getTodaySAPKeyDate();

  const nextDate = new Date(
    new Date(`${keyDate}T00:00:00Z`).getTime() + 86400000
  ).toISOString().slice(0, 10);

const dgFilter =
  `AccountingDocumentType eq 'DG' and ` +
  `AccountingDocumentCreationDate ge datetime'${keyDate}T00:00:00' and ` +
  `AccountingDocumentCreationDate lt datetime'${nextDate}T00:00:00'`;

  log("Fetching SAP DG API using DZ endpoint:", endpoint);

  try {
    const response = await client.get(endpoint, {
      params: {
        $top: process.env.SAP_DZ_API_TOP || "5000",
        $filter: dgFilter,
        $format: "json",
      },
    });

    const rows = filterIntegrationCompanyCode(
      getResultRows(response.data)
    );

    log("DG records fetched:", rows.length);
    return rows.filter(
      row => getAccountingDocumentType(row) === "DG"
    );
  } catch (error) {
    logSAPApiError("DG API (DZ endpoint)", error);
    throw error;
  }
}

async function fetchHistoricalDGAgingRows(fromDate, toDate) {
  const client = getSAPClient("DG");
  const endpoint = required("SAP_DZ_API_PATH").replace(/\/+$/, "");
  const top = process.env.SAP_DZ_API_TOP || "5000";

  const nextDate = new Date(
    new Date(`${toDate}T00:00:00Z`).getTime() + 86400000
  ).toISOString().slice(0, 10);

  const dgFilter =
  `AccountingDocumentType eq 'DG' and ` +
  `AccountingDocumentCreationDate ge datetime'${fromDate}T00:00:00' and ` +
  `AccountingDocumentCreationDate lt datetime'${nextDate}T00:00:00'`;

  log("Fetching historical DG invoices:", {
    fromDate,
    toDate,
    endpoint,
    filter: dgFilter,
  });

  try {
    const response = await client.get(endpoint, {
      params: {
        $top: top,
        $filter: dgFilter,
        $format: "json",
      },
    });

    return filterIntegrationCompanyCode(
      getResultRows(response.data)
    ).filter(
      row => getAccountingDocumentType(row) === "DG"
    );
  } catch (error) {
    logSAPApiError("Historical DG API (DZ endpoint)", error);
    throw error;
  }
}



//

// Fetch RV + DR from existing AR Aging API
// Fetch DZ from the new FBL5N API

async function fetchAllSAPRows() {
  const [rvDrRows, dzRows, dgRows] = await Promise.all([
    fetchAgingRows(),
    fetchDZAgingRows(),
    fetchDGAgingRows(),
  ]);

  const filteredRVDR = rvDrRows.filter(row => {
    const type = getAccountingDocumentType(row);
    return type === "RV" || type === "DR";
  });

  const filteredDZ = dzRows.filter(
    row => getAccountingDocumentType(row) === "DZ"
  );

  const filteredDG = dgRows.filter(
    row => getAccountingDocumentType(row) === "DG"
  );

  return [
    ...filteredRVDR,
    ...filteredDZ,
    ...filteredDG,
  ];
}

let sapRowsCache = { at: 0, promise: null };
function getCachedSAPRows(maxAgeMs = 60000) {
  const now = Date.now();
  if (sapRowsCache.promise && now - sapRowsCache.at < maxAgeMs) return sapRowsCache.promise;
  const promise = fetchAllSAPRows().catch((error) => {
    if (sapRowsCache.promise === promise) sapRowsCache.promise = null;
    throw error;
  });
  sapRowsCache = { at: now, promise };
  return promise;
}



// 


function validateFourReferenceMatch(sapRow, queueItem) {
  const documentType = getAccountingDocumentType(sapRow);

  const references = [
    {
      name: "DocumentReferenceID",
      sap: normalize(sapRow?.DocumentReferenceID),
      queue: normalize(queueItem?.documentReferenceID),
    },
    {
      name: "AccountingDocument",
      sap: getAccountingDoc(sapRow),
      queue: normalize(queueItem?.accountingDoc),
    },
    {
      name: "AccountingDocumentType",
      sap: documentType,
      queue: normalize(queueItem?.accountingDocumentType).toUpperCase(),
    },
  ];

  if (documentType === "RV") {
    references.push({
      name: "AssignmentReference",
      sap: normalize(sapRow?.AssignmentReference),
      queue: normalize(queueItem?.assignmentReference),
    });
  } else if (documentType === "DG") {
    references.push({
      name: "ReferenceDocument",
      sap: normalize(sapRow?.ReferenceDocument),
      queue: normalize(queueItem?.referenceDocument),
    });
  } else {
    throw new Error(
      `Unsupported document type for four-reference validation: ${documentType}`
    );
  }

  const missing = references.filter(
    ref => !ref.sap || !ref.queue
  );

  if (missing.length > 0) {
    throw new Error(
      `Four-reference validation failed: Missing ${missing.map(ref => ref.name).join(", ")}.`
    );
  }

  const mismatches = references.filter(
    ref => ref.sap !== ref.queue
  );

  if (mismatches.length > 0) {
    throw new Error(
      `Four-reference validation failed: ${mismatches.map(ref =>
        `${ref.name} (SAP=${ref.sap}, Queue=${ref.queue})`
      ).join("; ")}`
    );
  }

  log("FOUR-REFERENCE VALIDATION SUCCESS:", {
    DocumentReferenceID: references[0].sap,
    AccountingDocument: references[1].sap,
    AccountingDocumentType: references[2].sap,
    TypeSpecificReference: references[3].sap,
  });

  return true;
}

/* =========================================================
   FIND LATEST SAP RECORD
========================================================= */


async function fetchLatestInvoiceFromSAP(
  queueItem,
  agingRowsPromise
) {
  const rows = await (
    agingRowsPromise || fetchAllSAPRows()
  );

  const queueDocumentType = normalize(
    queueItem.accountingDocumentType
  ).toUpperCase();

  let eligibleRows = rows;

  // RV and DG must be searched only in their own API results.
  // fetchAllSAPRows() already keeps RV and DG records separate
  // before combining the results.
  if (["RV", "DG"].includes(queueDocumentType)) {
    eligibleRows = rows.filter(
      row =>
        getAccountingDocumentType(row) === queueDocumentType
    );
  }

  let match;

  if (["RV", "DG"].includes(queueDocumentType)) {
    const wantedDoc = normalize(queueItem.accountingDoc);
    match = eligibleRows.find(row => {
      if (getAccountingDoc(row) !== wantedDoc) return false;
      try { validateFourReferenceMatch(row, queueItem); return true; } catch { return false; }
    });
  } else {
    match = eligibleRows.find(row => {
      return (
        makeInvoiceKey(row) === queueItem.key ||
        (
          getCompanyCode(row) === queueItem.companyCode &&
          getAccountingDoc(row) === queueItem.accountingDoc
        )
      );
    });
  }

  if (!match) {
    throw new Error(
      `Invoice ${queueItem.key} was not found with all required references in the latest SAP response.`
    );
  }

  // Validate again to make sure the selected record is exact.
  if (["RV", "DG"].includes(queueDocumentType)) {
    validateFourReferenceMatch(match, queueItem);
  }

  return match;
}


/* =========================================================
   SAP SIGNED GOS ATTACHMENT
========================================================= */



async function fetchBillingPdf(
  billingDocument,
  documentType = "RV"
) {
  const client = getSAPClient(documentType);

  const quoteODataValue = (value) =>
    `'${String(value).replace(/'/g, "''")}'`;

  // STEP 1: Retrieve attachment metadata dynamically
  const metadataPath =
    "/sap/opu/odata/sap/API_CV_ATTACHMENT_SRV/GetAllOriginals";

  const metadataUrl =
    `${metadataPath}?BusinessObjectTypeName=${quoteODataValue("VBRK")}` +
    `&LinkedSAPObjectKey=${quoteODataValue(billingDocument)}` +
    `&$format=json`;

  log("========== GOS METADATA LOOKUP ==========");
  log("Document Type:", documentType);
  log("Billing Document:", billingDocument);
  log("Metadata URL:", metadataUrl);

  const metadataResponse = await client.get(metadataUrl, {
    headers: {
      Accept: "application/json"
    }
  });

  const attachments =
    metadataResponse.data?.d?.results || [];

  log("Attachments Found:", attachments.length);

  // STEP 2: Select only PDF attachment linked to this billing document
  const pdfAttachments = attachments.filter((item) =>
    item.LinkedSAPObjectKey === billingDocument &&

    item.BusinessObjectTypeName === "VBRK" &&
    item.MimeType?.toLowerCase() === "application/pdf" &&
    item.DocumentInfoRecordDocType === "GOS"
  );

  if (pdfAttachments.length === 0) {
    throw new Error(
      `No PDF GOS attachment found for billing document ${billingDocument}`
    );
  }

 

  const attachment = pdfAttachments[0];

  log("Selected Attachment:", attachment.FileName);
  log("Document Number:", attachment.DocumentInfoRecordDocNumber);
  log("Logical Document:", attachment.LogicalDocument);
  log("Archive Document ID:", attachment.ArchiveDocumentID);

  // STEP 3: Build the actual attachment content URL
  const pdfPath =
    "/sap/opu/odata/sap/API_CV_ATTACHMENT_SRV/AttachmentContentSet";

  const attachmentKey = [
    `DocumentInfoRecordDocType=${quoteODataValue(attachment.DocumentInfoRecordDocType)}`,
    `DocumentInfoRecordDocNumber=${quoteODataValue(attachment.DocumentInfoRecordDocNumber)}`,
    `DocumentInfoRecordDocVersion=${quoteODataValue(attachment.DocumentInfoRecordDocVersion || "")}`,
    `DocumentInfoRecordDocPart=${quoteODataValue(attachment.DocumentInfoRecordDocPart || "")}`,
    `LogicalDocument=${quoteODataValue(attachment.LogicalDocument)}`,
    `ArchiveDocumentID=${quoteODataValue(attachment.ArchiveDocumentID)}`,
    `LinkedSAPObjectKey=${quoteODataValue(attachment.LinkedSAPObjectKey)}`,
    `BusinessObjectTypeName=${quoteODataValue(attachment.BusinessObjectTypeName)}`
  ].join(",");

  const attachmentUrl =
    `${pdfPath}(${attachmentKey})/$value`;

  // STEP 4: Download correct PDF
  const response = await client.get(attachmentUrl, {
    responseType: "arraybuffer",
    headers: {
      Accept: "application/pdf"
    }
  });

  const buffer = Buffer.isBuffer(response.data)
    ? response.data
    : Buffer.from(response.data);

  if (!buffer.length) {
    throw new Error(
      `Empty PDF received for ${billingDocument}`
    );
  }

  if (buffer.subarray(0, 4).toString("ascii") !== "%PDF") {
    throw new Error(
      `Invalid PDF received for ${billingDocument}`
    );
  }

  log("Downloaded PDF:", attachment.FileName);
  log("Downloaded PDF Size:", buffer.length);
  log("PDF Header:", buffer.subarray(0, 4).toString("ascii"));
  log("========== GOS PDF FETCH SUCCESS ==========");

  return buffer;
}


// DG logic 

async function verifyPdfIdentity(
  pdfBuffer,
  expectedInvoiceNo,
  billingDocument
) {
  if (!Buffer.isBuffer(pdfBuffer) || !pdfBuffer.length) {
    throw new Error("PDF is empty. Identity verification blocked.");
  }

  if (pdfBuffer.subarray(0, 4).toString("ascii") !== "%PDF") {
    throw new Error("Invalid PDF header.");
  }

  const pdfjsLib = await import("pdfjs-dist/legacy/build/pdf.mjs");

  const pdf = await pdfjsLib.getDocument({
    data: new Uint8Array(pdfBuffer),
  }).promise;

  let extractedText = "";

  for (let pageNo = 1; pageNo <= pdf.numPages; pageNo++) {
    const page = await pdf.getPage(pageNo);
    const content = await page.getTextContent();

    extractedText += content.items
      .map(item => item.str || "")
      .join(" ");
  }

  const normalizedPdfText = extractedText
    .replace(/\s+/g, "")
    .toUpperCase();
    log("========== PDF IDENTITY DEBUG ==========");
log("Expected Invoice:", expectedInvoiceNo);
log("Billing Document:", billingDocument);
log("PDF Page Count:", pdf.numPages);
log("Extracted PDF Text Length:", extractedText.length);
log("Invoice Found:", normalizedPdfText.includes(
  String(expectedInvoiceNo || "")
    .replace(/\s+/g, "")
    .toUpperCase()
));
log("========================================");

  const normalizedInvoiceNo = String(expectedInvoiceNo || "")
    .replace(/\s+/g, "")
    .toUpperCase();

  if (!normalizedInvoiceNo) {
    throw new Error("Expected invoice number is missing.");
  }

  if (!normalizedPdfText.includes(normalizedInvoiceNo)) {
    throw new Error(
      `PDF IDENTITY MISMATCH: Expected invoice ${expectedInvoiceNo}, billing document ${billingDocument}.`
    );
  }

  log("PDF IDENTITY VERIFIED:", {
    invoiceNo: expectedInvoiceNo,
    billingDocument,
  });

  return true;
}



// DG CREDIT NOTE PDF — SAP GetPDF API
async function fetchDGBillingPdf(billingDocument) {
  if (!billingDocument) {
    throw new Error("DG billing document reference is missing.");
  }

  const client = getSAPClient("DZ");

  const endpoint =
    "/sap/opu/odata/sap/API_BILLING_DOCUMENT_SRV/GetPDF";

  let response;

  try {
    response = await client.get(endpoint, {
      params: {
        BillingDocument: billingDocument,
      },
      headers: {
        Accept: "application/xml, application/json",
      },
    });
  } catch (error) {
    throw new Error(
      `DG GetPDF API failed: ${
        error.response?.status || ""
      } ${error.message}`
    );
  }

  // SAP response can be XML or JSON.
  let base64 = "";

  if (typeof response.data === "string") {
    const match = response.data.match(
      /<[^>]*BillingDocumentBinary[^>]*>([\s\S]*?)<\/[^>]*BillingDocumentBinary>/
    );

    base64 = match?.[1]?.trim() || "";
  } else {
    base64 =
      response.data?.d?.BillingDocumentBinary ||
      response.data?.BillingDocumentBinary ||
      response.data?.d?.GetPDF?.BillingDocumentBinary ||
      "";
  }

  if (!base64) {
    throw new Error(
      `SAP GetPDF returned no BillingDocumentBinary for ${billingDocument}.`
    );
  }

  // Remove whitespace from Base64 response.
  base64 = base64.replace(/\s/g, "");

  const pdfBuffer = Buffer.from(base64, "base64");

  if (
    !pdfBuffer.length ||
    pdfBuffer.subarray(0, 4).toString("ascii") !== "%PDF"
  ) {
    throw new Error(
      `SAP GetPDF returned an invalid PDF for ${billingDocument}.`
    );
  }

  log(
    `DG PDF successfully fetched from SAP GetPDF: ${billingDocument}`
  );

  return pdfBuffer;
}





function isBillingPdfNotFound(error) {
  return /HTTP 404/i
    .test(error.message);
}

async function findBillingDocumentByAccountingDocument(
  accountingDocument
) {
  const accountingDocumentNumber = normalize(accountingDocument);
  if (!accountingDocumentNumber) {
    return "";
  }

  const client = getSAPClient();
  const lookupPath =
    process.env.SAP_BILLING_DOCUMENT_PATH ||
    "/sap/opu/odata/sap/API_BILLING_DOCUMENT_SRV/A_BillingDocument";
  const escapedAccountingDocument =
    accountingDocumentNumber.replace(/'/g, "''");
  const response = await client.get(lookupPath, {
    params: {
      $filter: `AccountingDocument eq '${escapedAccountingDocument}'`,
      $select: "BillingDocument,AccountingDocument",
      $top: 2,
      $format: "json",
    },
  });
  const documents = getResultRows(response.data).filter(
    (document) =>
      normalize(document.AccountingDocument) === accountingDocumentNumber &&
      normalize(document.BillingDocument)
  );

  if (documents.length > 1) {
    throw new Error(
      `SAP returned multiple billing documents for accounting document ${accountingDocumentNumber}; cannot safely select a PDF.`
    );
  }

  return normalize(documents[0]?.BillingDocument);
}




async function fetchBillingPdfFromCandidates(
  candidates,
  accountingDocument,
  documentType = "RV",
  expectedInvoiceNo
) {
  const uniqueCandidates = [...new Set(
    candidates.map(normalize).filter(Boolean)
  )];

  let lastNotFoundError = null;

  for (const billingDocument of uniqueCandidates) {
    try {
      // return {
      //   billingDocument,
      //   pdfBuffer: await fetchBillingPdf(
      //     billingDocument,
      //     documentType
      //   ),
      // };

      const pdfBuffer = await fetchBillingPdf(
  billingDocument,
  documentType
);

log("========== GOS PDF FETCH CHECK ==========");
log("Document Type:", documentType);
log("Accounting Document:", accountingDocument);
log("Billing Candidate:", billingDocument);
log("Downloaded PDF Size:", pdfBuffer.length);
log("PDF Header:", pdfBuffer.subarray(0, 4).toString("ascii"));
log("Expected Invoice:", expectedInvoiceNo);

await verifyPdfIdentity(
  pdfBuffer,
  expectedInvoiceNo,
  billingDocument
);

log("GOS PDF IDENTITY PASSED:", billingDocument);
log("========================================");
return {
  billingDocument,
  pdfBuffer,
};
        } catch (error) {
      const isPdfIdentityMismatch =
        error.message?.includes("PDF IDENTITY MISMATCH");

      const isPdfNotFound =
        isBillingPdfNotFound(error);

      // Stop for unexpected technical errors.
      if (!isPdfNotFound && !isPdfIdentityMismatch) {
        throw error;
      }

      lastNotFoundError = error;

      if (isPdfIdentityMismatch) {
        log(
          `PDF candidate rejected: ${billingDocument}. Invoice identity mismatch. Trying next candidate.`
        );
      } else {
        log(
          `SAP signed GOS attachment not found for candidate "${billingDocument}"; trying next candidate.`
        );
      }
    }
  }

  // DG uses its own reference candidates.
  // Do not use the existing RV accounting-document fallback for DG.
  if (["DR", "DZ"].includes(documentType)) {
    const accountingBillingDocument =
      await findBillingDocumentByAccountingDocument(accountingDocument);

    if (
      accountingBillingDocument &&
      !uniqueCandidates.includes(accountingBillingDocument)
    ) {
      try {
        // return {
        //   billingDocument: accountingBillingDocument,
        //   pdfBuffer: await fetchBillingPdf(
        //     accountingBillingDocument,
        //     documentType
        //   ),
        // };

        const pdfBuffer = await fetchBillingPdf(
  accountingBillingDocument,
  documentType
);

await verifyPdfIdentity(
  pdfBuffer,
  expectedInvoiceNo,
  accountingBillingDocument
);

return {
  billingDocument: accountingBillingDocument,
  pdfBuffer,
};
           } catch (error) {
        const isPdfIdentityMismatch =
          error.message?.includes("PDF IDENTITY MISMATCH");

        const isPdfNotFound =
          isBillingPdfNotFound(error);

        if (!isPdfNotFound && !isPdfIdentityMismatch) {
          throw error;
        }

        lastNotFoundError = error;

        log(
          `RV fallback PDF rejected: ${accountingBillingDocument}. ${error.message}`
        );
      }
    }
  }

  if (lastNotFoundError) {
    throw new Error(
      `No SAP signed GOS attachment found for billing references (${uniqueCandidates.join(", ") || "none"}) or the billing document linked to accounting document ${normalize(accountingDocument) || "unknown"}. Last SAP response: ${lastNotFoundError.message}`
    );
  }

  return {
    billingDocument: "",
    pdfBuffer: null,
  };
}



/* =========================================================
   GENERIC FIELD PICKER
========================================================= */

function pick(
  row,
  aliases
) {
  for (
    const name of aliases
  ) {
    if (
      row[name] !== undefined &&
      row[name] !== null &&
      String(row[name]).trim() !== ""
    ) {
      return row[name];
    }
  }

  return "";
}

function getSAPAmount(...values) {
  for (const value of values) {
    if (
      value === undefined ||
      value === null ||
      String(value).trim() === ""
    ) {
      continue;
    }

    const amount = Number(value);
    if (Number.isFinite(amount) && amount !== 0) {
      return amount;
    }
  }

  return 0;
}

/* =========================================================
   BUILD INEBURA PAYLOAD
========================================================= */



function buildIneburaPayload(row) {
  const documentType = getAccountingDocumentType(row);
//   


    // DZ: Map SAP Special G/L Code to INEBURA collection type
  const dzCollectionType =
    documentType === "DZ"
      ? (
          String(row.SpecialGLCode || "").trim().toUpperCase() === "A"
            ? "Advance"
            : "On Account"
        )
      : "";
      

    //DZ PAYment method mapping
    
 // DZ: Route On Account / Advance to Credit Upload
// Invoice-linked DZ payments continue to Payment Receipts.
if (documentType === "DZ") {
  const paymentDate = row.PostingDate || row.DocumentDate;

  const documentItemText = String(
    row.DocumentItemText || ""
  ).trim().toUpperCase();

  // Existing classification rule:
  // SpecialGLCode A = Advance; otherwise On Account.
  const dzCollectionType =
    String(row.SpecialGLCode || "").trim().toUpperCase() === "A"
      ? "Advance"
      : "On Account";

  const client = getClientFromProfitCenter(
    getProfitCenter(row)
  ) || "";

  // On Account / Advance → Credit Upload
  if (["On Account", "Advance"].includes(dzCollectionType)) {
    return [{
      "Customer Code": row.Customer || "",
      "Customer Name": row.CustomerName || "",
      "Document Number": getAccountingDoc(row),
      "Document Type": dzCollectionType,
      "Doc Date": paymentDate
        ? formatDDMMYYYY(paymentDate)
        : "",
      "Document Value": Math.abs(
        Number(row.AmountInCompanyCodeCurrency || 0)
      ).toFixed(2),
      "Original Invoice No": "",
      "Client": client
    }];
  }

  // Invoice-linked DZ → Payment Receipt
  return [{
    clientCode: client,
    customerCode: row.Customer || "",
    customerName: row.CustomerName || "",
    invoiceNo: getInvoiceNumber(row) || "",
    amount: Math.abs(
      Number(row.AmountInCompanyCodeCurrency || 0)
    ),
    tdsDeducted: 0,
    instrumentMode:
      documentItemText === "INEFT" ? "NEFT" : "",
    instrumentRefNo: row.DocumentReferenceID || "",
    instrumentDate: paymentDate
      ? formatDDMMYYYY(paymentDate)
      : "",
    bank: ""
  }];
}
//   


    // DG ONLY: Build INEBURA Credit Note payload
  if (documentType === "DG") {
    const documentDate =
      row.DocumentDate ||
      row.PostingDate;

    const invoiceDueDate =
      row.Netduedate_N ||
      row.NetDueDate ||
      row.Net_Due_Date;

    const amount = Math.abs(
      Number(row.AmountInCompanyCodeCurrency || 0)
    );

    return [
      {
        "Customer Code": row.Customer || "",
        "Customer Name": row.CustomerName || "",

        // Use SAP city, or Bangalore if SAP city is blank
    "City": getSAPCity(row) || "Bangalore",

       "Invoice No":
  documentType === "DZ"
    ? getAccountingDoc(row)
    : row.DocumentReferenceID || "",

        "Invoice Date": formatDDMMYYYY(documentDate),

        "Invoice Due Date": formatInvoiceDueDate(invoiceDueDate),

        "Invoice Value": amount,

        "Profit Center": getProfitCenter(row),

        "Business Unit":
          row.WBSElementExternalID_1 || "",

        "Document Number": getAccountingDoc(row),

        "Document Type": "CN",

        "Reference": row.DocumentReferenceID || "",

        "Description": row.WBSDescription_1 || "",

        "Client": getClientFromProfitCenter(
          getProfitCenter(row)
        ),

        "documentDate": formatDDMMYYYY(documentDate),

        "amount": amount
      }
    ];
  }

  // DZ uses SAP Posting Date; RV and DR remain unchanged.
  const invoiceDate =
    documentType === "DZ"
      ? row.PostingDate || row["Posting Date"]
      : row.BillingDocumentDate;

  // DZ defaults to Bangalore when SAP City is blank.
  const city =
    documentType === "DZ"
      ? getSAPCity(row) || "Bangalore"
      : getSAPCity(row);

  const poDate = row.YY1_Customer_PO_Date_BDH_1;
  const poStart = row.YY1_ServicePeriodStart_BDH;
  const poEnd = row.YY1_ServicePeriodTo_BDH;

  return [
    {
      // Customer details
      "Customer Code":
        row.Customer || "",

      "Customer Name":
        row.CustomerName || "",

      // Updated: Ship-to address
     "Ship To Address":
        row.customer_shipto_address || "",

      // Updated: Material group
      "Equipment Name":
        row.MaterialGroupName || "",

      "Document Number":
        getAccountingDoc(row),

     "Invoice No":
  documentType === "DZ"
    ? getAccountingDoc(row)
    : row.DocumentReferenceID || "",

      "Invoice Date":
        formatDDMMYYYY(invoiceDate),

      "Invoice Due Date":
  documentType === "DZ"
    ? formatInvoiceDueDate(
        row.NetDueDate ||
        row.Net_Due_Date_N3 ||
        row.PostingDate ||
        row["Posting Date"]
      )
    : formatInvoiceDueDate(row.Net_Due_Date_N3),

      // Renamed from Base Value Local
      "Base Value":
        Number(row.AmountInCompanyCodeCurrency) || 0,

      // Renamed from GST
      "Tax Value":
        Number(row.TotalTaxAmount) || 0,

      "Invoice Value":
        getSAPAmount(
          row.INVOICE_VALUE,
          row.AmountInCompanyCodeCurrency,
          row.TotalNotOvrdAmtInDspCrcy
        ),

      


      "Total Outstanding":
        Number(
          row.TotalNotOvrdAmtInDspCrcy ??
          row.AmountInCompanyCodeCurrency ??
          0
        ),

      "Document Type":
        row.AccountingDocumentType || "",

          "Document Type":
  row.AccountingDocumentType || "",

      // Replaces Service Month
      "Service Period Start Date":
        poStart ? formatDDMMYYYY(poStart) : "",

      "Service Period End Date":
        poEnd ? formatDDMMYYYY(poEnd) : "",

      "PO No":
        row.PurchaseOrderByCustomer_2 || "",

      "PO Date":
        poDate ? formatDDMMYYYY(poDate) : "",

      // Renamed from WBS
      "Business Unit":
        row.WBS_ELEMENT_NEW || "",

      "Profit Center":
        row.SPROFIT_CENTRE || "",

      // Retained city and client mapping
      "City":
  city,

      "Client":
        getClientFromProfitCenter(getProfitCenter(row))
    }
  ];
}


/* =========================================================
   REQUIRED FIELD VALIDATION
========================================================= */

function validatePayload(payload) {
  const row = payload[0];


  // DZ On Account / Advance Credit Upload validation
if (
  ["On Account", "Advance"].includes(row["Document Type"]) &&
  row["Document Number"]
) {
  const requiredCreditFields = [
    "Customer Code",
    "Customer Name",
    "Document Number",
    "Document Type",
    "Doc Date",
    "Document Value",
    "Client"
  ];

  return requiredCreditFields.filter(
    field =>
      row[field] === undefined ||
      row[field] === null ||
      String(row[field]).trim() === ""
  );
}

  // DZ Payment Receipt validation
  if (
    Object.prototype.hasOwnProperty.call(
      row,
      "clientCode"
    )
  ) {
    const requiredReceiptFields = [
      "clientCode",
      "customerCode",
      "customerName",
      "invoiceNo",
      "amount",
      "instrumentDate"
    ];

    return requiredReceiptFields.filter(
      field =>
        row[field] === undefined ||
        row[field] === null ||
        String(row[field]).trim() === ""
    );
  }

  // Existing RV, DR and DG validation — unchanged
  const requiredFields = (
    process.env.INEBURA_REQUIRED_FIELDS ||
    [
      "Customer Code",
      "Customer Name",
      "Document Number",
      "Invoice No",
      "Invoice Value"
    ].join(",")
  )
    .split(",")
    .map(x => x.trim())
    .filter(Boolean);

  return requiredFields.filter(
    field =>
      row[field] === undefined ||
      row[field] === null ||
      String(row[field]).trim() === ""
  );
}


function getIneburaTokenForClient(clientName) {
  const client =
    normalize(clientName).toUpperCase();
  const tokenEnvironmentVariable = {
    IFM: "INEBURA_TOKEN_IFM",
    FOOD: "INEBURA_TOKEN_FOOD",
    ARCHER: "INEBURA_TOKEN_ARCHER",
    HOFINCONS: "INEBURA_TOKEN_HOFINCONS",
  }[client];

  if (!tokenEnvironmentVariable) {
    throw new Error(
      `No INEBURA token mapping for client "${client || "unknown"}".`
    );
  }

  return required(tokenEnvironmentVariable);
}

/* =========================================================
   SEND INVOICE + PDF TO INEBURA
========================================================= */

async function sendIneburaInvoiceWithPdf({
  payload,
  pdfBuffer,
  invoiceNo,
}) {
  const baseURL = required(
    "INEBURA_BASE_URL"
  ).replace(/\/+$/, "");

   // DG credit notes use the separate CN endpoint.
  // RV, DR and DZ continue using the existing invoice endpoint.
  const payloadRow = Array.isArray(payload)
    ? payload[0]
    : payload;


const isDZPaymentReceipt =
  Object.prototype.hasOwnProperty.call(
    payloadRow || {},
    "clientCode"
  );

const isDGCreditNote =
  payloadRow?.["Document Type"] === "CN";
  
  const isDZCreditUpload =
  ["On Account", "Advance"].includes(
    payloadRow?.["Document Type"]
  ) &&
  Boolean(payloadRow?.["Document Number"]);
  

const endpoint = isDZPaymentReceipt
  ? "/api/integrations/v1/payment-receipts"
  : (isDGCreditNote || isDZCreditUpload)
    ? (
        process.env.INEBURA_CREDIT_NOTE_PATH ||
        "/api/integrations/v1/records/CN"
      )
    : (
        process.env.INEBURA_INVOICE_PATH ||
        "/api/integrations/v1/invoices"
      );

const invoiceField =
  isDZPaymentReceipt
    ? "receipt"
    : (isDGCreditNote || isDZCreditUpload)
      ? (
          process.env.INEBURA_CREDIT_NOTE_FIELD_NAME ||
          "record"
        )
      : (
          process.env.INEBURA_INVOICE_FIELD_NAME ||
          "invoice"
        );

const pdfField =
  (isDGCreditNote || isDZCreditUpload)
    ? (
        process.env.INEBURA_CREDIT_NOTE_PDF_FIELD_NAME ||
        "files"
      )
    : (
        process.env.INEBURA_PDF_FIELD_NAME ||
        "file"
      );

const token = getIneburaTokenForClient(
  isDZPaymentReceipt
    ? payloadRow?.clientCode
    : payloadRow?.Client
);



  log(
    `Sending invoice${pdfBuffer ? " + PDF" : " data only"} to INEBURA:`,
    invoiceNo
  );

  const postInvoice = async (invoicePayload) => {
    const form = new FormData();

  form.append(
  invoiceField,
  JSON.stringify(
    isDZPaymentReceipt || isDZCreditUpload
      ? (
          Array.isArray(invoicePayload)
            ? invoicePayload[0]
            : invoicePayload
        )
      : invoicePayload
  )
);

    if (pdfBuffer) {
      form.append(
        pdfField,
        pdfBuffer,
        {
          filename:
            `${invoiceNo || "invoice"}.pdf`,
          contentType:
            "application/pdf",
        }
      );
    }

     console.log("INEBURA CITY BEING SENT:", {
      invoiceNumber: Array.isArray(invoicePayload)
        ? invoicePayload[0]?.["Invoice No"]
        : invoicePayload?.["Invoice No"],
      city: Array.isArray(invoicePayload)
        ? invoicePayload[0]?.City
        : invoicePayload?.City,
      shipToCity: Array.isArray(invoicePayload)
        ? invoicePayload[0]?.["Ship To City"]
        : invoicePayload?.["Ship To City"]
    });
    
    let response;
    try {
      response = await axios.post(
        `${baseURL}${endpoint}`,
        form,
        {
        timeout: Number(
          process.env.INEBURA_TIMEOUT_MS ||
          60000
        ),

        maxContentLength: Infinity,

        maxBodyLength: Infinity,

        headers: {
          ...form.getHeaders(),

          Accept:
            "application/json",

          "X-Integration-Token":
            token,
        },
        }
      );
    } catch (error) {
      error.submissionUncertain =
        !error.response || Number(error.response.status) >= 500;
      throw error;
    }

    const rejection = getIneburaRejection(response.data);
    if (rejection) {
      throw new Error(rejection);
    }

    return response.data;
  };

  const formatIneburaRequestError = (error) => {
    if (error.message.startsWith("INEBURA rejected invoice")) {
      return error;
    }

    const status =
      error.response?.status;

    const responseData =
      error.response?.data;

    const formattedError = new Error(
      `INEBURA request failed${
        status ? ` (${status})` : ""
      }: ${
        typeof responseData === "string"
          ? responseData
          : JSON.stringify(
              responseData ||
              error.message
            )
      }`
    );
    formattedError.submissionUncertain =
      Boolean(error.submissionUncertain);
    return formattedError;
  };

  try {
    return await postInvoice(payload);
  } catch (error) {
    const invoiceRow = Array.isArray(payload)
      ? payload[0]
      : payload;
    const city = normalize(invoiceRow?.City);
    if (
      error.message.startsWith("INEBURA rejected invoice") &&
      /city.*not defined/i.test(error.message)
    ) {
      throw new Error(
        `${error.message}. City sent: "${city || "blank"}". ` +
        "Postal Code is sent separately; use a city name recognized by INEBURA."
      );
    }

    throw formatIneburaRequestError(error);
  }
}

function getStoredPayloadRow(item) {
  return Array.isArray(item.preparedPayload)
    ? item.preparedPayload[0]
    : item.preparedPayload;
}

function createFailedInvoiceHistory(item, error, failedAt) {
  const previous = state.failed[item.key] || {};
  const payloadRow = getStoredPayloadRow(item);

  return {
    ...previous,
    ...item,
    status: "FAILED",
    error,
    failedAt,
    sapCreatedDate:
      item.sapCreatedDate ||
      item.sapCreationDate ||
      item.preparedCreationDate ||
      previous.sapCreatedDate ||
      null,
    sapPostingDate:
      item.sapPostingDate ||
      item.preparedPostingDate ||
      previous.sapPostingDate ||
      "",
    accountingDocumentType:
      item.accountingDocumentType ||
      item.preparedAccountingDocumentType ||
      previous.accountingDocumentType ||
      "",
    invoiceNo:
      item.preparedInvoiceNo || item.invoiceNo || previous.invoiceNo || "",
    accountingDoc:
      item.preparedAccountingDoc ||
      item.accountingDoc ||
      previous.accountingDoc ||
      "",
    customerCode:
      payloadRow?.["Customer Code"] ||
      item.customerCode ||
      previous.customerCode ||
      "",
    client:
      payloadRow?.Client ||
      item.client ||
      previous.client ||
      getClientFromProfitCenter(item.profitCenter),
    profitCenter: item.profitCenter || previous.profitCenter || "",
    retryCount: Number(previous.retryCount ?? item.retryCount) || 0,
    errorMessage: error,
    lastRetryDate: previous.lastRetryDate || item.lastRetryDate || null,
    lastRetryStatus: previous.lastRetryStatus || item.lastRetryStatus || "",
    lastRetryError: previous.lastRetryError || item.lastRetryError || "",
  };
}

// function reconcileFailedQueueItems() {
//   let migrated = 0;

//   for (const item of state.queue) {
//     const key =
//       item.key ||
//       `${item.companyCode || ""}|${item.accountingDoc || item.preparedAccountingDoc || ""}|${item.invoiceNo || item.preparedInvoiceNo || ""}`;
//     if (
//       String(item.status || "").toUpperCase() !== "FAILED" ||
//       key === "||" ||
//       state.failed[key] ||
//       state.sent[key] ||
//       state.duplicates[key]
//     ) {
//       continue;
//     }

//     state.failed[key] = createFailedInvoiceHistory(
//       { ...item, key },
//       item.error || item.preparationError || "Invoice failed without an error message.",
//       item.failedAt || item.updatedAt || new Date().toISOString()
//     );
//     migrated += 1;
//   }

//   for (const item of manualReconciliation.queue) {
//     const key = item.key;
//     if (
//       String(item.status || "").toUpperCase() !== "FAILED" ||
//       !key ||
//       state.failed[key] ||
//       state.sent[key] ||
//       state.duplicates[key]
//     ) {
//       continue;
//     }

//     const error = item.error || "Manual reconciliation failed without an error message.";
//     const failedAt =
//       item.failedAt || item.updatedAt || item.createdAt || new Date().toISOString();
//     state.failed[key] = createFailedInvoiceHistory(
//       getManualFailedInvoiceRecord(item),
//       error,
//       failedAt
//     );
//     migrated += 1;
//   }

//   if (migrated > 0) {
//     saveState();
//     log(`Recovered ${migrated} failed invoice(s) from processing queues into failed history.`);
//   }

//   return migrated;
// }


function reconcileFailedQueueItems() {
  let migrated = 0;

  for (const queueName of ["queue", "missingQueue"]) {
    const remainingQueue = [];
    for (const item of state[queueName]) {
      const key =
        item.key ||
        `${item.companyCode || ""}|${item.accountingDoc || item.preparedAccountingDoc || ""}|${item.invoiceNo || item.preparedInvoiceNo || ""}`;

      const errorMessage =
        item.error || item.preparationError || "";

      const isPdfMismatch =
        /PDF IDENTITY MISMATCH/i.test(errorMessage);

      const isAlreadyFailed =
        String(item.status || "").toUpperCase() === "FAILED";

      if (
        (isAlreadyFailed || isPdfMismatch) &&
        key !== "||" &&
        !state.sent[key] &&
        !state.duplicates[key]
      ) {
        const failedAt =
          item.failedAt ||
          item.updatedAt ||
          new Date().toISOString();

        item.status = "FAILED";
        item.preparationStatus = "FAILED";
        item.error = errorMessage ||
          "Invoice failed during preparation.";
        item.preparationError = item.error;
        item.failedAt = failedAt;
        item.preparationNextAttemptAt = null;

        state.failed[key] = createFailedInvoiceHistory(
          { ...item, key },
          item.error,
          failedAt
        );

        migrated++;

        log(
          "Moved old failed invoice out of active queue:",
          item.invoiceNo || key
        );

        continue;
      }

      remainingQueue.push(item);
    }

    state[queueName] = remainingQueue;
  }

  if (migrated > 0) {
    saveState();
    log(
      `Moved ${migrated} failed invoice(s) from active queue to failed history.`
    );
  }

  return migrated;
}


function isInvoiceCreatedPdfFailure(error) {
  return /(?:invoice|record).{0,80}(?:created|saved|accepted).{0,100}(?:pdf|file).{0,40}(?:fail|error)|(?:pdf|file).{0,80}(?:fail|error).{0,100}(?:invoice|record).{0,40}(?:created|saved|accepted)/i
    .test(error);
}

function updateFailedRetryHistory(item, fields) {
  const failedAt = item.failedAt || new Date().toISOString();
  const history = createFailedInvoiceHistory(
    item,
    item.error || "",
    failedAt
  );
  state.failed[item.key] = {
    ...history,
    ...fields,
    status: "FAILED",
  };
  saveState();
  return state.failed[item.key];
}

async function retryFailedInvoice(key, agingRowsPromise) {
  if (!state.failed[key]) {
    return { outcome: "SKIPPED", error: "Failed invoice history record no longer exists." };
  }
  if (!acquireInvoiceLock(key)) {
    return {
      outcome: "SKIPPED",
      error: "Invoice is already being processed by another worker.",
    };
  }

  try {
    return await retryFailedInvoiceWithLock(key, agingRowsPromise);
  } finally {
    releaseInvoiceLock(key);
  }
}

async function retryFailedInvoiceWithLock(key, agingRowsPromise) {
  const item = state.failed[key];
  if (!item) {
    return { outcome: "SKIPPED", error: "Failed invoice history record no longer exists." };
  }

  if (item.retryBlocked) {
    return {
      outcome: "SKIPPED",
      error: "Retry blocked because INEBURA may have created the invoice but PDF filing failed; manual review is required.",
    };
  }

  if (state.sent[key]) {
    delete state.failed[key];
    delete state.duplicates[key];
    const queued = findQueueItem(key);
    if (queued) {
      queued.status = "SENT";
      queued.error = null;
      queued.updatedAt = new Date().toISOString();
    }
    saveState();
    return { outcome: "SKIPPED", error: "Already marked SENT." };
  }

  if (state.duplicates[key]) {
    return { outcome: "SKIPPED", error: "Already exists in INEBURA." };
  }

  const competingQueueItem = findActiveQueueItem(key, item.id);
  if (competingQueueItem) {
    return { outcome: "SKIPPED", error: "Invoice is already active in the queue." };
  }

  const retryDate = new Date().toISOString();
  const retryCount = (Number(item.retryCount) || 0) + 1;
  updateFailedRetryHistory(item, {
    retryCount,
    lastRetryDate: retryDate,
    lastRetryStatus: "PROCESSING",
    lastRetryError: "",
  });

  const markSkipped = (message) => {
    item.error = message;
    item.lastRetryStatus = "SKIPPED";
    item.lastRetryError = message;
    item.lastRetryDate = retryDate;
    item.retryCount = retryCount;
    state.failed[key] = createFailedInvoiceHistory(
      item,
      message,
      item.failedAt || retryDate
    );
    Object.assign(state.failed[key], {
      lastRetryDate: retryDate,
      lastRetryStatus: "SKIPPED",
      lastRetryError: message,
      retryCount,
    });
    saveState();
    return { outcome: "SKIPPED", error: message };
  };

  let latestRow;
  let documentType;
  let payload;
  let pdfBuffer = null;
  let resolvedBillingDocument = "";

  try {
   
latestRow = await fetchLatestInvoiceFromSAP(
  item,
  agingRowsPromise
);

documentType = getAccountingDocumentType(latestRow);

if (["RV", "DG"].includes(documentType)) {
  try {
    validateFourReferenceMatch(latestRow, item);
  } catch (error) {
    return markSkipped(error.message);
  }
} else {
  if (
    makeInvoiceKey(latestRow) !== key ||
    getAccountingDoc(latestRow) !== normalize(item.accountingDoc) ||
    getInvoiceNumber(latestRow) !== normalize(item.invoiceNo)
  ) {
    return markSkipped(
      "Latest SAP Accounting Document or Invoice Number does not match the failed invoice."
    );
  }
}


    documentType = getAccountingDocumentType(latestRow);
    if (
      !["RV", "DZ", "DR","DG"].includes(documentType) ||
      (documentType === "RV" && !normalize(latestRow.BillingDocumentType))
    ) {
      return markSkipped(
        `Latest SAP document type "${documentType || "missing"}" is not eligible for retry.`
      );
    }

    payload = buildIneburaPayload(latestRow);
    const missing = validatePayload(payload);
    if (missing.length) {
      return markSkipped(
        `Required INEBURA fields missing: ${missing.join(", ")}`
      );
    }
   if (!(payload[0].clientCode || payload[0].Client)) {
      return markSkipped(
        `No INEBURA Client mapping for Profit Center "${getProfitCenter(latestRow)}".`
      );
    }
   if (
  documentType !== "DZ" &&
  (
    normalize(payload[0]["Document Number"]) !== getAccountingDoc(latestRow) ||
    normalize(payload[0]["Invoice No"]) !== getInvoiceNumber(latestRow)
  )
) {
      return markSkipped(
        "Latest SAP payload Accounting Document or Invoice Number does not match."
      );
    }

 
const billingDocumentCandidates =
  getBillingDocumentCandidates(latestRow);

// RV and DG both require a signed SAP PDF.
if (["RV", "DG"].includes(documentType)) {
  if (billingDocumentCandidates.length === 0) {
    return markSkipped(
      `Latest SAP ${documentType} invoice has no billing document reference for PDF retrieval.`
    );
  }

  try {
    // const pdfResult = await fetchBillingPdfFromCandidates(
    //   billingDocumentCandidates,
    //   getAccountingDoc(latestRow),
    //   documentType
    // );
    const pdfResult = await fetchBillingPdfFromCandidates(
  billingDocumentCandidates,
  getAccountingDoc(latestRow),
  documentType,
  getInvoiceNumber(latestRow)
);

    pdfBuffer = pdfResult.pdfBuffer;
    resolvedBillingDocument = pdfResult.billingDocument;
  } catch (error) {
    return markSkipped(
      `Latest SAP ${documentType} invoice PDF is unavailable: ${error.message}`
    );
  }

  if (!Buffer.isBuffer(pdfBuffer) || pdfBuffer.length === 0) {
    return markSkipped(
      `Latest SAP ${documentType} invoice PDF is unavailable.`
    );
  }
}



    if (pdfBuffer && pdfBuffer.subarray(0, 4).toString("ascii") !== "%PDF") {
      return markSkipped("Latest SAP invoice attachment is not a valid PDF.");
    }
  } catch (error) {
    return markSkipped(error.message);
  }

  if (state.sent[key]) {
    delete state.failed[key];
    saveState();
    return { outcome: "SKIPPED", error: "Already marked SENT." };
  }

  try {
   if (getCompanyCode(latestRow) !== "1000") {
  return markSkipped(
    `BLOCKED: Only Company Code 1000 is allowed. Found: ${
      getCompanyCode(latestRow) || "MISSING"
    }`
  );
}

const ineburaResponse = await sendIneburaInvoiceWithPdf({
  payload,
  pdfBuffer,
  invoiceNo: getInvoiceNumber(latestRow),
});

    const sentAt = new Date().toISOString();
    state.sent[key] = {
      key,
      invoiceNo: getInvoiceNumber(latestRow),
      accountingDoc: getAccountingDoc(latestRow),
      sapCreationDate: latestRow.AccountingDocumentCreationDate,
      sapCreatedDate:
        item.sapCreatedDate ||
        item.sapCreationDate ||
        item.preparedCreationDate ||
        latestRow.AccountingDocumentCreationDate,
      sapPostingDate: latestRow.PostingDate,
      customerCode:
        payload[0]?.["Customer Code"] ||
        item.customerCode ||
        "",
      client:
        payload[0]?.Client ||
        item.client ||
        getClientFromProfitCenter(item.profitCenter),
      profitCenter:
        getProfitCenter(latestRow) ||
        item.profitCenter ||
        "",
      accountingDocumentType: documentType,
      signedPdfSent: Boolean(pdfBuffer),
      pdfSource: pdfBuffer ? "SAP_GOS_ATTACHMENT" : "",
      sentAt,
      failedAt: item.failedAt || "",
      retryCount,
      lastRetryDate: retryDate,
      lastRetryStatus: "SENT",
      lastRetryError: "",
      ineburaResponse,
    };
    delete state.duplicates[key];
    delete state.failed[key];
    const queued = findQueueItem(key);
    if (queued) {
      queued.status = "SENT";
      queued.error = null;
      queued.failedAt = null;
      queued.updatedAt = sentAt;
    }
    saveState();

await syncInvoiceFinalStatusToCbo(
  "SENT",
  item,
  state.sent[key]
);

return { outcome: "SENT", error: "" };
  } catch (error) {
    if (isIneburaDuplicateRejection(error.message)) {
     moveDuplicateFailureToHistory(key, {
  ...item,
  error: error.message,
  failedAt: item.failedAt || retryDate,
});

saveState();

await syncInvoiceFinalStatusToCbo(
  "DUPLICATE",
  item,
  state.duplicates[key]
);

return { outcome: "SKIPPED", error: error.message };
    }

    const submissionUncertain = Boolean(error.submissionUncertain);
    const partialInvoiceCreated = isInvoiceCreatedPdfFailure(error.message);
    item.error = error.message;
    item.retryCount = retryCount;
    item.lastRetryDate = retryDate;
    item.lastRetryStatus = submissionUncertain
      ? "SUBMISSION_UNCERTAIN"
      : partialInvoiceCreated
        ? "PDF_FILING_FAILED"
        : "FAILED";
    item.retryBlocked = submissionUncertain || partialInvoiceCreated;
    item.lastRetryError = error.message;
    state.failed[key] = createFailedInvoiceHistory(
      item,
      error.message,
      item.failedAt || retryDate
    );
    Object.assign(state.failed[key], {
      retryCount,
      lastRetryDate: retryDate,
      lastRetryStatus: item.lastRetryStatus,
      lastRetryError: error.message,
      retryBlocked: item.retryBlocked,
      preparedBillingDocument: resolvedBillingDocument,
    });
    saveState();

await syncInvoiceFinalStatusToCbo(
  "FAILED",
  item,
  state.failed[key]
);

return {
  outcome: "FAILED",
  error: error.message,
};
  }
}


// 

async function prepareQueueItem(item, agingRowsPromise) {
  const existingDocumentType = normalize(
    item.preparedAccountingDocumentType ||
    item.accountingDocumentType
  ).toUpperCase();

  if (item.preparationStatus === "READY") {
    if (!["RV", "DG"].includes(existingDocumentType)) {
      return true;
    }

    try {
      validateFourReferenceMatch(
        item.preparedReferenceSnapshot,
        item
      );

      return true;
    } catch (error) {
      log(
        "Existing READY preparation requires fresh SAP validation:",
        error.message
      );

      item.preparationStatus = "WAITING";
      item.preparationError = error.message;
      item.preparedReferenceSnapshot = null;
      saveState();
    }
  }


  log("Preparing invoice during delay window:", item.invoiceNo || item.key);

  try {
    // STEP 1: Get latest SAP AR data
    const latestRow = await fetchLatestInvoiceFromSAP(
      item,
      agingRowsPromise
    );

    log("========== QUEUE REFERENCE CHECK ==========");

log("Queue Invoice:", item.invoiceNo);
log("Queue Accounting Document:", item.accountingDoc);

log("SAP AccountingDocument:", latestRow?.AccountingDocument);
log("SAP DocumentReferenceID:", latestRow?.DocumentReferenceID);
log("SAP AccountingDocumentType:", latestRow?.AccountingDocumentType);
log("SAP ReferenceDocument:", latestRow?.ReferenceDocument);

log("===========================================");

if (
  !isMissingInvoiceItem(item) &&
  !isTodayInvoice(latestRow)
) {
  skipPreviousDayQueueItem(
    item,
    getInvoiceEligibilityDate(latestRow)
  );

  saveState();
  return false;
}

    const documentType =
      getAccountingDocumentType(latestRow);

    if (!INVOICE_DOCUMENT_TYPES.has(documentType)) {
      item.status = "SKIPPED";
      item.error =
        `Not processed: SAP document type "${documentType || "missing"}" is not supported.`;
      item.updatedAt = new Date().toISOString();
      saveState();
      return false;
    }

    if (
      documentType === "RV" &&
      !normalize(latestRow.BillingDocumentType)
    ) {
      item.status = "SKIPPED";
      item.error =
        "Not processed: RV invoice has no SAP BillingDocumentType.";
      item.updatedAt = new Date().toISOString();
      saveState();
      return false;
    }

    item.accountingDocumentType = documentType;
    item.sapCreationDate =
      latestRow.AccountingDocumentCreationDate;
    item.sapPostingDate =
      latestRow.PostingDate;

    // STEP 2: Get billing document
    const billingDocumentCandidates =
      getBillingDocumentCandidates(latestRow);
    const billingDocument =
      billingDocumentCandidates[0] || "";

    if (!billingDocument && documentType === "RV") {
      throw new Error(
        "Billing document / invoice number is missing; cannot fetch PDF."
      );
    }

    // STEP 3: Build payload
    const payload = buildIneburaPayload(latestRow);

    // STEP 4: Validate payload
    const missing = validatePayload(payload);

    if (missing.length) {
      const describedMissingFields = missing.map((field) =>
        field === "City"
          ? "City (not maintained in SAP)"
          : field
      );
      throw new Error(
        `Required INEBURA fields missing: ${describedMissingFields.join(", ")}`
      );
    }

    // STEP 5: Client validation
    if (!(payload[0].clientCode || payload[0].Client)) {
      throw new Error(
        `No INEBURA Client mapping for Profit Center "${getProfitCenter(latestRow)}".`
      );
    }

    // STEP 6: Duplicate check
    const latestKey = makeInvoiceKey(latestRow);

    if (state.sent[latestKey]) {
      item.status = "SENT";
      item.message =
        "Already sent; duplicate prevented.";
      item.updatedAt = new Date().toISOString();
      saveState();
      return true;
    }

    // RV invoices require the signed GOS attachment. DR debit notes include
    // it when SAP has one; otherwise they are sent as invoice data only.
    // RV and DG require the signed GOS attachment.
// DR remains optional, as in the existing implementation.
let pdfBuffer = null;
let resolvedBillingDocument = "";

if (
  ["RV", "DG"].includes(documentType) &&
  billingDocumentCandidates.length > 0
) {
  // const pdfResult = await fetchBillingPdfFromCandidates(
  //   billingDocumentCandidates,
  //   getAccountingDoc(latestRow),
  //   documentType
  // );
  const pdfResult = await fetchBillingPdfFromCandidates(
  billingDocumentCandidates,
  getAccountingDoc(latestRow),
  documentType,
  getInvoiceNumber(latestRow)
);

  pdfBuffer = pdfResult.pdfBuffer;
  resolvedBillingDocument = pdfResult.billingDocument;
}

if (
  ["RV", "DG"].includes(documentType) &&
  !pdfBuffer
) {
  throw new Error(
    `Signed GOS PDF NOT AVAILABLE for ${billingDocument || item.invoiceNo}.`
  );
}


    if (pdfBuffer) {
      if (
        !Buffer.isBuffer(pdfBuffer) ||
        pdfBuffer.length === 0
      ) {
        throw new Error(
          `Signed GOS PDF NOT AVAILABLE for ${billingDocument}.`
        );
      }

      const pdfHeader = pdfBuffer
        .subarray(0, 4)
        .toString("ascii");

      if (pdfHeader !== "%PDF") {
        throw new Error(
          `Invalid PDF received for ${billingDocument}.`
        );
      }
    }

    // STEP 9: Match SAP invoice and queue invoice
    const sapInvoiceNo = getInvoiceNumber(latestRow);
    const queueInvoiceNo = normalize(item.invoiceNo);

    const invoiceMatch =
      sapInvoiceNo &&
      queueInvoiceNo
        ? sapInvoiceNo === queueInvoiceNo
        : true;

    if (!invoiceMatch) {
      throw new Error(
        `AR/PDF invoice mismatch. SAP Invoice=${sapInvoiceNo}, Queue Invoice=${queueInvoiceNo}.`
      );
    }

    // STEP 10: Save PDF to disk
    let pdfPath = null;
    if (pdfBuffer) {
      pdfPath = path.join(
        PDF_DIR,
        `${item.id}.pdf`
      );

      fs.writeFileSync(pdfPath, pdfBuffer);
    }

    // STEP 11: Mark preparation complete
   item.preparationStatus = "READY";

item.preparedAt = new Date().toISOString();

if (isMissingInvoiceItem(item)) {
  item.processAfter = getItemProcessAfterPreparation(
    item,
    new Date(item.preparedAt)
  );
}
    item.preparedPayload = payload;
    item.preparedAccountingDocumentType = documentType;

    if (["RV", "DG"].includes(documentType)) {
  item.preparedReferenceSnapshot = {
  DocumentReferenceID:
    normalize(latestRow.DocumentReferenceID),

  AccountingDocument:
    getAccountingDoc(latestRow),

  AccountingDocumentType:
    getAccountingDocumentType(latestRow),

  AssignmentReference:
    normalize(latestRow.AssignmentReference),

  ReferenceDocument:
    normalize(latestRow.ReferenceDocument),
};
}


    item.preparedBillingDocument =
      resolvedBillingDocument || billingDocument;
    item.preparedBillingDocumentCandidates =
      [...new Set([
        ...billingDocumentCandidates,
        resolvedBillingDocument,
      ].filter(Boolean))];
    item.preparedCreationDate =
      latestRow.AccountingDocumentCreationDate;
    item.preparedPostingDate =
      latestRow.PostingDate;
    item.preparedInvoiceNo = sapInvoiceNo;
    item.preparedAccountingDoc =
      getAccountingDoc(latestRow);
    item.preparedKey = latestKey;
    item.preparedPdfPath = pdfPath;

    item.preparationError = null;
    item.preparationAttempts = 0;
    item.preparationNextAttemptAt = null;
    item.updatedAt = new Date().toISOString();

    saveState();

    log(
      `PREPARED: ${sapInvoiceNo} - AR + signed GOS PDF + MATCH confirmed.`
    );

    return true;

  
} catch (error) {
  const failedAt = new Date().toISOString();
  const errorMessage = error?.message || String(error);

  item.status = "FAILED";
  item.error = errorMessage;
  item.failedAt = failedAt;

  item.preparationStatus = "FAILED";
  item.preparationError = errorMessage;
  item.preparationNextAttemptAt = null;

  // Remove from active queue
  const queue = getQueueArrayForItem(item);
  const queueIndex = queue.findIndex(
    (queuedItem) => queuedItem.id === item.id
  );

  if (queueIndex !== -1) {
    queue.splice(queueIndex, 1);
  }

  // Add to failed invoices
  state.failed[item.key] = createFailedInvoiceHistory(
    item,
    errorMessage,
    failedAt
  );

  item.updatedAt = failedAt;

  saveState();

  try {
    await syncInvoiceFinalStatusToCbo(
      "FAILED",
      item,
      state.failed[item.key]
    );
  } catch (cboError) {
    log("CBO FAILED status update error:", cboError.message);
  }

  log(
    `INVOICE MOVED TO FAILED: ${item.invoiceNo || item.key}:`,
    errorMessage
  );

  return false;
}

}

/* =========================================================
   PROCESS ONE QUEUE ITEM
========================================================= */

async function processQueueItem(item) {
  const lockKey = item.key;
  if (!acquireInvoiceLock(lockKey)) {
    item.status = "QUEUED";
    item.updatedAt = new Date().toISOString();
    saveState();
    log(
      `Skipped queue send because another worker holds the invoice lock: ${item.invoiceNo || lockKey}`
    );
    return;
  }

  try {
    await processQueueItemWithLock(item, lockKey);
  } finally {
    releaseInvoiceLock(lockKey);
  }
}

async function processQueueItemWithLock(item, lockKey) {
  const latestKey = item.preparedKey || lockKey;

  if (state.sent[lockKey] || state.sent[latestKey]) {
    item.status = "SENT";
    item.message = "Already sent; duplicate prevented.";
    item.updatedAt = new Date().toISOString();
    saveState();
    return;
  }

  if (state.duplicates[lockKey] || state.duplicates[latestKey]) {
    const duplicate = state.duplicates[lockKey] || state.duplicates[latestKey];
    item.status = "DUPLICATE";
    item.error =
      duplicate.error || "Invoice already exists in INEBURA.";
    item.updatedAt = new Date().toISOString();
    saveState();
    return;
  }

 if (
  !isMissingInvoiceItem(item) &&
  skipPreviousDayQueueItem(item)
) {
  saveState();

  log(
    `Skipped prior-day invoice; carry-forward is disabled: ${item.invoiceNo || item.key}`
  );

  return;
}

  log(
    "10-minute window completed. Sending prepared invoice:",
    item.invoiceNo || item.key
  );

  // Safety: NEVER send before the delay is complete
  if (
    new Date(item.processAfter).getTime() >
    Date.now()
  ) {
    log(
      `Not ready to send yet: ${item.invoiceNo || item.key}`
    );
    item.status = "QUEUED";
    return;
  }

  if (!getItemPostingDate(item)) {
    throw new Error(
      `Invoice ${item.invoiceNo || item.key} does not have a saved SAP posting date. Do not send.`
    );
  }

  item.preparedPostingDate = getItemPostingDate(item);

  // Preparation must already be complete
  if (
    item.preparationStatus !== "READY" ||
    !item.preparedPayload
  ) {
    throw new Error(
      `Invoice ${item.invoiceNo || item.key} was not fully prepared during the 10-minute window. AR/PDF validation is not complete. Do not send.`
    );
  }

  const finalDocumentType = normalize(
  item.preparedAccountingDocumentType ||
  item.accountingDocumentType
).toUpperCase();

if (["RV", "DG"].includes(finalDocumentType)) {
  try {
    validateFourReferenceMatch(
      item.preparedReferenceSnapshot,
      item
    );

    log(
      `FINAL FOUR-REFERENCE CHECK PASSED: ${item.invoiceNo}`
    );
  } catch (error) {
    throw new Error(
      `BLOCKED BEFORE INEBURA: ${error.message}`
    );
  }
}


  // Duplicate protection
  if (state.sent[latestKey]) {
    item.status = "SENT";
    item.message =
      "Already sent; duplicate prevented.";
    item.updatedAt = new Date().toISOString();

    saveState();

    return;
  }

  const documentType =
    item.preparedAccountingDocumentType ||
    item.accountingDocumentType ||
    getItemAccountingDocumentType(item);
 const pdfRequired = ["RV", "DG"].includes(documentType);

  let pdfBuffer = null;
  const preparedPdfExists =
    item.preparedPdfPath &&
    fs.existsSync(item.preparedPdfPath);

  if (preparedPdfExists) {
    pdfBuffer = fs.readFileSync(item.preparedPdfPath);
 } else if (pdfRequired) {
    const billingDocumentCandidates =
      item.preparedBillingDocumentCandidates ||
      [
        item.preparedBillingDocument,
        item.assignmentReference,
        item.preparedInvoiceNo,
        item.invoiceNo,
      ];

    log(
      `Prepared PDF is missing on this app instance; recovering it from SAP for ${item.invoiceNo}.`
    );

    try {
//      const pdfResult = await fetchBillingPdfFromCandidates(
//   billingDocumentCandidates,
//   item.preparedAccountingDoc || item.accountingDoc,
//   documentType
// );

const pdfResult = await fetchBillingPdfFromCandidates(
  billingDocumentCandidates,
  item.preparedAccountingDoc || item.accountingDoc,
  documentType,
  item.preparedInvoiceNo || item.invoiceNo
);


      pdfBuffer = pdfResult.pdfBuffer;
      item.preparedBillingDocument =
        pdfResult.billingDocument || item.preparedBillingDocument;
    } catch (error) {
      if (documentType !== "DR" || !isBillingPdfNotFound(error)) {
        throw new Error(
          `Prepared PDF is missing and could not be recovered from SAP for ${item.invoiceNo}: ${error.message}`
        );
      }

      log(
        `No signed GOS attachment maintained for DR debit note ${item.invoiceNo}; sending data only.`
      );
    }
  }


  // FINAL PDF IDENTITY CHECK BEFORE INEBURA
if (pdfRequired && pdfBuffer) {
  await verifyPdfIdentity(
    pdfBuffer,
    item.preparedInvoiceNo || item.invoiceNo,
    item.preparedBillingDocument ||
      item.billingDocument ||
      "UNKNOWN"
  );
}

  if (pdfBuffer && !pdfBuffer.length) {
    throw new Error(
      `Prepared PDF is empty for ${item.invoiceNo}. Do not send.`
    );
  }

  if (!pdfBuffer && pdfRequired) {
  throw new Error(
    `Signed GOS PDF NOT AVAILABLE for ${documentType} invoice ${item.invoiceNo}. Do not send.`
  );
}

  if (pdfBuffer) {
    const pdfHeader = pdfBuffer
      .subarray(0, 4)
      .toString("ascii");

    if (pdfHeader !== "%PDF") {
      throw new Error(
        `Prepared PDF is invalid for ${item.invoiceNo}. Do not send.`
      );
    }
  }

  if (
  !isMissingInvoiceItem(item) &&
  skipPreviousDayQueueItem(item)
) {
    saveState();
    log(
      `Skipped prior-day invoice before INEBURA submission; carry-forward is disabled: ${item.invoiceNo || item.key}`
    );
    return;
  }

  log(
    pdfBuffer
      ? "AR DATA + signed GOS PDF + MATCH already confirmed."
      : "AR DATA validated; no signed GOS attachment maintained for DR debit note."
  );

  log(
    "10-minute delay completed. Sending to INEBURA:",
    item.preparedInvoiceNo
  );
  const payloadRow = Array.isArray(item.preparedPayload)
    ? item.preparedPayload[0]
    : item.preparedPayload;
  log(
    `INEBURA city fields for ${item.preparedInvoiceNo}:`,
    JSON.stringify({
      city: payloadRow?.City || "",
      postalCode: payloadRow?.["Postal Code"] || "",
      shipToCity: payloadRow?.["Ship To City"] || "",
    })
  );

  // One multipart request, with the signed GOS PDF when SAP has one.
  const ineburaResponse =
    await sendIneburaInvoiceWithPdf({
      payload: item.preparedPayload,
      pdfBuffer,
      invoiceNo: item.preparedInvoiceNo,
    });

  // ONLY after successful INEBURA response
  state.sent[latestKey] = {
    key: latestKey,
    isMissingInvoice: isMissingInvoiceItem(item),
    invoiceNo: item.preparedInvoiceNo,
    accountingDoc:
      item.preparedAccountingDoc,
    sapCreationDate:
      item.preparedCreationDate ||
      item.sapCreationDate,
    sapCreatedDate:
      item.preparedCreationDate ||
      item.sapCreatedDate ||
      item.sapCreationDate,
    sapPostingDate:
      item.preparedPostingDate ||
      item.sapPostingDate,
    customerCode:
      payloadRow?.["Customer Code"] ||
      item.customerCode ||
      "",
    client:
      payloadRow?.Client ||
      item.client ||
      getClientFromProfitCenter(item.profitCenter),
    profitCenter:
      item.profitCenter ||
      payloadRow?.["Profit Center"] ||
      "",
    accountingDocumentType:
      item.preparedAccountingDocumentType ||
      item.accountingDocumentType ||
      getItemAccountingDocumentType(item),
    signedPdfSent: Boolean(pdfBuffer),
    pdfSource: pdfBuffer ? "SAP_GOS_ATTACHMENT" : "",
    sentAt: new Date().toISOString(),
    failedAt: "",
    retryCount: 0,
    lastRetryDate: "",
    lastRetryStatus: "",
    lastRetryError: "",
    ineburaResponse,
  };
  delete state.duplicates[latestKey];

  item.status = "SENT";
  item.signedPdfSent = Boolean(pdfBuffer);
  item.pdfSource = pdfBuffer ? "SAP_GOS_ATTACHMENT" : "";
  item.updatedAt = new Date().toISOString();
  item.response = {
    ineburaResponse,
  };

  item.error = null;
  item.failedAt = null;
  delete state.duplicates[latestKey];
  delete state.failed[latestKey];

  saveState();
  await syncInvoiceFinalStatusToCbo(
  "SENT",
  item,
  state.sent[latestKey]
);


  // Remove temporary PDF after successful send
  try {
    try {
      if (
        item.preparedPdfPath &&
        fs.existsSync(item.preparedPdfPath)
      ) {
        fs.unlinkSync(item.preparedPdfPath);
      }
    } catch (cleanupError) {
      log(
        "Duplicate invoice PDF cleanup failed:",
        cleanupError.message
      );
    }
  } catch (cleanupError) {
    log(
      "Prepared PDF cleanup failed:",
      cleanupError.message
    );
  }

  log(
    `SUCCESS: Invoice ${item.preparedInvoiceNo}${pdfBuffer ? " + signed GOS PDF" : " data only"} sent to INEBURA.`
  );
}




/* =========================================================
   ADD SAP RECORD TO QUEUE
========================================================= */

function enqueueRow(row) {
  if (!isTodayInvoice(row)) {
    return {
      queued: false,
      reason: "NOT_TODAY_INVOICE",
    };
  }

  const documentType = getAccountingDocumentType(row);
  if (!["RV", "DZ", "DR", "DG"].includes(documentType)) {
    return {
      queued: false,
      reason: "UNSUPPORTED_DOCUMENT_TYPE",
    };
  }

  if (
    documentType === "RV" &&
    !normalize(row.BillingDocumentType)
  ) {
    return {
      queued: false,
      reason: "RV_WITHOUT_BILLING_DOCUMENT_TYPE",
    };
  }

  const profitCenter =
    getProfitCenter(row);

  /*
    PROFIT CENTER CHECK
  */

  if (
    !isAllowedProfitCenter(
      profitCenter
    )
  ) {
    return {
      queued: false,

      reason:
        "PROFIT_CENTER_NOT_ALLOWED",
    };
  }

  /*
    UNIQUE KEY
  */

  const key =
    makeInvoiceKey(row);

  /*
    ALREADY SENT
  */

  if (
    state.sent[key]
  ) {
    return {
      queued: false,

      reason:
        "ALREADY_SENT",

      key,
    };
  }

  if (state.duplicates[key]) {
    return {
      queued: false,
      reason: "ALREADY_EXISTS_IN_INEBURA",
      key,
    };
  }

  if (state.failed[key]) {
    return {
      queued: false,
      reason: "ALREADY_FAILED",
      key,
    };
  }

  /*
    ALREADY IN QUEUE
  */

  const alreadyQueued =
    getAllQueueItems().some(
      (item) =>
        item.key === key &&
        [
          "QUEUED",
          "PROCESSING",
        ].includes(
          item.status
        )
    );

  if (alreadyQueued) {
    return {
      queued: false,

      reason:
        "ALREADY_QUEUED",

      key,
    };
  }

  /*
    CONFIGURED WAITING WINDOW
  */

  const queuedAt =
    new Date();

  const processAfter =
    new Date(
      queuedAt.getTime() +
        delayMinutes *
          60 *
          1000
    );

  /*
    CREATE QUEUE ITEM
  */

  const item = {
    id:
      `${Date.now()}-${Math.random()
        .toString(36)
        .slice(2, 8)}`,

    key,

    companyCode:
      getCompanyCode(row),

    accountingDoc:
      getAccountingDoc(row),

    invoiceNo:
      getInvoiceNumber(row),

      documentReferenceID:
  normalize(row.DocumentReferenceID),

assignmentReference:
  normalize(row.AssignmentReference),

referenceDocument:
  normalize(row.ReferenceDocument),

    profitCenter,
    customerCode: normalize(row.Customer),
    client: getClientFromProfitCenter(profitCenter),
    accountingDocumentType: documentType,

    queuedAt:
      queuedAt.toISOString(),

    processAfter:
      processAfter.toISOString(),

    status:
      "QUEUED",

    attempts: 0,

    createdFrom:
      "SAP_AR_AGING",

    sapCreationDate:
      row.AccountingDocumentCreationDate,
    sapPostingDate:
      row.PostingDate,
  };

  state.queue.push(
    item
  );

  saveState();

  return {
    queued: true,

    item,
  };
}

/* =========================================================
   SAP SYNC
========================================================= */

async function syncSAP() {
  if (syncRunning) {
    return {
      skipped: true,

      reason:
        "SYNC_ALREADY_RUNNING",
    };
  }

  syncRunning = true;

  const started =
    new Date().toISOString();

  let rows = [];

  let queued = 0;
  let skipped = 0;
  let rejected = 0;

  try {
    /*
      Fetch SAP AR Aging
    */

   rows = await fetchAllSAPRows();

    log(
      `SAP returned ${rows.length} records`
    );

    /*
      Check each invoice
    */

    for (const row of rows) {

  // Only process today's invoices.
  if (!isTodayInvoice(row)) {
    skipped++;
    continue;
  }

  const result = enqueueRow(row);


  if (result.queued) {
    queued++;
  } else if (
    result.reason === "PROFIT_CENTER_NOT_ALLOWED"
  ) {
    rejected++;
  } else if (
  result.reason === "UNSUPPORTED_DOCUMENT_TYPE" ||
  result.reason === "RV_WITHOUT_BILLING_DOCUMENT_TYPE"
  ) {
  skipped++;
  } else {
    skipped++;
  }
}

    /*
      Save sync result
    */

    state.lastSyncAt =
      new Date().toISOString();

    state.lastSyncResult = {
      started,

      rows:
        rows.length,

      queued,

      skipped,

      rejected,
    };

    saveState();

    return (
      state.lastSyncResult
    );
  } finally {
    syncRunning = false;
  }
}

/* =========================================================
   PROCESS DUE QUEUE
========================================================= */

async function processDueItems() {
  if (processRunning) {
    return;
  }

  processRunning = true;

  try {
    let skippedPreviousDayItems = 0;
    for (const item of state.queue) {
      if (
  ["QUEUED", "PROCESSING"].includes(item.status) &&
  !isMissingInvoiceItem(item) &&
  skipPreviousDayQueueItem(item)
) {
        skippedPreviousDayItems += 1;
      }
    }

    if (skippedPreviousDayItems > 0) {
      saveState();
      log(
        `Skipped ${skippedPreviousDayItems} unresolved invoice(s) with a prior-day SAP Posting Date; carry-forward is disabled.`
      );
    }

    const concurrency = Math.max(
      1,
      Number(process.env.PROCESS_CONCURRENCY || 10)
    );

    const currentTime = Date.now();
    const due = state.queue
      .filter(
        (item) =>
          item.status === "QUEUED" &&
            !activeInvoiceLocks.has(String(item.key || "").trim()) &&
            item.preparationStatus === "READY" &&
            (
  isMissingInvoiceItem(item) ||
  isTodayRecord(getItemEligibilityDate(item))
) &&
Boolean(getItemEligibilityDate(item)) &&
new Date(item.processAfter).getTime() <= currentTime
      )
      .sort(
        (a, b) =>
          new Date(a.processAfter).getTime() -
          new Date(b.processAfter).getTime()
      );
    const missingDue = state.missingQueue
      .filter(
        (item) =>
          item.status === "QUEUED" &&
          !activeInvoiceLocks.has(String(item.key || "").trim()) &&
          item.preparationStatus === "READY" &&
          Boolean(getItemEligibilityDate(item)) &&
          new Date(item.processAfter).getTime() <= currentTime
      )
      .sort(
        (a, b) =>
          new Date(a.processAfter).getTime() -
          new Date(b.processAfter).getTime()
      );

    const availableSendSlots = Math.max(
      0,
      concurrency - activeSendCount
    );
    const itemsToProcess = due.slice(
      0,
      availableSendSlots
    );
    const missingItemsToProcess = missingDue.slice(
      0,
      Math.max(0, 1 - activeMissingSendCount)
    );

    if (itemsToProcess.length > 0 || missingItemsToProcess.length > 0) {
      log(
        `Found ${due.length} regular and ${missingDue.length} missing prepared invoice(s) whose delay is completed.`
      );

      for (const item of [...itemsToProcess, ...missingItemsToProcess]) {
        item.status = "PROCESSING";
        item.attempts = (item.attempts || 0) + 1;
        item.updatedAt = new Date().toISOString();
      }

      saveState();
    }

    async function sendItem(item, workerId, isMissing = false) {
      try {
        log(
          `Worker ${workerId} sending invoice: ${
            item.preparedInvoiceNo ||
            item.invoiceNo ||
            item.key
          }`
        );

        try {
          await processQueueItem(item);
        } catch (error) {
          if (isIneburaDuplicateRejection(error.message)) {
            const duplicateAt = new Date().toISOString();
            item.status = "DUPLICATE";
            item.error = error.message;
            item.duplicateAt = duplicateAt;
            item.updatedAt = duplicateAt;
            state.duplicates[item.key] = {
              ...item,
              duplicateAt,
            };
           delete state.failed[item.key];
saveState();

await syncInvoiceFinalStatusToCbo(
  "DUPLICATE",
  item,
  state.duplicates[item.key]
);

            if (
              item.preparedPdfPath &&
              fs.existsSync(item.preparedPdfPath)
            ) {
              fs.unlinkSync(item.preparedPdfPath);
            }

            log(
              "Invoice already exists in INEBURA; moved out of Failed:",
              item.key,
              error.message
            );
            return;
          }

          item.status = "FAILED";
          item.error = error.message;
          item.retryBlocked =
            Boolean(error.submissionUncertain) ||
            isInvoiceCreatedPdfFailure(error.message);
          item.updatedAt = new Date().toISOString();

          const failedAt = new Date().toISOString();
          item.failedAt = failedAt;
          state.failed[item.key] = createFailedInvoiceHistory(
  item,
  error.message,
  failedAt
);

saveState();

await syncInvoiceFinalStatusToCbo(
  "FAILED",
  item,
  state.failed[item.key]
);

          log(
            "Queue item failed:",
            item.key,
            error.message
          );
        }
      } finally {
        if (isMissing) {
          activeMissingSendCount -= 1;
        } else {
          activeSendCount -= 1;
        }
      }
    }

    activeSendCount += itemsToProcess.length;
    itemsToProcess.forEach((item, index) => {
      void sendItem(item, index + 1).catch((error) =>
        log(
          `Unexpected send worker error for ${item.invoiceNo || item.key}:`,
          error.message
        )
      );
    });
    activeMissingSendCount += missingItemsToProcess.length;
    missingItemsToProcess.forEach((item, index) => {
      void sendItem(item, `M${index + 1}`, true).catch((error) =>
        log(
          `Unexpected missing-invoice send worker error for ${item.invoiceNo || item.key}:`,
          error.message
        )
      );
    });

    const preparingItems = state.queue
      .filter(
        (item) =>
          item.status === "QUEUED" &&
            !preparingQueueIds.has(item.id) &&
           item.preparationStatus !== "READY" &&
(
  isMissingInvoiceItem(item) ||
  isTodayRecord(getItemEligibilityDate(item))
) &&

Number.isFinite(new Date(item.queuedAt).getTime()) &&

new Date(item.queuedAt).getTime() +
  getItemPreparationDelayMinutes(item) * 60 * 1000 <= Date.now() &&
(
  !item.preparationNextAttemptAt ||
  !Number.isFinite(
    new Date(item.preparationNextAttemptAt).getTime()
  ) ||
  new Date(item.preparationNextAttemptAt).getTime() <= Date.now()
)
      )
      .sort(
        (a, b) =>
          new Date(a.queuedAt).getTime() -
          new Date(b.queuedAt).getTime()
      );
    const missingPreparingItems = state.missingQueue
      .filter(
        (item) =>
          item.status === "QUEUED" &&
          !preparingMissingQueueIds.has(item.id) &&
          item.preparationStatus !== "READY" &&
          Boolean(getItemEligibilityDate(item)) &&
          Number.isFinite(new Date(item.queuedAt).getTime()) &&
          new Date(item.queuedAt).getTime() +
            getItemPreparationDelayMinutes(item) * 60 * 1000 <= Date.now() &&
          (!item.preparationNextAttemptAt ||
            !Number.isFinite(
              new Date(item.preparationNextAttemptAt).getTime()
            ) ||
            new Date(item.preparationNextAttemptAt).getTime() <= Date.now())
      )
      .sort(
        (a, b) =>
          new Date(a.queuedAt).getTime() -
          new Date(b.queuedAt).getTime()
      );

    const canStartPreparation =
      Date.now() - lastPreparationAt >= 5000;
    const prepareConcurrency = canStartPreparation
      ? Math.max(
          0,
          concurrency - activeSendCount - preparingQueueIds.size
        )
      : 0;
    const itemsToPrepare = preparingItems.slice(0, prepareConcurrency);
    const canStartMissingPreparation =
      Date.now() - lastMissingPreparationAt >= 5000;
    const missingPrepareConcurrency = canStartMissingPreparation
      ? Math.max(
          0,
          1 - activeMissingSendCount - preparingMissingQueueIds.size
        )
      : 0;
    const missingItemsToPrepare = missingPreparingItems.slice(
      0,
      missingPrepareConcurrency
    );
    const agingRowsPromise =
      itemsToPrepare.length > 0 || missingItemsToPrepare.length > 0
  ? getCachedSAPRows()
  : null;

    async function prepareItem(item, workerId, isMissing = false) {
      try {
        if (item.status !== "QUEUED") {
          return;
        }

        log(
          `Worker ${workerId} preparing invoice: ${
            item.invoiceNo || item.key
          }`
        );

        await prepareQueueItem(item, agingRowsPromise);
      } catch (error) {
        log(
          `Preparation worker error for ${
            item.invoiceNo || item.key
          }:`,
          error.message
        );
      } finally {
        if (isMissing) {
          preparingMissingQueueIds.delete(item.id);
        } else {
          preparingQueueIds.delete(item.id);
        }
      }
    }

    if (itemsToPrepare.length > 0) {
      lastPreparationAt = Date.now();
      itemsToPrepare.forEach((item, index) => {
        preparingQueueIds.add(item.id);
        void prepareItem(
          item,
          activeSendCount + index + 1
        );
      });
    }
    if (missingItemsToPrepare.length > 0) {
      lastMissingPreparationAt = Date.now();
      missingItemsToPrepare.forEach((item, index) => {
        preparingMissingQueueIds.add(item.id);
        void prepareItem(item, `M${index + 1}`, true);
      });
    }
  } finally {
    processRunning = false;
  }
}

function startFailedInvoiceRetry(source, requestedKeys = null) {
  if (failedRetryRunning) {
    return null;
  }

  reconcileFailedQueueItems();

  const invoiceKeys = Object.keys(state.failed).filter(
  (key) =>
    (!requestedKeys || requestedKeys.includes(key)) &&
    !state.sent[key] &&
    !state.duplicates[key]
);
  const startedAt = new Date().toISOString();
  failedRetryRunning = true;
  failedRetryProgress = {
    runId: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    source,
    status: "RUNNING",
    total: invoiceKeys.length,
    startDate: null,
endDate: null,
    processed: 0,
    succeeded: 0,
    failed: 0,
    skipped: 0,
    latestErrors: [],
    startedAt,
    completedAt: null,
  };

  void (async () => {
    try {
     const agingRowsPromise = invoiceKeys.length
  ? fetchAllSAPRows()
  : Promise.resolve([]);

      for (const key of invoiceKeys) {
        try {
          const result = await retryFailedInvoice(key, agingRowsPromise);
          if (result.outcome === "SENT") {
            failedRetryProgress.succeeded += 1;
          } else if (result.outcome === "FAILED") {
            failedRetryProgress.failed += 1;
          } else {
            failedRetryProgress.skipped += 1;
          }
          if (result.error) {
            failedRetryProgress.latestErrors.unshift({
              key,
              invoiceNo:
                state.failed[key]?.invoiceNo ||
                state.sent[key]?.invoiceNo ||
                key,
              error: result.error,
              status: result.outcome,
            });
            failedRetryProgress.latestErrors =
              failedRetryProgress.latestErrors.slice(0, 10);
          }
        } catch (error) {
          const item = state.failed[key];
          if (item) {
            const retryDate = new Date().toISOString();
            const retryCount = (Number(item.retryCount) || 0) + 1;
            state.failed[key] = createFailedInvoiceHistory(
              item,
              error.message,
              item.failedAt || retryDate
            );
            Object.assign(state.failed[key], {
              retryCount,
              lastRetryDate: retryDate,
              lastRetryStatus: "FAILED",
              lastRetryError: error.message,
            });
            saveState();
          }
          failedRetryProgress.failed += 1;
          failedRetryProgress.latestErrors.unshift({
            key,
            invoiceNo: item?.invoiceNo || key,
            error: error.message,
            status: "FAILED",
          });
          failedRetryProgress.latestErrors =
            failedRetryProgress.latestErrors.slice(0, 10);
        } finally {
          failedRetryProgress.processed += 1;
        }
      }

      failedRetryProgress.status = "COMPLETED";
    } catch (error) {
      failedRetryProgress.status = "FAILED";
      failedRetryProgress.latestErrors.unshift({
        error: error.message,
        status: "FAILED",
      });
      log(`Failed invoice retry run (${source}) failed:`, error.message);
    } finally {
      failedRetryProgress.completedAt = new Date().toISOString();
      failedRetryRunning = false;
    }
  })();

  return {
    runId: failedRetryProgress.runId,
    total: failedRetryProgress.total,
  };
}

function getManualDateKey(value) {
  const date = parseDate(value);
  if (!date) {
    return "";
  }

  return [
    date.getUTCFullYear(),
    String(date.getUTCMonth() + 1).padStart(2, "0"),
    String(date.getUTCDate()).padStart(2, "0"),
  ].join("-");
}

function getManualInvoicePreview(row, key) {
  const documentType = getAccountingDocumentType(row);
  const customerCode = normalize(
    row.Customer ||
      row.CustomerNumber ||
      row.CustomerCode ||
      ""
  );
  const profitCenter = getProfitCenter(row);
  return {
    key,
    companyCode: getCompanyCode(row),
    invoiceNo: getInvoiceNumber(row),
    accountingDoc: getAccountingDoc(row),
    documentType,
    accountingDocumentType: documentType,
    postingDate: row.PostingDate || row["Posting Date"] || "",
    customer: customerCode,
    customerCode,
    client: getClientFromProfitCenter(profitCenter),
    amount: getSAPAmount(
      row.INVOICE_VALUE,
      row.AmountInCompanyCodeCurrency,
      row.TotalNotOvrdAmtInDspCrcy
    ),
    profitCenter,
    pdfStatus: documentType === "RV" ? "Required on push" : "Not required",
  };
}

function getManualFailedInvoiceRecord(item) {
  const row = item.sapRow || {};
  const profitCenter = getProfitCenter(row) || item.profitCenter || "";
  const customerCode = normalize(
    row.Customer ||
      row.CustomerNumber ||
      row.CustomerCode ||
      item.customerCode ||
      item.customer ||
      ""
  );

  return {
    id: item.queueId || item.id || item.key,
    key: item.key,
    companyCode:
      getCompanyCode(row) ||
      item.companyCode ||
      String(item.key || "").split("|")[0],
    invoiceNo: getInvoiceNumber(row) || item.invoiceNo || "",
    accountingDoc: getAccountingDoc(row) || item.accountingDoc || "",
    accountingDocumentType:
      getAccountingDocumentType(row) ||
      item.accountingDocumentType ||
      item.documentType ||
      "",
    sapCreationDate:
      row.AccountingDocumentCreationDate || item.sapCreationDate || "",
    sapCreatedDate:
      row.AccountingDocumentCreationDate || item.sapCreatedDate || "",
    sapPostingDate:
      row.PostingDate ||
      row["Posting Date"] ||
      item.sapPostingDate ||
      item.postingDate ||
      "",
    customerCode,
    client:
      item.client || getClientFromProfitCenter(profitCenter),
    profitCenter,
    createdFrom: "MANUAL_RECONCILIATION",
    retryBlocked:
      Boolean(item.retryBlocked) ||
      isInvoiceCreatedPdfFailure(item.error || ""),
    retryCount: Number(item.retryCount) || 0,
    lastRetryDate: item.lastRetryDate || null,
    lastRetryStatus: item.lastRetryStatus || "",
    lastRetryError: item.lastRetryError || "",
  };
}

function getManualProgressResponse() {
  const progress = manualReconciliation.progress;
  const queue = progress
    ? manualReconciliation.queue.filter(
        (item) => item.runId === progress.runId
      )
    : [];
  return {
    progress,
    failedInvoices: queue
      .filter(
        (item) =>
          item.status === "FAILED" &&
          state.failed[item.key] &&
          !state.sent[item.key]
      )
      .map((item) => {
        const failedItem = state.failed[item.key];
        return {
          key: item.key,
          invoiceNo: failedItem.invoiceNo || item.invoiceNo,
          accountingDoc: failedItem.accountingDoc || item.accountingDoc,
          documentType:
            failedItem.accountingDocumentType || item.documentType,
          postingDate: failedItem.sapPostingDate || item.postingDate,
          error: failedItem.error || item.error || "",
        };
      }),
  };
}

function startManualReconciliation(items, source = "CHECK") {
  if (manualReconciliation.progress?.status === "RUNNING") {
    return null;
  }

  const runId = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const startedAt = new Date().toISOString();
  const runItems = items.map((item) => ({
    ...item,
    queueId: `${runId}-${Math.random().toString(36).slice(2, 8)}`,
    runId,
    source,
    status: "QUEUED",
    error: "",
    createdAt: startedAt,
    updatedAt: startedAt,
  }));
  manualReconciliation.queue.push(...runItems);
  manualReconciliation.progress = {
    runId,
    source,
    status: "RUNNING",
    total: runItems.length,
    processed: 0,
    processing: 0,
    succeeded: 0,
    skipped: 0,
    failed: 0,
    currentInvoice: "",
    latestErrors: [],
    startedAt,
    completedAt: null,
  };
  saveManualReconciliation();

  void processManualReconciliationQueue(runId, runItems).catch((error) => {
    log("Manual reconciliation process stopped unexpectedly:", error.message);
    if (manualReconciliation.progress?.runId === runId) {
      manualReconciliation.progress.status = "FAILED";
      manualReconciliation.progress.processing = 0;
      manualReconciliation.progress.currentInvoice = "";
      manualReconciliation.progress.completedAt = new Date().toISOString();
      manualReconciliation.progress.latestErrors.unshift({
        error: error.message,
        status: "FAILED",
      });
      manualReconciliation.progress.latestErrors =
        manualReconciliation.progress.latestErrors.slice(0, 10);
      try {
        saveManualReconciliation();
      } catch (saveError) {
        log(
          "Unable to persist failed manual reconciliation state:",
          saveError.message
        );
      }
    }
  });
  return { runId, total: runItems.length };
}

async function processManualReconciliationQueue(runId, items) {
  const progress = manualReconciliation.progress;
  if (!progress || progress.runId !== runId) {
    return;
  }

  const manualDelayMinutes = Number(process.env.MANUAL_PUSH_DELAY_MINUTES || 0);
  if (manualDelayMinutes > 0) await new Promise(r => setTimeout(r, manualDelayMinutes * 60 * 1000));

  for (const item of items) {
    progress.processing = 1;
    progress.currentInvoice = item.invoiceNo || item.accountingDoc || item.key;
    item.status = "PROCESSING";
    item.updatedAt = new Date().toISOString();
    saveManualReconciliation();

    let lockAcquired = false;
    try {
      if (state.sent[item.key]) {
        item.status = "SKIPPED";
        item.error = "Already sent to INEBURA; duplicate prevented.";
        progress.skipped += 1;
      } else if (state.failed[item.key]) {
        item.status = "SKIPPED";
        item.error =
          "Already recorded in Failed Invoices; use the shared retry control.";
        progress.skipped += 1;
      } else if (state.duplicates[item.key]) {
        item.status = "SKIPPED";
        item.error = "Already recorded as an INEBURA duplicate; sending was prevented.";
        progress.skipped += 1;
      } else if (
        getAllQueueItems().some(
          (queuedItem) =>
            queuedItem.key === item.key &&
            ["QUEUED", "PROCESSING"].includes(queuedItem.status)
        )
      ) {
        item.status = "SKIPPED";
        item.error = "Invoice is already in the automatic SAP queue.";
        progress.skipped += 1;
      } else if (!(lockAcquired = acquireInvoiceLock(item.key))) {
        item.status = "SKIPPED";
        item.error = "Another process is currently handling this invoice.";
        progress.skipped += 1;
      } else {
        const row = item.sapRow;
        // Validate Company Code before processing
if (getCompanyCode(row) !== "1000") {
  throw new Error(
    `BLOCKED: Only Company Code 1000 is allowed. Found: ${
      getCompanyCode(row) || "MISSING"
    }`
  );
}

        const documentType = getAccountingDocumentType(row);
        if (!["RV", "DZ", "DR","DG"].includes(documentType)) {
          throw new Error(
            `Unsupported SAP document type "${documentType || "missing"}".`
          );
        }
        if (
          documentType === "RV" &&
          !normalize(row.BillingDocumentType)
        ) {
          throw new Error("RV invoice has no SAP BillingDocumentType.");
        }

        const profitCenter = getProfitCenter(row);
        if (!isAllowedProfitCenter(profitCenter)) {
          throw new Error(
            `Profit Center "${profitCenter || "missing"}" is not allowed.`
          );
        }

        const payload = buildIneburaPayload(row);

// Keep SAP currency for internal logging only.
// Do not send unsupported SAP currency field names to INEBURA.
const sapCurrency = normalize(
  row.CompanyCodeCurrency || row.TransactionCurrency
);

log("SAP Company Code Currency:", sapCurrency || "MISSING");

        const missingFields = validatePayload(payload);
        if (missingFields.length) {
          throw new Error(
            `Required INEBURA fields missing: ${missingFields.join(", ")}`
          );
        }
       if (!(payload[0].clientCode || payload[0].Client)) {
          throw new Error(
            `No INEBURA Client mapping for Profit Center "${profitCenter}".`
          );
        }

        let pdfBuffer = null;
        let billingDocument = "";
        

        if (["RV", "DG"].includes(documentType)) {
  const candidates = getBillingDocumentCandidates(row);

  if (candidates.length === 0) {
    throw new Error(
      `Billing document / invoice number is missing; cannot fetch signed PDF for ${documentType}.`
    );
  }

  // const pdfResult = await fetchBillingPdfFromCandidates(
  //   candidates,
  //   getAccountingDoc(row),
  //   documentType
  // );

  const pdfResult = await fetchBillingPdfFromCandidates(
  candidates,
  getAccountingDoc(row),
  documentType,
  getInvoiceNumber(row)
);


  pdfBuffer = pdfResult.pdfBuffer;
  billingDocument = pdfResult.billingDocument;

  if (!Buffer.isBuffer(pdfBuffer) || pdfBuffer.length === 0) {
    throw new Error(
      `Signed SAP PDF is not available for ${documentType} invoice ${item.invoiceNo}.`
    );
  }

  if (pdfBuffer.subarray(0, 4).toString("ascii") !== "%PDF") {
    throw new Error(
      `Invalid signed SAP PDF received for ${documentType} invoice ${item.invoiceNo}.`
    );
  }
}

        if (
          state.sent[item.key] ||
          state.failed[item.key] ||
          state.duplicates[item.key]
        ) {
          item.status = "SKIPPED";
          item.error = state.sent[item.key]
            ? "Invoice was recorded in INEBURA during processing."
            : state.failed[item.key]
              ? "Invoice was recorded in Failed Invoices during processing."
              : "Invoice was recorded as an INEBURA duplicate during processing.";
          progress.skipped += 1;
        } else {  
          
          
const payloadRow = Array.isArray(payload)
  ? payload[0]
  : payload;

log("========== INEBURA PRE-SEND CHECK ==========");

log("SAP Accounting Document:", getAccountingDoc(row));

log("INEBURA Document Number:",
  payloadRow?.["Document Number"] || "NOT MAPPED"
);

log("SAP Invoice Number:", getInvoiceNumber(row));

log("INEBURA Invoice Number:",
  payloadRow?.["Invoice No"] || "NOT MAPPED"
);

log("SAP Billing Document:", billingDocument || "NOT FOUND");

log("PDF Attached:", Boolean(pdfBuffer));

log("PDF Size:", pdfBuffer?.length || 0);

log("PDF Header:",
  pdfBuffer
    ? pdfBuffer.subarray(0, 4).toString("ascii")
    : "NO PDF"
);

log("Transaction Currency:",
  payloadRow?.TransactionCurrency || "MISSING"
);

log("============================================");


 const ineburaResponse = await sendIneburaInvoiceWithPdf({
            payload,
            pdfBuffer,
            invoiceNo: getInvoiceNumber(row),
          });

          const invoiceNo = getInvoiceNumber(row);
          const accountingDoc = getAccountingDoc(row);
          state.sent[item.key] = {
            key: item.key,
            invoiceNo,
            accountingDoc,
            sapCreationDate: row.AccountingDocumentCreationDate || "",
            sapCreatedDate: row.AccountingDocumentCreationDate || "",
            sapPostingDate: row.PostingDate || row["Posting Date"] || "",
            customerCode: payload[0]?.["Customer Code"] || "",
            client: payload[0]?.Client || "",
            profitCenter: profitCenter || payload[0]?.["Profit Center"] || "",
            accountingDocumentType: documentType,
            signedPdfSent: Boolean(pdfBuffer),
            pdfSource: pdfBuffer ? "SAP_GOS_ATTACHMENT" : "",
            billingDocument,
            sentAt: new Date().toISOString(),
            failedAt: "",
            retryCount: 0,
            lastRetryDate: "",
            lastRetryStatus: "",
            lastRetryError: "",
            ineburaResponse,
          };
          delete state.duplicates[item.key];
          delete state.failed[item.key];
          saveState();
          item.status = "SENT";
          item.signedPdfSent = Boolean(pdfBuffer);
          item.updatedAt = new Date().toISOString();
          progress.succeeded += 1;
        }
      }
    } catch (error) {
      item.error = error.message || "Manual invoice processing failed.";
      item.retryBlocked = Boolean(error.submissionUncertain);
      item.updatedAt = new Date().toISOString();

      if (state.sent[item.key]) {
        item.status = "SKIPPED";
        item.error = "Already sent to INEBURA; no failed record was created.";
        progress.skipped += 1;
      } else if (state.failed[item.key]) {
        item.status = "SKIPPED";
        item.error =
          "Already recorded in Failed Invoices; duplicate failure was not created.";
        progress.skipped += 1;
      } else if (state.duplicates[item.key]) {
        item.status = "SKIPPED";
        item.error = "Already recorded as an INEBURA duplicate; no failed record was created.";
        progress.skipped += 1;
      } else {
        item.status = "FAILED";
        item.failedAt = item.updatedAt;
        state.failed[item.key] = createFailedInvoiceHistory(
          getManualFailedInvoiceRecord(item),
          item.error,
          item.failedAt
        );
        saveState();
        progress.failed += 1;
        progress.latestErrors.unshift({
          key: item.key,
          invoiceNo: item.invoiceNo,
          error: item.error,
          status: "FAILED",
        });
        progress.latestErrors = progress.latestErrors.slice(0, 10);
        log(
          `Manual reconciliation failed for ${item.invoiceNo || item.key}:`,
          item.error
        );
      }
    } finally {
      if (lockAcquired) {
        releaseInvoiceLock(item.key);
      }
      progress.processed += 1;
      progress.processing = 0;
      progress.currentInvoice = "";
      item.updatedAt = new Date().toISOString();
      saveManualReconciliation();
    }
  }

  progress.status = "COMPLETED";
  progress.completedAt = new Date().toISOString();
  progress.processing = 0;
  progress.currentInvoice = "";
  saveManualReconciliation();
}


//

/* =========================================================
   MISSING INVOICE AUTOMATION - 12 AM / 12 PM IST
========================================================= */

let missingInvoiceJobRunning = false;
let missingCboPendingCount = 0;
let missingSaveCounter = 0;

function addMissingInvoiceDays(dateKey, days) {
  const date = new Date(`${dateKey}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

function getMissingInvoiceDateRange(runType, now = new Date()) {
  const today = getIndiaDateKey(now);
  const targetDate =
    runType === "MIDNIGHT" || runType === "RECOVERY"
      ? addMissingInvoiceDays(today, -1)
      : today;

  if (!missingInvoiceJobState.initialScanCompleted) {
    return {
      fromDate: addMissingInvoiceDays(targetDate, -29),
      toDate: targetDate,
      mode: "INITIAL_30_DAY",
      hasWork: true,
    };
  }

  if (runType === "RECOVERY") {
    const lastDate = missingInvoiceJobState.lastSuccessfulFullDate;
    const fromDate = lastDate
      ? addMissingInvoiceDays(lastDate, 1)
      : addMissingInvoiceDays(targetDate, -29);

    if (fromDate > targetDate) {
      return {
        fromDate,
        toDate: targetDate,
        mode: "NO_UNPROCESSED_DATES",
        hasWork: false,
      };
    }

    return {
      fromDate,
      toDate: targetDate,
      mode: "RECOVERY_UNPROCESSED",
      hasWork: true,
    };
  }

  const lastDate = missingInvoiceJobState.lastSuccessfulFullDate;
  const fromDate = lastDate
    ? addMissingInvoiceDays(lastDate, 1)
    : targetDate;

  if (fromDate > targetDate) {
    return {
      fromDate,
      toDate: targetDate,
      mode: "NO_NEW_DATE",
      hasWork: false,
    };
  }

  return {
    fromDate,
    toDate: targetDate,
    mode: "INCREMENTAL",
    hasWork: true,
  };
}

function createMissingInvoiceItem(row, now = new Date()) {
  const profitCenter = getProfitCenter(row);
  const timestamp = now.toISOString();

  return {
    id: `missing-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    key: makeInvoiceKey(row),
    companyCode: getCompanyCode(row),
    accountingDoc: getAccountingDoc(row),
    invoiceNo: getInvoiceNumber(row),
    documentReferenceID: normalize(row.DocumentReferenceID),
    assignmentReference: normalize(row.AssignmentReference),
    referenceDocument: normalize(row.ReferenceDocument),
    profitCenter,
    customerCode: normalize(
      row.Customer || row.CustomerNumber || row.CustomerCode
    ),
    client: getClientFromProfitCenter(profitCenter),
    accountingDocumentType: getAccountingDocumentType(row),
    sapCreationDate: row.AccountingDocumentCreationDate || "",
    sapPostingDate: row.PostingDate || row["Posting Date"] || "",
    queuedAt: timestamp,
    processAfter: timestamp,
    createdFrom: "MISSING_INVOICE_AUTOMATION",
  };
}

function getMissingInvoiceRunState(runType) {
  return missingInvoiceJobState[
    runType === "MIDNIGHT"
      ? "midnightRun"
      : runType === "NOON"
        ? "noonRun"
        : "recoveryRun"
  ];
}

function setMissingInvoiceResult(key, result) {
  missingInvoiceJobState.invoiceResults[key] = { ...result, updatedAt: new Date().toISOString() };
  const critical = ["SUBMISSION_PENDING", "UNCERTAIN"].includes(result.status);
  missingSaveCounter += 1;
  if (critical || missingSaveCounter % 25 === 0) saveMissingInvoiceJobState();
}

async function syncMissingInvoiceResultToCbo(
  status,
  item,
  history = {}
) {
  if (String(process.env.CBO_WRITES_ENABLED).toLowerCase() !== "true") return true;
  const updated = await syncInvoiceFinalStatusToCbo(status, item, history);
  if (!updated) {
    missingCboPendingCount += 1;
    log(`[MISSING] CBO ${status} update failed for ${item.key}; will retry on next run.`);
  }
  return updated;
}

async function persistMissingInvoiceFailure(item, error) {
  const failedAt = new Date().toISOString();
  const errorMessage = error.message || String(error);

  const failed = createFailedInvoiceHistory(
    item,
    errorMessage,
    failedAt
  );

  // Do not automatically retry uncertain INEBURA submissions.
  failed.retryBlocked = Boolean(error.submissionUncertain);

  // Save definite failures in the existing 11 PM retry history.
  if (!error.submissionUncertain) {
    state.failed[item.key] = failed;
    saveState();
  }

  // Keep the independent missing-invoice job history.
  setMissingInvoiceResult(item.key, {
    status: error.submissionUncertain ? "UNCERTAIN" : "FAILED",
    item,
    history: failed,
    error: errorMessage,
    failedAt,
  });

  return failed;
}

async function submitMissingInvoice(row, allSapRows) {
  const item = createMissingInvoiceItem(row);
  const key = item.key;
  let latestRow;
  let payload;
  let pdfBuffer = null;
  let billingDocument = "";

  if (item.companyCode !== "1000") {
    throw new Error(
      `Only Company Code 1000 is allowed. Found: ${item.companyCode || "MISSING"}.`
    );
  }
  if (!isAllowedProfitCenter(item.profitCenter)) {
    throw new Error(
      `Profit Center "${item.profitCenter || "MISSING"}" is not enabled for invoice processing.`
    );
  }

  latestRow = row;
  const documentType = getAccountingDocumentType(latestRow);
  if (!INVOICE_DOCUMENT_TYPES.has(documentType)) {
    throw new Error(
      `SAP document type "${documentType || "missing"}" is not supported.`
    );
  }
  if (documentType === "RV" && !normalize(latestRow.BillingDocumentType)) {
    throw new Error("RV invoice has no SAP BillingDocumentType.");
  }
  if (["RV", "DG"].includes(documentType)) {
    validateFourReferenceMatch(latestRow, item);
  } else if (
    makeInvoiceKey(latestRow) !== key ||
    getAccountingDoc(latestRow) !== item.accountingDoc ||
    getInvoiceNumber(latestRow) !== item.invoiceNo
  ) {
    throw new Error(
      "SAP Accounting Document or Invoice Number does not match the selected invoice."
    );
  }

  payload = buildIneburaPayload(latestRow);
  const missingFields = validatePayload(payload);
  if (missingFields.length) {
    throw new Error(
      `Required INEBURA fields missing: ${missingFields.join(", ")}`
    );
  }

  const payloadRow = Array.isArray(payload) ? payload[0] : payload;
  if (!(payloadRow?.clientCode || payloadRow?.Client)) {
    throw new Error(
      `No INEBURA Client mapping for Profit Center "${getProfitCenter(latestRow)}".`
    );
  }
  if (
    documentType !== "DZ" &&
    (
      normalize(payloadRow["Document Number"]) !== getAccountingDoc(latestRow) ||
      normalize(payloadRow["Invoice No"]) !== getInvoiceNumber(latestRow)
    )
  ) {
    throw new Error(
      "INEBURA payload Accounting Document or Invoice Number does not match SAP."
    );
  }

  const billingDocumentCandidates = getBillingDocumentCandidates(latestRow);
  if (["RV", "DG"].includes(documentType)) {
    if (!billingDocumentCandidates.length) {
      throw new Error(
        `Billing document reference is missing; cannot retrieve signed PDF for ${documentType}.`
      );
    }

    const pdfResult = await fetchBillingPdfFromCandidates(
      billingDocumentCandidates,
      getAccountingDoc(latestRow),
      documentType,
      getInvoiceNumber(latestRow)
    );
    pdfBuffer = pdfResult.pdfBuffer;
    billingDocument = pdfResult.billingDocument;

    if (!Buffer.isBuffer(pdfBuffer) || !pdfBuffer.length) {
      throw new Error(
        `Signed SAP PDF is not available for ${documentType} invoice ${item.invoiceNo}.`
      );
    }
    if (pdfBuffer.subarray(0, 4).toString("ascii") !== "%PDF") {
      throw new Error(
        `Invalid signed SAP PDF received for ${documentType} invoice ${item.invoiceNo}.`
      );
    }
    await verifyPdfIdentity(
      pdfBuffer,
      getInvoiceNumber(latestRow),
      billingDocument
    );
  }

  const postStartedAt = new Date().toISOString();
  setMissingInvoiceResult(key, {
    status: "SUBMISSION_PENDING",
    item,
    postStartedAt,
  });

  let ineburaResponse;
  try {
    ineburaResponse = await sendIneburaInvoiceWithPdf({
      payload,
      pdfBuffer,
      invoiceNo: getInvoiceNumber(latestRow),
    });
  } catch (error) {
    if (error.submissionUncertain) {
      try {
        setMissingInvoiceResult(key, {
          status: "UNCERTAIN",
          item,
          postStartedAt,
          error: error.message,
          uncertainAt: new Date().toISOString(),
        });
      } catch (journalError) {
        log(
          `[MISSING] Could not persist uncertain POST result for ${key}; durable SUBMISSION_PENDING state remains:`,
          journalError.message
        );
      }
      return { status: "UNCERTAIN", item, error: error.message };
    }

    if (isIneburaDuplicateRejection(error.message)) {
      const duplicateAt = new Date().toISOString();
      const duplicate = {
        ...item,
        status: "DUPLICATE",
        error: error.message,
        duplicateAt,
      };
      state.duplicates[key] = duplicate;
      delete state.failed[key];
      saveState();
      try {
        setMissingInvoiceResult(key, {
          status: "DUPLICATE",
          item,
          history: duplicate,
          duplicateAt,
        });
      } catch (journalError) {
        log(
          `[MISSING] Could not persist duplicate result for ${key}; local duplicate history is saved:`,
          journalError.message
        );
      }
      return { status: "DUPLICATE", item, history: duplicate };
    }

    const failed = await persistMissingInvoiceFailure(item, error);
    return { status: "FAILED", item, error: failed.error };
  }

  const sentAt = new Date().toISOString();
  const sent = {
    key,
    invoiceNo: getInvoiceNumber(latestRow),
    accountingDoc: getAccountingDoc(latestRow),
    sapCreationDate: latestRow.AccountingDocumentCreationDate || "",
    sapCreatedDate: latestRow.AccountingDocumentCreationDate || "",
    sapPostingDate: latestRow.PostingDate || latestRow["Posting Date"] || "",
    customerCode: payloadRow["Customer Code"] || item.customerCode || "",
    client: payloadRow.Client || payloadRow.clientCode || item.client || "",
    profitCenter: getProfitCenter(latestRow),
    accountingDocumentType: documentType,
    signedPdfSent: Boolean(pdfBuffer),
    pdfSource: pdfBuffer ? "SAP_GOS_ATTACHMENT" : "",
    billingDocument,
    sentAt,
    failedAt: "",
    retryCount: 0,
    lastRetryDate: "",
    lastRetryStatus: "",
    lastRetryError: "",
    ineburaResponse,
  };
  state.sent[key] = sent;
  delete state.failed[key];
  delete state.duplicates[key];
  try {
    saveState();
    setMissingInvoiceResult(key, {
      status: "SENT",
      item,
      history: sent,
      sentAt,
    });
    return { status: "SENT", item, history: sent };
  } catch (error) {
    log(
      `[MISSING] INEBURA accepted ${key}, but local success tracking failed:`,
      error.message
    );
    try {
      setMissingInvoiceResult(key, {
        status: "UNCERTAIN",
        item,
        postStartedAt,
        error:
          "INEBURA returned success, but local SENT tracking could not be fully persisted. Automatic resend is blocked.",
        uncertainAt: new Date().toISOString(),
      });
    } catch (journalError) {
      log(
        `[MISSING] Could not persist post-success uncertainty for ${key}; durable SUBMISSION_PENDING state remains:`,
        journalError.message
      );
    }
    return {
      status: "UNCERTAIN",
      item,
      error: "INEBURA accepted the request but local success tracking failed.",
    };
  }
}



async function checkMissingInvoicesAgainstCbo(runType) {
  if (missingInvoiceJobRunning) {
    throw new Error("[MISSING] Another missing-invoice run is already active.");
  }

  if (String(process.env.CBO_WRITES_ENABLED).toLowerCase() !== "true") {
  throw new Error(
    "[MISSING] CBO_WRITES_ENABLED must be true. " +
    "Missing-invoice processing stopped before any INEBURA submission."
  );
}

  missingInvoiceJobRunning = true;
  missingCboPendingCount = 0;

const maxPerRun = Number(
  process.env.MISSING_MAX_PER_RUN || 0
);

// const maxRuntimeMs = Number(
//   process.env.MISSING_JOB_MAX_RUNTIME_MS || 7200000
// );

// const deadlineAt = Date.now() + maxRuntimeMs;

const maxRuntimeMs = Number(
  process.env.MISSING_JOB_MAX_RUNTIME_MS || 7200000
);

// Fixed execution deadline based on India Standard Time
const indiaDate = getIndiaDateKey(new Date());

let deadlineAt;
// this is 12 AM IST, which is 6:30 PM UTC of the previous day
if (runType === "MIDNIGHT") {
  // Stop starting new submissions at 02:00 AM IST
  deadlineAt =
    Date.parse(`${indiaDate}T00:00:00.000Z`) +
    (20 * 60 + 30) * 60 * 1000;


// this is a test to stop new submissions at 11:30 AM IST
// if (runType === "MIDNIGHT") {
//   // TEST: Stop new submissions at 11:30 AM IST
//   deadlineAt =
//     Date.parse(`${indiaDate}T00:00:00.000Z`) +
//     (6 * 60) * 60 * 1000;

} else if (runType === "NOON") {
  // Stop starting new submissions at 02:00 PM IST
  deadlineAt =
    Date.parse(`${indiaDate}T00:00:00.000Z`) +
    (8 * 60 + 30) * 60 * 1000;

} else {
  // Weekly recovery
  deadlineAt = Date.now() + maxRuntimeMs;
}


let enqueuedThisRun = 0;
let processedInvoiceCount = 0;
let deadlineReached = false;

  const runState = getMissingInvoiceRunState(runType);
  const startedAt = new Date().toISOString();
  Object.assign(runState, {
    status: "RUNNING",
    startedAt,
    completedAt: null,
    error: null,
    summary: null,
  });
  saveMissingInvoiceJobState();

  const counts = {
    sapInvoiceCount: 0,
    cboRecordCount: 0,
    matchedCount: 0,
    missingCount: 0,
    queuedCount: 0,
    sentCount: 0,
    failedCount: 0,
    duplicateCount: 0,
    uncertainCount: 0,
    localFinalCount: 0,
    deferredCount: 0,
    cboPendingCount: 0,
  };

  try {
    const { fromDate, toDate, mode, hasWork } =
      getMissingInvoiceDateRange(runType);
    const summary = {
      runType,
      mode,
      fromDate,
      toDate,
      ...counts,
    };
    runState.summary = summary;
    const publishRunProgress = () => {
      summary.deadlineReached = deadlineReached;
      Object.assign(summary, counts);
      runState.summary = summary;
    };

    if (!hasWork) {
      runState.status = "COMPLETED";
      runState.completedAt = new Date().toISOString();
      saveMissingInvoiceJobState();
      return summary;
    }

    log("[MISSING] Starting SAP/CBO processing", {
      runType,
      mode,
      fromDate,
      toDate,
    });

    const [rvDrRows, dzRows, dgRows] = await Promise.all([
      fetchHistoricalAgingRows(toDate),
      fetchHistoricalDZAgingRows(fromDate, toDate),
      fetchHistoricalDGAgingRows(fromDate, toDate),
    ]);
    const allSapRows = [...rvDrRows, ...dzRows, ...dgRows];
    const sapInvoices = new Map();

    for (const row of allSapRows) {
      const type = getAccountingDocumentType(row);
      if (!INVOICE_DOCUMENT_TYPES.has(type)) continue;
      if (getCompanyCode(row) !== "1000") continue;

      const invoiceDate = getManualDateKey(getInvoiceEligibilityDate(row));
      if (!invoiceDate || invoiceDate < fromDate || invoiceDate > toDate) {
        continue;
      }

      const key = makeInvoiceKey(row);
      if (!getInvoiceNumber(row) || !getAccountingDoc(row) || key === "||") {
        throw new Error(
          `SAP invoice identity is incomplete for document ${getAccountingDoc(row) || "(missing)"}.`
        );
      }
      if (!sapInvoices.has(key)) sapInvoices.set(key, row);
    }
    counts.sapInvoiceCount = sapInvoices.size;
    publishRunProgress();

    const cboByKey = new Map();
    const cboByBusinessKey = new Map();
    const cboByTypedAccountingDocument = new Map();
    const cboByAccountingDocument = new Map();
    for await (const record of cboStorage.readRecords({
      query: {
        $select: "InvoiceKey,ProcessingStatus,SentAt,FailedAt,DuplicateAt,CompanyCode,AccountingDocument,DocumentType,InvoiceNumber",
      },
    })) {
      counts.cboRecordCount++;
      const key = String(record.InvoiceKey || "").trim();
      const cboRecord = {
        status: normalizeHistoryStatus(record.ProcessingStatus),
        sentAt: record.SentAt,
        failedAt: record.FailedAt,
        duplicateAt: record.DuplicateAt,
      };
      if (key) {
        cboByKey.set(key, cboRecord);
      }

      const companyCode = normalize(record.CompanyCode);
      const accountingDocument = normalize(record.AccountingDocument);
      const invoiceNumber = normalize(record.InvoiceNumber);
      const documentType = normalize(record.DocumentType).toUpperCase();
      const businessKey = [
        companyCode,
        accountingDocument,
        invoiceNumber,
      ].join("|");
      if (businessKey !== "||") {
        cboByBusinessKey.set(businessKey, cboRecord);
      }

      if (companyCode && accountingDocument) {
        const documentKey = `${companyCode}|${accountingDocument}`;
        if (!cboByAccountingDocument.has(documentKey)) {
          cboByAccountingDocument.set(documentKey, cboRecord);
        } else if (cboByAccountingDocument.get(documentKey) !== cboRecord) {
          cboByAccountingDocument.set(documentKey, null);
        }
        if (documentType) {
          cboByTypedAccountingDocument.set(
            `${documentKey}|${documentType}`,
            cboRecord
          );
        }
      }
    }
    publishRunProgress();
    if (counts.cboRecordCount === 0 && sapInvoices.size > 0 &&
        String(process.env.MISSING_ALLOW_EMPTY_CBO).toLowerCase() !== "true") {
      throw new Error("CBO returned 0 records. Run aborted to avoid pushing every SAP invoice. " +
        "Check CBO write/read. Set MISSING_ALLOW_EMPTY_CBO=true only for a first test.");
    }

    for (const [key, row] of sapInvoices) {

  // Stop starting new invoice operations after 2 hours
  if (Date.now() >= deadlineAt) {

    deadlineReached = true;

    const remaining =
      sapInvoices.size - processedInvoiceCount;

    counts.deferredCount += remaining;
    publishRunProgress();

    log(
      `[MISSING] ${runType} maximum runtime reached. ` +
      `${remaining} invoices deferred.`
    );

    break;
  }

  processedInvoiceCount++;

  await new Promise((resolve) => setImmediate(resolve));

  const documentType = getAccountingDocumentType(row);
  const businessKey = [
    getCompanyCode(row),
    getAccountingDoc(row),
    getInvoiceNumber(row),
  ].join("|");
  const accountingDocumentKey =
    `${getCompanyCode(row)}|${getAccountingDoc(row)}`;
  const cboRecord =
    cboByKey.get(key) ||
    cboByBusinessKey.get(businessKey) ||
    cboByTypedAccountingDocument.get(
      `${accountingDocumentKey}|${documentType}`
    ) ||
    cboByAccountingDocument.get(accountingDocumentKey);

  if (cboRecord) {
        counts.matchedCount++;
        const latestCboStatus = [
          { status: "SENT", timestamp: cboRecord.sentAt },
          { status: "FAILED", timestamp: cboRecord.failedAt },
          { status: "DUPLICATE", timestamp: cboRecord.duplicateAt },
        ]
          .map((candidate) => ({
            ...candidate,
            time: Date.parse(candidate.timestamp),
          }))
          .filter((candidate) => Number.isFinite(candidate.time))
          .sort((a, b) => b.time - a.time)[0]?.status || cboRecord.status;
        if (latestCboStatus === "SENT") counts.sentCount++;
        if (latestCboStatus === "FAILED") counts.failedCount++;
        if (latestCboStatus === "DUPLICATE") counts.duplicateCount++;
        publishRunProgress();
        continue;
      }

      counts.missingCount++;
      publishRunProgress();
      const previousResult = missingInvoiceJobState.invoiceResults[key];
      const item =
        previousResult?.item || createMissingInvoiceItem(row);
      const localFinal = state.sent[key]
        ? { status: "SENT", history: state.sent[key] }
        : state.duplicates[key]
          ? { status: "DUPLICATE", history: state.duplicates[key] }
          : state.failed[key]
            ? { status: "FAILED", history: state.failed[key] }
            : null;

      if (
        previousResult?.status === "SUBMISSION_PENDING" ||
        previousResult?.status === "UNCERTAIN"
      ) {
        if (previousResult.status === "SUBMISSION_PENDING" && localFinal) {
          setMissingInvoiceResult(key, {
            status: localFinal.status,
            item,
            history: localFinal.history,
            recoveredAt: new Date().toISOString(),
          });
          await syncMissingInvoiceResultToCbo(
            localFinal.status,
            item,
            localFinal.history
          );
          counts.localFinalCount++;
          publishRunProgress();
          continue;
        }
        if (previousResult.status === "SUBMISSION_PENDING") {
          setMissingInvoiceResult(key, {
            ...previousResult,
            status: "UNCERTAIN",
            uncertainAt: new Date().toISOString(),
            error:
              "The server restarted while the INEBURA POST outcome was unknown. Automatic resend is blocked.",
          });
        }
        counts.uncertainCount++;
        publishRunProgress();
        continue;
      }

      if (
        ["SENT", "FAILED", "DUPLICATE"].includes(previousResult?.status)
      ) {
        await syncMissingInvoiceResultToCbo(
          previousResult.status,
          item,
          previousResult.history || {}
        );
        counts.localFinalCount++;
        publishRunProgress();
        continue;
      }

      if (localFinal) {
        await syncMissingInvoiceResultToCbo(
          localFinal.status,
          item,
          localFinal.history
        );
        counts.localFinalCount++;
        publishRunProgress();
        continue;
      }

      const activeQueueItem = findActiveQueueItem(key);
      const activeManualItem = manualReconciliation.queue.some(
        (manualItem) =>
          manualItem.key === key &&
          ["QUEUED", "PROCESSING"].includes(manualItem.status)
      );
      if (
        activeQueueItem ||
        activeManualItem ||
        activeInvoiceLocks.has(key)
      ) {
        counts.deferredCount++;
        publishRunProgress();
        continue;
      }

      // Missing invoices use a separate queue and worker, but the same
      // preparation and submission functions as regular invoices.
      if (maxPerRun > 0 && enqueuedThisRun >= maxPerRun) {
        counts.deferredCount++;
        publishRunProgress();
        continue;
      }

      const queuedAt = new Date();
      const queueItem = {
        ...createMissingInvoiceItem(row),
        id: `missing-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        key,
        queuedAt: queuedAt.toISOString(),
        processAfter: new Date(
  queuedAt.getTime() +
  (
    MISSING_PREPARATION_DELAY_MINUTES +
    MISSING_ADDITIONAL_WAIT_MINUTES
  ) * 60 * 1000
).toISOString(),
        status: "QUEUED",
        attempts: 0,
        preparationStatus: "WAITING",
        preparationError: null,
        preparationAttempts: 0,
        preparationNextAttemptAt: null,
        preparedAt: null,
        preparedPayload: null,
        preparedPostingDate: null,
        preparedInvoiceNo: null,
        preparedAccountingDoc: null,
        preparedKey: null,
        preparedPdfPath: null,
        createdFrom: "MISSING_INVOICE_AUTOMATION",
        source: "MISSING_INVOICE_AUTO",
        isMissingInvoice: true,
        missingInvoiceFlag: "●",
      };

      state.missingQueue.push(queueItem);
      saveState();

      setMissingInvoiceResult(key, {
        status: "QUEUED",
        item: queueItem,
        queuedAt: queuedAt.toISOString(),
      });

      enqueuedThisRun++;
      counts.queuedCount++;
      publishRunProgress();

      log(`[MISSING] Invoice ${key} added to the missing-invoice queue.`);
    }

    counts.cboPendingCount = missingCboPendingCount;

publishRunProgress();
    runState.summary = summary;
const cleanRun =
  counts.deferredCount === 0 &&
  counts.uncertainCount === 0 &&
  counts.cboPendingCount === 0;
    const yesterday = addMissingInvoiceDays(getIndiaDateKey(new Date()), -1);
    const cursorDate = toDate < yesterday ? toDate : yesterday;
    const lastDone = missingInvoiceJobState.lastSuccessfulFullDate;
    if (
      cleanRun &&
      ["INITIAL_30_DAY", "INCREMENTAL", "RECOVERY_UNPROCESSED"].includes(mode)
    ) {
      if (!lastDone || cursorDate > lastDone) missingInvoiceJobState.lastSuccessfulFullDate = cursorDate;
      if (mode === "INITIAL_30_DAY") missingInvoiceJobState.initialScanCompleted = true;
    }
    if (runType === "RECOVERY") missingInvoiceJobState.lastRecoveryAt = new Date().toISOString();
    runState.status =
      counts.deferredCount > 0 ||
      counts.uncertainCount > 0 || counts.cboPendingCount > 0
        ? "COMPLETED_WITH_WARNINGS" : "COMPLETED";
    runState.completedAt = new Date().toISOString();
    runState.error = null;
    saveMissingInvoiceJobState();
    log("[MISSING] Processing completed", summary);
    return summary;
  } catch (error) {
    runState.status = "FAILED";
    runState.completedAt = new Date().toISOString();
    runState.error = error.message || String(error);
    runState.summary = { ...runState.summary, ...counts };
    saveMissingInvoiceJobState();
    log(`[MISSING] ${runType} run failed:`, runState.error);
    throw error;
  } finally {
    missingInvoiceJobRunning = false;
  }
}

function getNextIndiaScheduledTime(hour, minute, now = new Date()) {
  const today = getIndiaDateKey(now);
  const midnightUtc = Date.parse(`${today}T00:00:00.000Z`);
  let nextRun =
    midnightUtc + (hour * 60 + minute - 330) * 60 * 1000;
  if (nextRun <= now.getTime()) nextRun += 24 * 60 * 60 * 1000;
  return nextRun;
}

function getNextWeeklyRecoveryTime(now = new Date()) {
  const today = getIndiaDateKey(now);
  const todayMidnightUtc = Date.parse(`${today}T00:00:00.000Z`);

  const dayOfWeek = new Date(todayMidnightUtc).getUTCDay();
  const daysUntilSunday = (7 - dayOfWeek) % 7;

  let nextRun =
    todayMidnightUtc +
    daysUntilSunday * 24 * 60 * 60 * 1000 -
    (330 - (2 * 60 + 5)) * 60 * 1000;

  if (nextRun <= now.getTime()) {
    nextRun += 7 * 24 * 60 * 60 * 1000;
  }

  return nextRun;
}

function scheduleMissingInvoiceRun(runType, nextTime, reschedule) {
  const nextRun = nextTime();
  log(
    `[MISSING] Next ${runType} run:`,
    new Date(nextRun).toISOString()
  );
  const startRun = () => {
    if (runType === "RECOVERY" && missingInvoiceJobRunning) {
      log("[MISSING] Weekend recovery waiting for the active run to finish.");
      setTimeout(startRun, 60 * 1000);
      return;
    }

    void checkMissingInvoicesAgainstCbo(runType)
      .catch((error) => {
        log(`[MISSING] Scheduled ${runType} run error:`, error.message);
      })
      .finally(reschedule);
  };
  setTimeout(startRun, Math.max(0, nextRun - Date.now()));
}

function scheduleMissingInvoiceMidnight() {
  scheduleMissingInvoiceRun(
    "MIDNIGHT",
    () => getNextIndiaScheduledTime(0, 0),
    scheduleMissingInvoiceMidnight
  );
}

function scheduleMissingInvoiceNoon() {
  scheduleMissingInvoiceRun(
    "NOON",
    () => getNextIndiaScheduledTime(12, 0),
    scheduleMissingInvoiceNoon
  );
}

function scheduleMissingInvoiceWeeklyRecovery() {
  scheduleMissingInvoiceRun(
    "RECOVERY",
    getNextWeeklyRecoveryTime,
    scheduleMissingInvoiceWeeklyRecovery
  );
}

/* ===== END MISSING INVOICE AUTOMATION ===== */



//

function getNextRetrySchedulerTime(now = new Date()) {
  const indiaDate = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const values = Object.fromEntries(
    indiaDate
      .filter((part) => part.type !== "literal")
      .map((part) => [part.type, Number(part.value)])
  );
  let nextRun = Date.UTC(
    values.year,
    values.month - 1,
    values.day,
    17,
    30
  );
  if (nextRun <= now.getTime()) {
    nextRun += 24 * 60 * 60 * 1000;
  }
  return nextRun;
}

function scheduleDailyFailedInvoiceRetry() {
  const delay = Math.max(0, getNextRetrySchedulerTime() - Date.now());
  log(
    `Automatic failed-invoice retry scheduled for ${new Date(
      getNextRetrySchedulerTime()
    ).toISOString()} (23:00 Asia/Kolkata).`
  );
  setTimeout(() => {
    const run = startFailedInvoiceRetry("SCHEDULED");
    if (!run) {
      log("Scheduled failed-invoice retry skipped; another retry run is active.");
    }
    scheduleDailyFailedInvoiceRetry();
  }, delay);
}

const manualReconciliationChecks = new Map();

app.post("/api/manual-reconciliation/check", async (req, res) => {
  const { fromDate, toDate } = req.body || {};
  const allowedTypes = new Set(["RV", "DZ", "DR", "DG"]);
  const documentTypes = Array.isArray(req.body?.documentTypes)
    ? [...new Set(req.body.documentTypes.map((type) => normalize(type).toUpperCase()))]
    : [];
  const fromKey = getManualDateKey(fromDate);
  const toKey = getManualDateKey(toDate);

  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(String(fromDate || "")) ||
    !/^\d{4}-\d{2}-\d{2}$/.test(String(toDate || "")) ||
    fromKey !== fromDate ||
    toKey !== toDate ||
    fromKey > toKey
  ) {
    return res.status(400).json({
      ok: false,
      error: "Select a valid From Date and To Date in chronological order.",
    });
  }
  if (
    documentTypes.length === 0 ||
    documentTypes.some((type) => !allowedTypes.has(type))
  ) {
    return res.status(400).json({
      ok: false,
      error: "Select at least one supported document type: RV, DZ, DR, or DG.",
    });
  }

  try {
    const sapRows = [];

if (documentTypes.includes("RV") || documentTypes.includes("DR")) {
  const rvDrRows = await fetchHistoricalAgingRows(toKey);

  sapRows.push(
    ...rvDrRows.filter((row) => {
      const type = getAccountingDocumentType(row);

      return (
        (documentTypes.includes("RV") && type === "RV") ||
        (documentTypes.includes("DR") && type === "DR")
      );
    })
  );
}

if (documentTypes.includes("DZ")) {
  const dzRows = await fetchHistoricalDZAgingRows(fromKey, toKey);

  sapRows.push(
    ...dzRows.filter(
      (row) => getAccountingDocumentType(row) === "DZ"
    )
  );
}

if (documentTypes.includes("DG")) {
  const dgRows = await fetchHistoricalDGAgingRows(fromKey, toKey);

  sapRows.push(
    ...dgRows.filter(
      (row) => getAccountingDocumentType(row) === "DG"
    )
  );
}

    reconcileFailedQueueItems();
    const cboStatusByKey = new Map();
    if (String(process.env.CBO_WRITES_ENABLED).toLowerCase() === "true") {
      try {
        for await (const record of cboStorage.readRecords({ query: { $select: "InvoiceKey,ProcessingStatus" } })) {
          const k = String(record.InvoiceKey || "").trim();
          if (k) cboStatusByKey.set(k, String(record.ProcessingStatus || "").toUpperCase());
        }
      } catch (cboError) {
        log("[CHECK] CBO read failed; using local history only:", cboError.message);
      }
    }
    const invoicesByKey = new Map();
    for (const row of sapRows) {
     
        const documentType = getAccountingDocumentType(row);

const selectedDate = getManualDateKey(
  documentType === "DZ" || documentType === "DG"
    ? row.AccountingDocumentCreationDate
    : row.PostingDate || row["Posting Date"]
);

if (
  !selectedDate ||
  selectedDate < fromKey ||
  selectedDate > toKey ||
  !documentTypes.includes(documentType)
) {
  continue;
}

      const invoiceNo = getInvoiceNumber(row);
      const accountingDoc = getAccountingDoc(row);
      if (!invoiceNo || !accountingDoc) {
        continue;
      }
      const key = makeInvoiceKey(row);
      if (!invoicesByKey.has(key)) {
       invoicesByKey.set(key, {
  key,
  row,
  documentType,
  postingDate: selectedDate,
});
      }
    }

    const selectedInvoices = [...invoicesByKey.values()];
    const typeCounts = { RV: 0, DZ: 0, DR: 0, DG: 0 };
    const missingInvoices = [];
    let alreadySentCount = 0;
    let duplicateCount = 0;
    let queuedCount = 0;
    let alreadyFailedCount = 0;

    for (const invoice of selectedInvoices) {
      typeCounts[invoice.documentType] += 1;
      const cboStatus = cboStatusByKey.get(invoice.key);
      const inInebura = Boolean(state.sent[invoice.key]) || cboStatus === "SENT";
      const knownDuplicate = Boolean(state.duplicates[invoice.key]) || cboStatus === "DUPLICATE";
      const alreadyFailed = Boolean(state.failed[invoice.key]);
      const inAutomaticQueue = getAllQueueItems().some(
        (item) =>
          item.key === invoice.key &&
          ["QUEUED", "PROCESSING"].includes(item.status)
      );

      if (inInebura) {
        alreadySentCount += 1;
      } else if (knownDuplicate) {
        duplicateCount += 1;
      } else if (inAutomaticQueue) {
        queuedCount += 1;
      } else if (alreadyFailed) {
        alreadyFailedCount += 1;
      } else {
        missingInvoices.push({
          ...getManualInvoicePreview(invoice.row, invoice.key),
          sapRow: invoice.row,
        });
      }
    }

    const checkId = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    manualReconciliationChecks.set(checkId, {
      fromDate: fromKey,
      toDate: toKey,
      documentTypes,
      invoices: missingInvoices,
    });
    while (manualReconciliationChecks.size > 10) {
      manualReconciliationChecks.delete(
        manualReconciliationChecks.keys().next().value
      );
    }

    return res.json({
      ok: true,
      checkId,
      fromDate: fromKey,
      toDate: toKey,
      totalSapInvoicesFound: selectedInvoices.length,
      alreadySentCount,
      duplicateCount,
      queuedCount,
      alreadyFailedCount,
      missingCount: missingInvoices.length,
      typeCounts,
      missingInvoices: missingInvoices.map(({ sapRow: _sapRow, ...invoice }) => invoice),
    });
  } catch (error) {
    console.error("Manual invoice check error:", error);
    return res.status(500).json({
      ok: false,
      error: error.message || "Unable to check SAP invoices.",
    });
  }
});

app.post("/api/manual-reconciliation/start", (req, res) => {
  const { checkId, keys } = req.body || {};
  const check = manualReconciliationChecks.get(checkId);
  if (!check) {
    return res.status(400).json({
      ok: false,
      error: "The invoice check has expired. Check SAP invoices again before pushing.",
    });
  }
  if (!Array.isArray(keys) || keys.some((key) => typeof key !== "string")) {
    return res.status(400).json({
      ok: false,
      error: "Provide the checked invoice keys to start the manual push.",
    });
  }
  if (manualReconciliation.progress?.status === "RUNNING") {
    return res.status(409).json({
      ok: false,
      error: "A manual reconciliation process is already running.",
      ...getManualProgressResponse(),
    });
  }

  const selectedKeys = new Set(keys);
  const items = check.invoices
    .filter((invoice) => selectedKeys.has(invoice.key))
    .map((invoice) => ({
      ...invoice,
      sapRow: invoice.sapRow,
      postingDate: invoice.postingDate,
    }));
  if (items.length === 0 || items.length !== selectedKeys.size) {
    return res.status(400).json({
      ok: false,
      error: "No eligible missing invoices were selected from this check.",
    });
  }

  const run = startManualReconciliation(items);
  if (!run) {
    return res.status(409).json({
      ok: false,
      error: "A manual reconciliation process is already running.",
    });
  }
  return res.status(202).json({ ok: true, ...run });
});

app.get("/api/manual-reconciliation/progress", (req, res) => {
  return res.json({ ok: true, ...getManualProgressResponse() });
});

app.get("/api/missing-invoice-report", (req, res) => {
  const currentQueue = state.queue.filter((item) => {
    const eligibilityDate = getItemEligibilityDate(item);
    return (
      ["QUEUED", "PROCESSING"].includes(item.status) &&
      isTodayRecord(eligibilityDate) &&
      Boolean(eligibilityDate)
    );
  });
  const currentMissingQueueCount = state.missingQueue.filter(
    (item) =>
      ["QUEUED", "PROCESSING"].includes(item.status) &&
      Boolean(getItemEligibilityDate(item))
  ).length;

  const invoiceResults = Object.entries(
    missingInvoiceJobState.invoiceResults || {}
  ).map(([key, result]) => ({
    key,
    status:
      result.status === "SUBMISSION_PENDING"
        ? "UNCERTAIN"
        : result.status,
    invoiceNo: result.item?.invoiceNo || result.history?.invoiceNo || "",
    accountingDoc:
      result.item?.accountingDoc || result.history?.accountingDoc || "",
    error: result.error || result.history?.error || "",
    updatedAt: result.updatedAt || result.uncertainAt || null,
  }));

  const noonRun = missingInvoiceJobState.noonRun || {};
  const midnightRun = missingInvoiceJobState.midnightRun || {};

  const latestRun = noonRun.summary
    ? noonRun
    : midnightRun.summary
      ? midnightRun
      : null;

  const summary = latestRun?.summary || {};

  return res.json({
    ok: true,

    totalSapInvoices: summary.sapInvoiceCount || 0,
    matchedCount: summary.matchedCount || 0,

    missingCount: summary.missingCount || 0,

    sentCount: summary.sentCount || 0,
    failedCount: summary.failedCount || 0,
    duplicateCount: summary.duplicateCount || 0,
    queuedCount: summary.queuedCount || 0,
    currentQueueCount: currentQueue.length,
    currentMissingQueueCount,
    currentRegularQueueCount: currentQueue.length,

    initialScanCompleted: missingInvoiceJobState.initialScanCompleted,
    lastSuccessfulFullDate:
      missingInvoiceJobState.lastSuccessfulFullDate,
    lastRecoveryAt: missingInvoiceJobState.lastRecoveryAt,

    midnightRun,
    noonRun,
    recoveryRun: missingInvoiceJobState.recoveryRun,

    uncertainInvoices: invoiceResults.filter(
      (result) => result.status === "UNCERTAIN"
    ),

    invoiceResults,
  });
});

app.post("/api/manual-reconciliation/retry", (req, res) => {
  const keys = req.body?.keys;
  if (!Array.isArray(keys) || keys.some((key) => typeof key !== "string")) {
    return res.status(400).json({
      ok: false,
      error: "Provide failed manual invoice keys to retry.",
    });
  }
  if (manualReconciliation.progress?.status === "RUNNING") {
    return res.status(409).json({
      ok: false,
      error: "A manual reconciliation process is already running.",
      ...getManualProgressResponse(),
    });
  }

  reconcileFailedQueueItems();

  const failedQueue = manualReconciliation.queue.filter(
    (item) =>
      item.runId === manualReconciliation.progress?.runId &&
      item.status === "FAILED" &&
      keys.includes(item.key) &&
      state.failed[item.key] &&
      !state.sent[item.key] &&
      !state.duplicates[item.key]
  );
  const uniqueFailed = [
    ...new Map(failedQueue.map((item) => [item.key, item])).values(),
  ];
  if (uniqueFailed.length === 0) {
    return res.status(404).json({
      ok: false,
      error: "No eligible failed manual invoices were found for retry.",
    });
  }

  const run = startFailedInvoiceRetry(
    "MANUAL",
    uniqueFailed.map((item) => item.key)
  );
  if (!run) {
    return res.status(409).json({
      ok: false,
      error: "A failed-invoice retry process is already running.",
      progress: failedRetryProgress,
    });
  }
  return res.status(202).json({ ok: true, ...run });
});

/* =========================================================
   HEALTH CHECK
========================================================= */

app.get(
  "/api/health",
  (req, res) => {
    res.json({
      ok: true,

      service:
        "SAP-INEBURA",

      time:
        new Date().toISOString(),

      queue:
        state.queue.length,

      sent:
        Object.keys(
          state.sent
        ).length,
    });
  }
);

/* =========================================================
   STATUS API
========================================================= */
app.get("/api/history", async (req, res) => {
  try {
    reconcileFailedQueueItems();

    const requestedDate = normalize(req.query.date);
    const today = getTodaySAPKeyDate();

    const [todayYear, todayMonth, todayDay] =
      today.split("-").map(Number);

    const yesterday = new Date(
      Date.UTC(todayYear, todayMonth - 1, todayDay - 1)
    ).toISOString().slice(0, 10);

    const dateKey = requestedDate || yesterday;
    const dateParts = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateKey);

    if (!dateParts) {
      return res.status(400).json({
        ok: false,
        error: "Date must use YYYY-MM-DD format."
      });
    }

    const [, year, month, day] = dateParts;

    const parsed = new Date(
      Date.UTC(Number(year), Number(month) - 1, Number(day))
    );

    if (
      parsed.getUTCFullYear() !== Number(year) ||
      parsed.getUTCMonth() !== Number(month) - 1 ||
      parsed.getUTCDate() !== Number(day)
    ) {
      return res.status(400).json({
        ok: false,
        error: "Date is not a valid calendar date."
      });
    }

    const report = await buildDailyInvoiceReport(dateKey);

return res.json(report);

  } catch (error) {
    console.error("DAILY HISTORY API ERROR:", error);

    return res.status(500).json({
      ok: false,
      error: "Unable to build daily invoice history.",
      details: error.message
    });
  }
});




app.get(
  "/api/invoice-search",
  (req, res) => {
    const searchTerm = normalize(req.query.invoiceNo).toLocaleLowerCase();
    if (!searchTerm) {
      return res.status(400).json({
        ok: false,
        error: "invoiceNo query parameter is required.",
        invoiceNo: "",
        total: 0,
        results: [],
      });
    }

    reconcileFailedQueueItems();

    const matchesByKey = new Map();
    const matchAliases = new Map();
    const sources = [
      ["failed", state.failed],
      ["sent", state.sent],
      ["duplicates", state.duplicates],
      ["queue", state.queue],
    ];

    for (const [source, records] of sources) {
      const entries = Array.isArray(records)
        ? records.map((item, index) => [item.key || item.id || `queue-${index}`, item])
        : Object.entries(records || {});

      for (const [storedKey, item] of entries) {
        const payloadRow = getStoredPayloadRow(item) || {};
        const invoiceNo = normalize(
          item.preparedInvoiceNo ||
            item.invoiceNo ||
            item.invoiceNumber ||
            item.InvoiceNumber ||
            item.InvoiceNo ||
            payloadRow["Invoice No"]
        );
        if (!invoiceNo.toLocaleLowerCase().includes(searchTerm)) {
          continue;
        }

        const accountingDoc = normalize(
          item.preparedAccountingDoc ||
            item.accountingDoc ||
            item.accountingDocument ||
            item.AccountingDocument ||
            payloadRow["Document Number"]
        );
        const client =
          normalize(item.client || payloadRow.Client) ||
          getClientFromProfitCenter(item.profitCenter || payloadRow["Profit Center"]);
        const existingKey = normalize(item.key || storedKey).toLocaleLowerCase();
        const invoiceIdentity =
          accountingDoc && invoiceNo && client
            ? `invoice:${accountingDoc.toLocaleLowerCase()}|${invoiceNo.toLocaleLowerCase()}|${client.toLocaleLowerCase()}`
            : "";
        const identity =
          matchAliases.get(existingKey) ||
          matchAliases.get(invoiceIdentity) ||
          existingKey ||
          invoiceIdentity ||
          `${accountingDoc}|${invoiceNo}|${client}`.toLocaleLowerCase();
        const match = matchesByKey.get(identity) || {
          key: existingKey || identity,
          sources: {},
        };
        if (
          !match.sources[source] ||
          normalize(item.updatedAt || item.sentAt || item.duplicateAt) >=
            normalize(
              match.sources[source].updatedAt ||
                match.sources[source].sentAt ||
                match.sources[source].duplicateAt
            )
        ) {
          match.sources[source] = item;
        }
        match.invoiceNo = invoiceNo;
        match.accountingDoc = accountingDoc;
        match.key = existingKey || identity;
        matchesByKey.set(identity, match);
        if (existingKey) {
          matchAliases.set(existingKey, identity);
        }
        if (invoiceIdentity) {
          matchAliases.set(invoiceIdentity, identity);
        }
      }
    }

    const results = [...matchesByKey.values()].map((match) => {
      const { failed, sent, duplicates, queue } = match.sources;
      const queueStatus = normalize(queue?.status).toUpperCase();
      const status = sent || queueStatus === "SENT"
        ? "SENT"
        : queueStatus === "PROCESSING"
          ? "PROCESSING"
          : queueStatus === "QUEUED"
            ? "QUEUED"
            : duplicates
              ? "DUPLICATE"
              : failed
                ? "FAILED"
                : queueStatus || "UNKNOWN";
      const detailRecords = [
        sent,
        queue,
        duplicates,
        failed,
      ].filter(Boolean);
      const pick = (...fields) => {
        for (const item of detailRecords) {
          for (const field of fields) {
            const value = item[field];
            if (value !== undefined && value !== null && value !== "") {
              return value;
            }
          }
          const payloadRow = getStoredPayloadRow(item);
          if (payloadRow) {
            for (const field of fields) {
              const payloadField = {
                customerCode: "Customer Code",
                client: "Client",
                profitCenter: "Profit Center",
              }[field];
              const value = payloadField ? payloadRow[payloadField] : undefined;
              if (value !== undefined && value !== null && value !== "") {
                return value;
              }
            }
          }
        }
        return "";
      };
      const profitCenter = pick("profitCenter") || "";
      const client =
        pick("client") || getClientFromProfitCenter(profitCenter);
      const createdDate =
        pick("sapCreatedDate", "sapCreationDate", "preparedCreationDate") || "";
      const postingDate =
        pick("sapPostingDate", "preparedPostingDate") || "";
      let message = "";

      if (status === "SENT") {
        message = "This invoice has already been successfully sent to INEBURA.";
      } else if (status === "FAILED") {
        message = pick("error", "preparationError") || "Invoice failed without an error message.";
      } else if (status === "DUPLICATE") {
        message = pick("error") || "Invoice already exists in INEBURA.";
      } else if (status === "QUEUED") {
        message = "Invoice is waiting in the integration queue.";
      } else if (status === "PROCESSING") {
        message = "Invoice is currently processing.";
      } else {
        message = pick("error", "preparationError") || "";
      }

      return {
        key: match.key,
        status,
        invoiceNo: match.invoiceNo,
        sapCreatedDate: createdDate,
        sapPostingDate: postingDate,
        accountingDoc:
          match.accountingDoc ||
          pick("preparedAccountingDoc", "accountingDoc", "accountingDocument"),
        customerCode: pick("customerCode"),
        client,
        profitCenter,
        message,
        error: status === "FAILED" ? message : "",
        retryCount: Number(pick("retryCount")) || 0,
        lastRetryDate: pick("lastRetryDate"),
        lastRetryStatus: pick("lastRetryStatus"),
        lastRetryError: pick("lastRetryError"),
        sentAt: pick("sentAt"),
        duplicateAt: pick("duplicateAt"),
        queuedAt: pick("queuedAt"),
        updatedAt: pick("updatedAt"),
      };
    });

    const priority = {
      SENT: 0,
      PROCESSING: 1,
      QUEUED: 2,
      DUPLICATE: 3,
      FAILED: 4,
    };
    results.sort(
      (a, b) =>
        (priority[a.status] ?? 5) - (priority[b.status] ?? 5) ||
        a.invoiceNo.localeCompare(b.invoiceNo)
    );

    return res.json({
      ok: true,
      invoiceNo: normalize(req.query.invoiceNo),
      total: results.length,
      results,
    });
  }
);




app.get(
  "/api/status",
  (req, res) => {
    reconcileFailedQueueItems();

    let normalizedDuplicateFailures = false;
    for (const [key, item] of Object.entries(state.failed)) {
      normalizedDuplicateFailures =
        moveDuplicateFailureToHistory(key, item) ||
        normalizedDuplicateFailures;
    }
    if (normalizedDuplicateFailures) {
      saveState();
    }

      // The queue contains only invoices with today's SAP posting date.
      // Sent/failed sections show outcomes recorded today.
      // =====================================================

   const visibleQueue = state.queue.filter(
  (item) =>
    ["QUEUED", "PROCESSING"].includes(item.status) &&
    (
      isMissingInvoiceItem(item) ||
      isTodayRecord(getItemEligibilityDate(item))
    ) &&
    Boolean(getItemEligibilityDate(item))
);

    const queueByKey = new Map(
      getAllQueueItems().map((item) => [item.key, item])
    );
    const markInvoiceSource = (item) => ({
      ...item,
      isMissingInvoice:
        isMissingInvoiceItem(item) ||
        isMissingInvoiceItem(queueByKey.get(item.key)),
    });

    const todaySent = Object.values(
      state.sent
    )
      .filter(
        (item) => {
          return isTodayRecord(item.sentAt);
        }
      )
      .map(markInvoiceSource)
      .sort(
        (a, b) =>
          String(b.sentAt).localeCompare(
            String(a.sentAt)
          )
      );

    const todayFailed = Object.values(
      state.failed
    )
      .filter(
        (item) => {
          if (state.sent[item.key]) {
            return false;
          }

          const activeQueueItem = findActiveQueueItem(item.key);

          if (activeQueueItem) {
            return false;
          }

          return isTodayRecord(item.failedAt);
        }
      )
      .map(markInvoiceSource)
      .sort(
        (a, b) =>
          String(b.failedAt).localeCompare(
            String(a.failedAt)
          )
      );

    const todayDuplicates = Object.values(
      state.duplicates
    )
      .filter((item) =>
        !state.sent[item.key] &&
        isTodayRecord(item.duplicateAt)
      )
      .map(markInvoiceSource)
      .sort(
        (a, b) =>
          String(b.duplicateAt).localeCompare(
            String(a.duplicateAt)
          )
      );
   const failedHistory = Object.values(state.failed)
  .filter(
    (item) =>
      !state.sent[item.key] &&
      !state.duplicates[item.key]
  )
  .map(markInvoiceSource)
      .sort(
        (a, b) =>
          String(b.failedAt || "").localeCompare(
            String(a.failedAt || "")
          )
      );
    const sentHistory = Object.values(state.sent)
      .map((item) => {
        const queueItem = queueByKey.get(item.key);
        const payloadRow =
          getStoredPayloadRow(item) ||
          getStoredPayloadRow(queueItem || {}) ||
          {};

        return {
          key: item.key,
          invoiceNo:
            item.invoiceNo ||
            item.preparedInvoiceNo ||
            queueItem?.preparedInvoiceNo ||
            "",
          accountingDoc:
            item.accountingDoc ||
            item.preparedAccountingDoc ||
            queueItem?.preparedAccountingDoc ||
            "",
          sapCreatedDate:
            item.sapCreatedDate ||
            item.sapCreationDate ||
            item.preparedCreationDate ||
            queueItem?.preparedCreationDate ||
            queueItem?.sapCreationDate ||
            "",
          sapPostingDate:
            item.sapPostingDate ||
            item.preparedPostingDate ||
            queueItem?.preparedPostingDate ||
            queueItem?.sapPostingDate ||
            "",
          customerCode:
            item.customerCode ||
            payloadRow["Customer Code"] ||
            queueItem?.customerCode ||
            "",
          client:
            item.client ||
            payloadRow.Client ||
            queueItem?.client ||
            getClientFromProfitCenter(item.profitCenter || queueItem?.profitCenter),
          profitCenter:
            item.profitCenter ||
            payloadRow["Profit Center"] ||
            queueItem?.profitCenter ||
            "",
          sentAt: item.sentAt || "",
          failedAt: item.failedAt || "",
          isMissingInvoice:
            isMissingInvoiceItem(item) ||
            isMissingInvoiceItem(queueItem),
          retryCount: Number(item.retryCount) || 0,
          lastRetryDate: item.lastRetryDate || "",
          lastRetryStatus: item.lastRetryStatus || "",
          lastRetryError: item.lastRetryError || "",
          status: "SENT",
          error: "",
        };
      })
      .sort((a, b) =>
        String(b.sentAt || "").localeCompare(String(a.sentAt || ""))
      );
    const duplicateHistory = Object.values(state.duplicates)
      .filter((item) => !state.sent[item.key])
      .map((item) => ({
        key: item.key,
        invoiceNo: item.preparedInvoiceNo || item.invoiceNo || "",
        accountingDoc: item.preparedAccountingDoc || item.accountingDoc || "",
        sapCreatedDate:
          item.sapCreatedDate ||
          item.sapCreationDate ||
          item.preparedCreationDate ||
          "",
        sapPostingDate:
          item.sapPostingDate || item.preparedPostingDate || "",
        customerCode: item.customerCode || "",
        client:
          item.client || getClientFromProfitCenter(item.profitCenter),
        profitCenter: item.profitCenter || "",
        isMissingInvoice:
          isMissingInvoiceItem(item) ||
          isMissingInvoiceItem(queueByKey.get(item.key)),
        status: "SKIPPED",
        error: item.error || "Invoice was skipped as a duplicate.",
        failedAt: item.failedAt || "",
        duplicateAt: item.duplicateAt || "",
        retryCount: Number(item.retryCount) || 0,
        lastRetryDate: item.lastRetryDate || "",
        lastRetryStatus: "SKIPPED",
        lastRetryError: item.lastRetryError || item.error || "",
      }))
      .sort((a, b) =>
        String(b.duplicateAt || "").localeCompare(
          String(a.duplicateAt || "")
        )
      );

    res.json({
      lastSyncAt:
        state.lastSyncAt,

      lastSyncResult:
        state.lastSyncResult,

      // Active queue items only; SENT and FAILED appear separately.
      queue:
        visibleQueue,

      // TODAY ONLY
      sent:
      
        todaySent,

      // TODAY ONLY
      failed:
        todayFailed,

      failedHistory,
      failedCount: failedHistory.length,
      sentHistory,
      duplicateHistory,
      failedRetryDateRange: getFailedInvoiceDateRange(),
      failedRetryProgress,

      duplicates:
        todayDuplicates,

      config: {
        delayMinutes,
        preparationDelayMinutes,

        allowedProfitCenters:
          parseAllowedProfitCenters(),

        pollEnabled:
          String(
            process.env.AUTO_SYNC_ENABLED ||
            "false"
          ).toLowerCase() === "true",

        pollMinutes:
          Number(
            process.env.AUTO_SYNC_MINUTES ||
            1
          ),

        failedRetryTime: "23:00 Asia/Kolkata",
      },
    });
  }
);

/* =========================================================
   MANUAL SAP SYNC
========================================================= */

app.post(
  "/api/sync",
  async (req, res) => {
    try {
      const result =
        await syncSAP();

      res.json({
        ok: true,

        result,
      });
    } catch (error) {
      console.error(
        "SAP sync error:",
        error
      );

      res.status(500).json({
        ok: false,

        error:
          error.message,
      });
    }
  }
);

app.post(
  "/api/retry-failed",
  (req, res) => {
    const requestedKeys = req.body?.keys;
    if (
      requestedKeys !== undefined &&
      (!Array.isArray(requestedKeys) ||
        requestedKeys.some((key) => typeof key !== "string"))
    ) {
      return res.status(400).json({
        ok: false,
        error: "Retry keys must be an array of invoice-history keys.",
      });
    }

    if (
      requestedKeys &&
      !requestedKeys.some(
        (key) =>
          state.failed[key] &&
          
          !state.sent[key] &&
          !state.duplicates[key]
      )
    ) {
      return res.status(404).json({
        ok: false,
        error: "No eligible failed invoice was found for retry.",
      });
    }

    const run = startFailedInvoiceRetry("MANUAL", requestedKeys || null);
    if (!run) {
      return res.status(409).json({
        ok: false,
        error: "A failed-invoice retry process is already running.",
        progress: failedRetryProgress,
      });
    }

    return res.status(202).json({
      ok: true,
      ...run,
    });
  }
);

/* =========================================================
   PROCESS DUE QUEUE MANUALLY
========================================================= */

app.post(
  "/api/process-now",
  async (req, res) => {
    try {
      await processDueItems();

      res.json({
        ok: true,
      });
    } catch (error) {
      res.status(500).json({
        ok: false,

        error:
          error.message,
      });
    }
  }
);

/* =========================================================
   RETRY FAILED QUEUE ITEM
========================================================= */

app.post(
  "/api/retry/:id",
  async (req, res) => {
    const item =
      state.queue.find(
        (x) =>
          x.id ===
          req.params.id
      );

    if (!item) {
      return res.status(404).json({
        ok: false,
        error:
          "Queue item not found",
      });
    }

    const sentKey = item.preparedKey || item.key;
    if (state.sent[sentKey]) {
      delete state.failed[item.key];
      item.status = "SENT";
      item.error = null;
      item.failedAt = null;
      item.updatedAt = new Date().toISOString();
      saveState();

      return res.json({
        ok: true,
        alreadySent: true,
        item,
      });
    }

    if (state.duplicates[sentKey]) {
      return res.status(409).json({
        ok: false,
        error:
          "INEBURA already has this client and invoice number in Authorized Invoices. It is listed under Already Exists and should not be retried.",
      });
    }

    const previousPdfPath = path.join(
      PDF_DIR,
      `${item.id}.pdf`
    );

    if (!getItemPostingDate(item)) {
      return res.status(409).json({
        ok: false,
        error:
          "This invoice cannot be retried because its SAP posting date is missing.",
      });
    }

    if (!isTodayRecord(getItemEligibilityDate(item))) {
      return res.status(409).json({
        ok: false,
        error:
          "This invoice cannot be retried because its SAP eligibility date is not today",
      });
    }

    if (fs.existsSync(previousPdfPath)) {
      fs.unlinkSync(previousPdfPath);
    }

    item.status =
      "QUEUED";

    item.error = null;
    item.failedAt = null;
    delete state.failed[item.key];

    item.pdfError = null;
    item.preparationStatus = "WAITING";
    item.preparationError = null;
    item.preparationAttempts = 0;
    item.preparationNextAttemptAt = null;
    item.preparedAt = null;
    item.preparedPayload = null;
    item.preparedPostingDate = null;
    item.preparedInvoiceNo = null;
    item.preparedAccountingDoc = null;
    item.preparedKey = null;
    item.preparedPdfPath = null;

    const retryStartedAt = new Date();
    item.queuedAt = retryStartedAt.toISOString();
    item.processAfter = new Date(
      retryStartedAt.getTime() + delayMinutes * 60 * 1000
    ).toISOString();

    saveState();

    await processDueItems();

    res.json({
      ok: true,

      item,
    });
  }
);

/* =========================================================
   DELETE QUEUE ITEM
========================================================= */

app.delete(
  "/api/queue/:id",
  (req, res) => {
    const index =
      state.queue.findIndex(
        (x) =>
          x.id ===
          req.params.id
      );

    if (index < 0) {
      return res.status(404).json({
        ok: false,

        error:
          "Queue item not found",
      });
    }

    const removed =
      state.queue.splice(
        index,
        1
      )[0];

    saveState();

    res.json({
      ok: true,

      removed,
    });
  }
);

/* =========================================================
   OPTIONAL AUTOMATIC SAP DISCOVERY
========================================================= */

/*
  IMPORTANT:

  You said Event Mesh is NOT available.

  Therefore this is optional polling.

  AUTO_SYNC_ENABLED=false
      -> no automatic SAP calls

  AUTO_SYNC_ENABLED=true
      -> SAP AR Aging is checked every
         AUTO_SYNC_MINUTES

  The configured invoice queue delay
  is completely separate.
*/

const autoSyncEnabled =
  String(
    process.env
      .AUTO_SYNC_ENABLED ||
      "false"
  ).toLowerCase() ===
  "true";

const pollMinutes =
  Math.max(
    1,

    Number(
      process.env
        .AUTO_SYNC_MINUTES ||
        10
    )
  );

if (
  autoSyncEnabled
) {
  log(
    `Automatic SAP sync enabled: every ${pollMinutes} minutes`
  );

  const runAutomaticSync = () => {
    syncSAP().catch((error) =>
      log(
        "Automatic SAP sync failed:",
        error.message
      )
    );
  };

  setInterval(
    runAutomaticSync,
    pollMinutes * 60 * 1000
  );

  setImmediate(runAutomaticSync);
} else {
  log(
    "Automatic SAP sync disabled."
  );
}

/* =========================================================
   QUEUE PROCESSOR
========================================================= */

function runQueueProcessor() {
  processDueItems().catch(
    (error) =>
      log(
        "Queue processing failed:",
        error.message
      )
  );
}

setInterval(
  runQueueProcessor,
  processCheckSeconds * 1000
);

setImmediate(runQueueProcessor);

scheduleDailyFailedInvoiceRetry();
if (
  String(process.env.MISSING_INVOICE_JOB_ENABLED)
    .toLowerCase() === "true"
) {
  scheduleMissingInvoiceMidnight();
  scheduleMissingInvoiceNoon();
  scheduleMissingInvoiceWeeklyRecovery();
} else {
  log("Missing invoice automation disabled.");
}

function runPdfRetentionCleanup() {
  try {
    cleanupExpiredInvoiceData();
    cleanupExpiredPreparedPdfs();
  } catch (error) {
    log(
      "Invoice and PDF retention cleanup failed:",
      error.message
    );
  }
}




// ===== MIDNIGHT SCHEDULE FOR LOCAL CLEANUP ONLY (1-day retention) =====
function scheduleLocalMidnightCleanup() {
  const now = new Date();
  const nextMidnight = new Date(now);
  nextMidnight.setHours(24, 0, 0, 0);  // Next 00:00
  const msUntilMidnight = nextMidnight.getTime() - now.getTime();

  setTimeout(() => {
    runPdfRetentionCleanup();
    setInterval(runPdfRetentionCleanup, 24 * 60 * 60 * 1000);
  }, msUntilMidnight);

  runPdfRetentionCleanup(); // Run once on startup
}

scheduleLocalMidnightCleanup();
// ===== END LOCAL MIDNIGHT SCHEDULE =====


// ===== CBO 30-DAY ROTATION (simple daily, not midnight) =====
// Runs once on startup, then every 24h from whenever server started
setInterval(cleanupCboRecords, 24 * 60 * 60 * 1000);
cleanupCboRecords();
// ===== END CBO ROTATION =====

// Optional: Manual trigger endpoint
app.post('/api/cbo/cleanup', async (req, res) => {
  try {
    await cleanupCboRecords();
    res.json({ ok: true, message: 'CBO expired records removed' });
  } catch (e) {
    log('CBO cleanup endpoint error:', e);
    res.status(500).json({ ok: false, error: e.message });
  }
});
// ===== END CBO CLEANUP =====


//

app.use(express.static(path.join(__dirname, "dist")));

app.get("/api/{*splat}", (req, res) => {
  res.status(404).json({ error: "API route not found" });
});

app.get("/{*splat}", (req, res) => {
  res.sendFile(path.join(__dirname, "dist", "index.html"));
});



/* =========================================================
   START SERVER
========================================================= */

app.listen(
  PORT,
  () => {
    log(
      `SAP-INEBURA backend running on http://localhost:${PORT}`
    );

    log(
      `Auto SAP sync: ${
        autoSyncEnabled
          ? `ON every ${pollMinutes} minutes`
          : "OFF"
      }`
    );

    log(
      `Queue delay: ${
        delayMinutes
      } minutes`
    );

    log(
      `Queue processor: every ${processCheckSeconds} seconds`
    );
  }
);


