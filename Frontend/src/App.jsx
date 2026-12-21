



// DG credit note CN




// import { useCallback, useEffect, useRef, useState } from "react";
// import axios from "axios";
// import "./App.css";
// import { API_URL } from "./config";


// const API_BASE_URL =
//   API_URL 

// const api = axios.create({
//   baseURL: API_BASE_URL,
//   timeout: 60000,
// });

// function getYesterdayInIndia() {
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

//   return new Date(
//     Date.UTC(
//       Number(values.year),
//       Number(values.month) - 1,
//       Number(values.day) - 1
//     )
//   ).toISOString().slice(0, 10);
// }

// function formatHistoryExportDate(value) {
//   if (!value) {
//     return "";
//   }

//   const sapDateMatch = String(value).match(/^\/Date\((-?\d+)(?:[+-]\d+)?\)\/$/);
//   let date;

//   if (sapDateMatch) {
//     date = new Date(Number(sapDateMatch[1]));
//   } else {
//     const dateOnlyMatch = String(value).match(/^(\d{4})-(\d{2})-(\d{2})$/);
//     if (dateOnlyMatch) {
//       return `${dateOnlyMatch[3]}-${dateOnlyMatch[2]}-${dateOnlyMatch[1]}`;
//     }

//     date = new Date(value);
//   }

//   if (Number.isNaN(date.getTime())) {
//     return String(value);
//   }

//   const day = String(date.getUTCDate()).padStart(2, "0");
//   const month = String(date.getUTCMonth() + 1).padStart(2, "0");
//   const year = date.getUTCFullYear();

//   return `${day}-${month}-${year}`;
// }

// function getSAPPostingDate(item) {
//   return (
//     item.sapPostingDate ||
//     item.preparedPostingDate ||
//     item.sapCreatedDate ||
//     item.sapCreationDate ||
//     item.preparedCreationDate ||
//     ""
//   );
// }

// function App() {
//   const [status, setStatus] = useState(null);
//   const [loading, setLoading] = useState(true);
//   const [syncing, setSyncing] = useState(false);
//   const [processing, setProcessing] = useState(false);
//   const [message, setMessage] = useState("");
//   const [error, setError] = useState("");
//   const [currentTime, setCurrentTime] = useState(() => new Date());
//   const [historyOpen, setHistoryOpen] = useState(false);

//   const [allFailedOpen, setAllFailedOpen] = useState(false);
//   const [allFailedFilter, setAllFailedFilter] = useState("FAILED");

//   const [historyDate, setHistoryDate] = useState(getYesterdayInIndia);
//   const [historyData, setHistoryData] = useState(null);
//   const [historyLoading, setHistoryLoading] = useState(false);
//   const [historyError, setHistoryError] = useState("");
//   const [historyFilter, setHistoryFilter] = useState("ALL");
//   const [retryStarting, setRetryStarting] = useState(false);
//   const [invoiceSearchOpen, setInvoiceSearchOpen] = useState(false);
//   const [invoiceSearchInput, setInvoiceSearchInput] = useState("");
//   const [invoiceSearchQuery, setInvoiceSearchQuery] = useState("");
//   const [invoiceSearchResults, setInvoiceSearchResults] = useState([]);
//   const [invoiceSearchLoading, setInvoiceSearchLoading] = useState(false);
//   const [invoiceSearchError, setInvoiceSearchError] = useState("");
//   const [invoiceSearchPerformed, setInvoiceSearchPerformed] = useState(false);
//   const [manualReconciliationOpen, setManualReconciliationOpen] = useState(false);
//   const [manualFromDate, setManualFromDate] = useState("");
//   const [manualToDate, setManualToDate] = useState("");
//   const [manualDocumentTypes, setManualDocumentTypes] =
//   useState(["RV", "DZ", "DR", "DG"]);
//   const [manualCheckResult, setManualCheckResult] = useState(null);
//   const [manualCheckLoading, setManualCheckLoading] = useState(false);
//   const [manualPreviewOpen, setManualPreviewOpen] = useState(false);
//   const [manualError, setManualError] = useState("");
//   const [manualProgress, setManualProgress] = useState(null);
//   const [manualStarting, setManualStarting] = useState(false);
//   const [manualRetrying, setManualRetrying] = useState(false);



//   const messageTimerRef = useRef(null);

//   const loadStatus = useCallback(async () => {
//     try {
//       const response = await api.get("/api/status");
//       setStatus(response.data);
//       setError("");
//     } catch (err) {
//       console.error(err);
//       setError(
//         err.response?.data?.error ||
//           "Unable to connect to SAP-INEBURA backend."
//       );
//     } finally {
//       setLoading(false);
//     }
//   }, []);

//   useEffect(() => {
//     loadStatus();

//     const timer = setInterval(() => {
//       loadStatus();
//     }, 5000);

//     return () => clearInterval(timer);
//   }, [loadStatus]);

//   useEffect(() => {
//     const timer = setInterval(() => {
//       setCurrentTime(new Date());
//     }, 1000);

//     return () => clearInterval(timer);
//   }, []);

//   const handleSync = async () => {
//     try {
//       setSyncing(true);
//       setMessage("");
//       setError("");

//       const response = await api.post("/api/sync");

//       const successMessage = `SAP sync completed. ${
//   response.data?.result?.queued ?? 0
// } invoice(s) queued.`;

// setMessage(successMessage);

// clearTimeout(messageTimerRef.current);

// messageTimerRef.current = setTimeout(() => {
//   setMessage("");
// }, 10000);

//       await loadStatus();
//     } catch (err) {
//       console.error(err);
//       setError(
//         err.response?.data?.error ||
//           "SAP synchronization failed."
//       );
//     } finally {
//       setSyncing(false);
//     }
//   };

//   const handleProcessNow = async () => {
//     try {
//       setProcessing(true);
//       setMessage("");
//       setError("");

//       await api.post("/api/process-now");

//       setMessage("Due queue items processed.");

// clearTimeout(messageTimerRef.current);

// messageTimerRef.current = setTimeout(() => {
//   setMessage("");
// }, 10000);

//       await loadStatus();
//     } catch (err) {
//       console.error(err);
//       setError(
//         err.response?.data?.error ||
//           "Queue processing failed."
//       );
//     } finally {
//       setProcessing(false);
//     }
//   };

//   const handleRetry = async (key) => {
//     try {
//       setMessage("");
//       setError("");

//       const response = await api.post("/api/retry-failed", {
//         keys: [key],
//       });
//       setMessage(`Retry started for ${response.data.total} failed invoice(s).`);
//       await loadStatus();
//     } catch (err) {
//       console.error(err);
//       await loadStatus();
//       setError(
//         err.response?.data?.error ||
//           "Retry failed."
//       );
//     }
//   };

//   const handleRetryAllFailed = async () => {
//     try {
//       setRetryStarting(true);
//       setMessage("");
//       setError("");
//       const response = await api.post("/api/retry-failed");
//       setMessage(
//         `Retry started for ${response.data.total} failed invoice(s).`
//       );
//       await loadStatus();
//     } catch (err) {
//       console.error(err);
//       await loadStatus();
//       setError(
//         err.response?.data?.error ||
//           "Unable to start failed invoice retry."
//       );
//     } finally {
//       setRetryStarting(false);
//     }
//   };

//   const handleInvoiceSearch = async () => {
//     const invoiceNo = invoiceSearchInput.trim();
//     if (!invoiceNo) {
//       setInvoiceSearchError("Enter an invoice number to search.");
//       setInvoiceSearchResults([]);
//       setInvoiceSearchPerformed(false);
//       return;
//     }

//     try {
//       setInvoiceSearchLoading(true);
//       setInvoiceSearchError("");
//       setInvoiceSearchPerformed(true);
//       setInvoiceSearchQuery(invoiceNo);
//       const response = await api.get("/api/invoice-search", {
//         params: { invoiceNo },
//       });
//       setInvoiceSearchResults(response.data.results || []);
//     } catch (err) {
//       console.error(err);
//       setInvoiceSearchResults([]);
//       setInvoiceSearchError(
//         err.response?.data?.error || "Unable to search invoice history."
//       );
//     } finally {
//       setInvoiceSearchLoading(false);
//     }
//   };

//   const clearInvoiceSearch = () => {
//     setInvoiceSearchInput("");
//     setInvoiceSearchQuery("");
//     setInvoiceSearchResults([]);
//     setInvoiceSearchError("");
//     setInvoiceSearchPerformed(false);
//     setInvoiceSearchOpen(false);
//   };

//   const openManualReconciliation = () => {
//     setManualError("");
//     setManualCheckResult(null);
//     setManualPreviewOpen(false);
//     setManualFromDate("");
//     setManualToDate("");
//    setManualDocumentTypes(["RV", "DZ", "DR", "DG"]);
//     setManualReconciliationOpen(true);
//     void loadManualProgress();
//   };

//   const loadManualProgress = useCallback(async () => {
//     try {
//       const response = await api.get("/api/manual-reconciliation/progress");
//       setManualProgress(response.data);
//       setManualError("");
//     } catch (err) {
//       console.error(err);
//       setManualError(
//         err.response?.data?.error ||
//           "Unable to load manual reconciliation progress."
//       );
//     }
//   }, []);

//   useEffect(() => {
//     if (manualProgress?.progress?.status !== "RUNNING") {
//       return undefined;
//     }

//     const timer = setInterval(loadManualProgress, 1200);
//     return () => clearInterval(timer);
//   }, [manualProgress?.progress?.status, loadManualProgress]);

//   const handleManualCheck = async (event) => {
//     event.preventDefault();
//     try {
//       setManualCheckLoading(true);
//       setManualError("");
//       setManualCheckResult(null);
//       setManualPreviewOpen(false);
//       const response = await api.post("/api/manual-reconciliation/check", {
//         fromDate: manualFromDate,
//         toDate: manualToDate,
//         documentTypes: manualDocumentTypes,
//       });
//       setManualCheckResult(response.data);
//     } catch (err) {
//       console.error(err);
//       setManualError(
//         err.response?.data?.error || "Unable to check SAP invoices."
//       );
//     } finally {
//       setManualCheckLoading(false);
//     }
//   };

//   const handleManualStart = async () => {
//     if (!manualCheckResult?.missingInvoices?.length) {
//       return;
//     }
//     try {
//       setManualStarting(true);
//       setManualError("");
//       const response = await api.post("/api/manual-reconciliation/start", {
//         checkId: manualCheckResult.checkId,
//         keys: manualCheckResult.missingInvoices.map((invoice) => invoice.key),
//       });
//       setManualProgress({
//         progress: {
//           runId: response.data.runId,
//           status: "RUNNING",
//           total: response.data.total,
//           processed: 0,
//           processing: 0,
//           succeeded: 0,
//           skipped: 0,
//           failed: 0,
//           currentInvoice: "",
//         },
//         failedInvoices: [],
//       });
//       await loadManualProgress();
//     } catch (err) {
//       console.error(err);
//       setManualError(
//         err.response?.data?.error || "Unable to start manual invoice push."
//       );
//     } finally {
//       setManualStarting(false);
//     }
//   };

//   const handleManualRetry = async () => {
//     const failedKeys = manualProgress?.failedInvoices?.map((invoice) => invoice.key) || [];
//     if (failedKeys.length === 0) {
//       return;
//     }
//     try {
//       setManualRetrying(true);
//       setManualError("");
//       const response = await api.post("/api/manual-reconciliation/retry", {
//         keys: failedKeys,
//       });
//       setManualProgress((current) =>
//         current ? { ...current, failedInvoices: [] } : current
//       );
//       setMessage(
//         `Shared failed-invoice retry started for ${response.data.total} invoice(s).`
//       );
//       await loadStatus();
//     } catch (err) {
//       console.error(err);
//       setManualError(
//         err.response?.data?.error || "Unable to retry failed manual invoices."
//       );
//     } finally {
//       setManualRetrying(false);
//     }
//   };

//   const toggleManualDocumentType = (documentType) => {
//     setManualCheckResult(null);
//     setManualPreviewOpen(false);
//     setManualDocumentTypes((current) =>
//       current.includes(documentType)
//         ? current.filter((type) => type !== documentType)
//         : [...current, documentType]
//     );
//   };

//   const loadHistory = async (date = historyDate) => {
//     try {
//       setHistoryLoading(true);
//       setHistoryError("");
//       const response = await api.get("/api/history", {
//         params: { date },
//       });
//       setHistoryData(response.data);
//     } catch (err) {
//       console.error(err);
//       setHistoryError(
//         err.response?.data?.error ||
//           "Unable to load invoice history."
//       );
//       setHistoryData(null);
//     } finally {
//       setHistoryLoading(false);
//     }
//   };

//   // const openHistory = () => {
//   //   const yesterday = getYesterdayInIndia();
//   //   setHistoryDate(yesterday);
//   //   setHistoryFilter("ALL");
//   //   setHistoryOpen(true);
//   //   loadHistory(yesterday);
//   // };

//   const openHistory = () => {
//   const yesterday = getYesterdayInIndia();

//   setHistoryDate(yesterday);
//   setHistoryFilter("FAILED"); // Automatically show failed invoices
//   setHistoryOpen(true);
//   loadHistory(yesterday);
// };

//   const filteredHistoryInvoices = (historyData?.invoices || []).filter(
//     (invoice) => {
//       const invoiceStatus = String(invoice.status || "").toUpperCase();

//       if (historyFilter === "ALL") {
//         return true;
//       }
//       if (historyFilter === "QUEUED") {
//         return invoiceStatus === "QUEUED";
//       }
//       if (historyFilter === "OTHER") {
//         return ![
//           "SENT",
//           "FAILED",
//           "QUEUED",
//           "PROCESSING",
//           "READY",
//         ].includes(invoiceStatus);
//       }

//       return invoiceStatus === historyFilter;
//     }
//   );

//   const downloadHistoryCsv = () => {
//     if (!historyData || filteredHistoryInvoices.length === 0) {
//       return;
//     }

//     const columns = [
//       ["Invoice", "invoiceNo"],
//       ["Accounting Doc", "accountingDoc"],
//       ["Document Type", "accountingDocumentType"],
//       ["Signed PDF Included", "signedPdfSent"],
//       ["Created Date", "creationDate"],
//       ["Status", "status"],
//       ["Error", "error"],
//     ];
//     const escapeCsv = (value) => {
//       let text = String(value ?? "");
//       if (/^[\s]*[=+\-@]/.test(text)) {
//         text = `'${text}`;
//       }
//       return `"${text.replace(/"/g, '""')}"`;
//     };
//     const csv = [
//       columns.map(([label]) => escapeCsv(label)).join(","),
//       ...filteredHistoryInvoices.map((invoice) =>
//         columns
//           .map(([, key]) =>
//             escapeCsv(
//               key === "creationDate"
//                 ? formatHistoryExportDate(invoice[key])
//                 : key === "signedPdfSent"
//                   ? invoice[key] === null || invoice[key] === undefined
//                     ? ""
//                     : invoice[key]
//                       ? "Yes"
//                       : "No"
//                   : invoice[key]
//             )
//           )
//           .join(",")
//       ),
//     ].join("\r\n");
//     const blob = new Blob(["\uFEFF", csv], {
//       type: "text/csv;charset=utf-8;",
//     });
//     const url = URL.createObjectURL(blob);
//     const link = document.createElement("a");
//     link.href = url;
//     link.download = `invoice-history-${historyData.date}-${historyFilter.toLowerCase()}.csv`;
//     document.body.appendChild(link);
//     link.click();
//     link.remove();
//     URL.revokeObjectURL(url);
//   };

//   const handleDelete = async (id) => {
//     const confirmed = window.confirm(
//       "Are you sure you want to remove this queue item?"
//     );

//     if (!confirmed) return;

//     try {
//       setMessage("");
//       setError("");

//       await api.delete(`/api/queue/${id}`);

//       setMessage("Queue item deleted.");

//       await loadStatus();
//     } catch (err) {
//       console.error(err);
//       setError(
//         err.response?.data?.error ||
//           "Unable to delete queue item."
//       );
//     }
//   };

//   const formatDate = (value) => {
//     if (!value) return "-";

//     try {
//       return new Date(value).toLocaleString("en-IN");
//     } catch {
//       return value;
//     }
//   };

//   const getStatusClass = (value) => {
//     switch (value) {
//       case "SENT":
//         return "status sent";

//       case "FAILED":
//         return "status failed";

//       case "PROCESSING":
//       case "DUPLICATE":
//         return "status processing";

//       case "QUEUED":
//         return "status queued";

//       default:
//         return "status";
//     }
//   };

//   const queue = status?.queue || [];
//   const sent = status?.sent || [];
//   const duplicateMessagePattern =
//     /deduplication check on client and invoice no|invoice already exists in authorized invoices/i;
//   const duplicateRecords = [
//     ...(status?.duplicates || []),
//     ...(status?.failed || [])
//       .filter((item) => duplicateMessagePattern.test(item.error || ""))
//       .map((item) => ({
//         ...item,
//         status: "DUPLICATE",
//         duplicateAt: item.duplicateAt || item.failedAt,
//       })),
//   ];
//   const duplicates = [
//     ...new Map(
//       duplicateRecords.map((item) => [item.key || item.id, item])
//     ).values(),
//   ];
//   const failed = (status?.failedHistory || status?.failed || []).filter((failedItem) => {
//     // if (duplicateMessagePattern.test(failedItem.error || "")) {
//     //   return false;
//     // }

//     const isSameInvoice = (item) =>
//       (item.key && item.key === failedItem.key) ||
//       (
//         item.invoiceNo &&
//         item.invoiceNo === failedItem.invoiceNo &&
//         item.accountingDoc === failedItem.accountingDoc
//       );

//     return (
//       !sent.some(isSameInvoice) &&
//       !queue.some(
//         (item) =>
//           ["QUEUED", "PROCESSING"].includes(item.status) &&
//           isSameInvoice(item)
//       )
//     );
//   });
//   const allSentHistory = status?.sentHistory || sent;
//   const duplicateHistory = status?.duplicateHistory || [];
//   const allFailedReportItems = failed.map((item) => ({
//     ...item,
//     reportStatus:
//       String(item.lastRetryStatus || "").toUpperCase() === "SKIPPED"
//         ? "SKIPPED"
//         : "FAILED",
//   }));
//   const allSkippedReportItems = [
//     ...allFailedReportItems.filter((item) => item.reportStatus === "SKIPPED"),
//     ...duplicateHistory.map((item) => ({
//       ...item,
//       reportStatus: "SKIPPED",
//     })),
//   ];
//   const allFailedReportCounts = {
//     SENT: allSentHistory.length,
//     FAILED: allFailedReportItems.filter(
//       (item) => item.reportStatus === "FAILED"
//     ).length,
//     SKIPPED: allSkippedReportItems.length,
//   };
//   const filteredAllFailedItems = [
//     ...allSentHistory.map((item) => ({ ...item, reportStatus: "SENT" })),
//     ...allFailedReportItems.filter((item) => item.reportStatus === "FAILED"),
//     ...allSkippedReportItems,
//   ].filter((item) => item.reportStatus === allFailedFilter);
//   const rejected = status?.rejected || [];
//   const syncResult = status?.lastSyncResult || {};

// const issueMessages = [];

// if (syncResult.rejected > 0) {
//   issueMessages.push(
//     `${syncResult.rejected} invoice(s) rejected during SAP sync. Reason: Profit Center not maintained / not allowed.`
//   );
// }

// if (syncResult.skipped > 0) {
//   issueMessages.push(
//     `${syncResult.skipped} invoice(s) skipped because they were already sent or already queued.`
//   );
// }

// failed.forEach((item) => {
//   if (item.error) {
//     issueMessages.push(
//       `${item.invoiceNo || "Invoice"}: ${item.error}`
//     );
//   }
// });

//   const queuedCount = queue.filter(
//     (x) => x.status === "QUEUED"
//   ).length;

//   const processingCount = queue.filter(
//     (x) => x.status === "PROCESSING"
//   ).length;

//   const failedCount = status?.failedCount ?? failed.length;
//   const todayFailedCount = status?.failed?.length ?? 0;
//   const retryProgress = status?.failedRetryProgress;
//   const [showRetryAllModal, setShowRetryAllModal] = useState(false);
//   const retryIsRunning =
//     retryStarting || retryProgress?.status === "RUNNING";
//   const failedRetryDateRange = status?.failedRetryDateRange;

//   const sentCount = sent.length;

//   return (
//     <div className="app">
//       <header className="topbar">
//         <div>
//           <h1>SAP → INEBURA</h1>
//           <p>AR Invoice Automation Dashboard</p>
//         </div>

//         <div className="connection">
//           <span className="connection-dot"></span>
//           Backend
//           <span className="connection-time">
//             {currentTime.toLocaleTimeString("en-IN", {
//               timeZone: "Asia/Kolkata",
//             })}
//           </span>
//         </div>
//       </header>

//       <main className="container">
//         {message && (
//           <div className="alert success-alert">
//             {message}
//           </div>
//         )}

//         {error && (
//           <div className="alert error-alert">
//             {error}
//           </div>
//         )}
        
//         {status?.lastSyncResult?.rejected > 0 && (
//   <div className="alert error-alert">
//     ⚠️ {status.lastSyncResult.rejected} invoice(s) rejected:
//     Profit Center not maintained / not allowed.
//   </div>
// )}


//         <section className="toolbar">
//           <div>
//             <h2>Automation Control</h2>
//             <p>
//   Sync SAP AR data, wait{" "}
//   {status?.config?.delayMinutes ?? 45} minutes total. SAP AR, PDF, and
//   invoice/PDF matching checks start after{" "}
//   {status?.config?.preparationDelayMinutes ?? 30} minutes. If checks pass,
//   the invoice is sent at the end of the wait. New invoices need today's SAP
//   Posting Date; unresolved invoices are skipped at midnight and are not carried forward.
// </p>
//           </div>

//           <div className="actions">
//   <button
//     className="btn retry-all-button"
//     onClick={() => setShowRetryAllModal(true)}
//     disabled={retryIsRunning || failedCount === 0}
//   >
//     {retryIsRunning
//       ? "Retry in progress..."
//       : `Retry All Failed Invoices (${failedCount})`}
//   </button>
//   <button
//     className="btn secondary"
//     onClick={openHistory}
//   >
//     Daily History
//   </button>
//   <button
//     className="btn refresh"
//     onClick={loadStatus}
//     disabled={loading}
//   >
//     Refresh
//   </button>
// </div>
//         </section>

//         <section className="retry-all-panel" aria-live="polite">
//           <div className="retry-all-count">
//             <strong>{failedCount}</strong>
//             <span>
//               Failed/retry records dated{" "}
//               {failedRetryDateRange?.startDate || "last month"} through{" "}
//               {failedRetryDateRange?.endDate || "today"}
//             </span>
//           </div>
//           {retryProgress && (
//             <div className="retry-progress">
//               {retryProgress.status === "RUNNING" ? (
//                 <strong>
//                   Processing {retryProgress.processed} / {retryProgress.total} invoices
//                 </strong>
//               ) : (
//                 <>
//                   <strong>
//                     Last retry run {retryProgress.status.toLowerCase()} — total invoices selected:{" "}
//                     {retryProgress.total}
//                   </strong>
//                   <span>
//                     Successfully sent: {retryProgress.succeeded} · Failed:{" "}
//                     {retryProgress.failed} · Skipped: {retryProgress.skipped}
//                   </span>
//                 </>
//               )}
//               {retryProgress.latestErrors?.length > 0 && (
//                 <details>
//                   <summary>Latest retry errors</summary>
//                   <ul>
//                     {retryProgress.latestErrors.map((item, index) => (
//                       <li key={`${item.key || item.invoiceNo || "error"}-${index}`}>
//                         <strong>{item.invoiceNo || "Retry"}:</strong>{" "}
//                         {item.error}
//                       </li>
//                     ))}
//                   </ul>
//                 </details>
//               )}
//             </div>
//           )}
          
//           <small className="failed-retry-info">
//   <span>
//     Automatic failed-invoice retry: 11:00 PM Asia/Kolkata
//   </span>

//   <button
//     className="btn secondary"
//     onClick={openManualReconciliation}
//   >
//     Check &amp; Push All Invoices
//   </button>

//   <button
//     className="btn secondary"
//     onClick={() => {
//       setAllFailedFilter("FAILED");
//       setAllFailedOpen(true);
//     }}
//   >
//     All Failed Invoices
//   </button>
// </small>
          
//         </section>

//         <section className="cards">
//           <div className="card">
//             <span className="card-title">Queued</span>
//             <strong>{queuedCount}</strong>
//             <small>Waiting for delay</small>
//           </div>

//           <div className="card">
//             <span className="card-title">Processing</span>
//             <strong>{processingCount}</strong>
//             <small>Currently processing</small>
//           </div>

//           <div className="card">
//             <span className="card-title">Sent</span>
//             <strong>{sentCount}</strong>
//             <small>Successfully sent</small>
//           </div>

//           <div className="card danger-card">
//   <span className="card-title">Today's Failed</span>
// <strong>{todayFailedCount}</strong>
// <small>Failed today, excluding queued invoices</small>
// </div>
//         </section>

//         <section className="info-grid">
//           <div className="panel">
//             <h3>SAP Sync</h3>

//             <div className="info-row">
//               <span>Last Sync</span>
//               <strong>
//                 {formatDate(status?.lastSyncAt)}
//               </strong>
//             </div>

//             <div className="info-row">
//               <span>Records</span>
//               <strong>
//                 {status?.lastSyncResult?.rows ?? 0}
//               </strong>
//             </div>

//             <div className="info-row">
//               <span>Queued</span>
//               <strong>
//                 {status?.lastSyncResult?.queued ?? 0}
//               </strong>
//             </div>

//             <div className="info-row">
//               <span>Skipped</span>
//               <strong>
//                 {status?.lastSyncResult?.skipped ?? 0}
//               </strong>
//             </div>

//             <div className="info-row">
//               <span>Rejected</span>
//               <strong>
//                 {status?.lastSyncResult?.rejected ?? 0}
//               </strong>
//             </div>
//           </div>

//           <div className="panel">
//             <h3>Configuration</h3>

//             <div className="info-row">
//               <span>Queue Delay</span>
//               <strong>
//                 {status?.config?.delayMinutes ?? 45} minutes
//               </strong>
//             </div>

//             <div className="info-row">
//               <span>Validation Starts</span>
//               <strong>
//                 After {status?.config?.preparationDelayMinutes ?? 30} minutes
//               </strong>
//             </div>

//             <div className="info-row">
//               <span>Auto Sync</span>
//               <strong>
//                 {status?.config?.pollEnabled
//                   ? "Enabled"
//                   : "Disabled"}
//               </strong>
//             </div>


//             <div className="info-row">
//               <span>Profit Centers</span>
//               <strong>
//                 {status?.config?.allowedProfitCenters
//                   ?.length
//                   ? status.config.allowedProfitCenters.join(
//                       ", "
//                     )
//                   : "All"}
//               </strong>
//             </div>
//           </div>
//         </section>

//         <section className="panel table-panel">
//           <div className="panel-header">
//             <div>
//               <h3>Invoice Queue</h3>
//               <p>
//   SAP and PDF checks start after{" "}
//   {status?.config?.preparationDelayMinutes ?? 30} minutes; passing invoices
//   are sent after the {status?.config?.delayMinutes ?? 45}-minute wait. Only
//   today's SAP Posting Date is queued; unresolved invoices are skipped at midnight.
// </p>
//             </div>
//           </div>

//           {loading ? (
//             <div className="empty">
//               Loading queue...
//             </div>
//           ) : queue.length === 0 ? (
//             <div className="empty">
//               No invoices currently in queue.
//             </div>
//           ) : (
//             <div className="table-wrapper">
//               <table>
//                 <thead>
//                   <tr>
//                     <th>Invoice</th>
//                     <th>Accounting Doc</th>
//                       <th>Document Type</th>
//                     <th>Company</th>
//                     <th>Profit Center</th>
//                     <th>Queued At</th>
//                     <th>Process After</th>
//                     <th>Status</th>
//                     <th>Attempts</th>
//                     <th>Action</th>
//                   </tr>
//                 </thead>

//                 <tbody>
//                   {queue.map((item) => (
//                     <tr key={item.id}>
//                       <td>
//                         <strong>
//                           {item.invoiceNo || "-"}
//                         </strong>
//                       </td>

//                       <td>
//                         {item.accountingDoc || "-"}

//                       </td>
//                       <td>
//   <strong>
//     {item.accountingDocumentType ||
//       item.preparedAccountingDocumentType ||
//       "-"}
//   </strong>
// </td>

//                       <td>
//                         {item.companyCode || "-"}
//                       </td>

//                       <td>
//                         {item.profitCenter || "-"}
//                       </td>

//                       <td>
//                         {formatDate(item.queuedAt)}
//                       </td>

//                       <td>
//                         {formatDate(item.processAfter)}
//                       </td>

//                       <td>
//                         <span
//                           className={getStatusClass(
//                             item.status
//                           )}
//                         >
//                           {item.status}
//                         </span>
//                         {item.status === "QUEUED" && (
//                           <small
//                             className={
//                               item.preparationError
//                                 ? "queue-preparation error"
//                                 : "queue-preparation"
//                             }
//                             title={
//                               item.preparationError || undefined
//                             }
//                           >
//                             {item.preparationError
//                               ? `Checks pending: ${item.preparationError}`
//                               : item.preparationStatus === "READY"
//                                 ? "Checks passed; waiting for send time"
//                                 : `Checks start after ${status?.config?.preparationDelayMinutes ?? 30} minutes`}
//                           </small>
//                         )}
//                       </td>

//                       <td>
//                         {item.attempts || 0}
//                       </td>

//                       <td>
//                         <button
//                           className="small-btn delete"
//                           onClick={() =>
//                             handleDelete(item.id)
//                           }
//                         >
//                           Delete
//                         </button>
//                       </td>
//                     </tr>
//                   ))}
//                 </tbody>
//               </table>
//             </div>
//           )}
//         </section>

//         <section className="panel table-panel">
//           <div className="panel-header">
//             <div>
//               <h3>Sent Invoices</h3>
//               <p>
//                 Invoices successfully sent to INEBURA with their required attachments.
//               </p>
//             </div>
//           </div>

//           {sent.length === 0 ? (
//             <div className="empty">
//               No invoices sent yet.
//             </div>
//           ) : (
//             <div className="table-wrapper">
//               <table>
//                 <thead>
//                   <tr>
//                     <th>Invoice</th>
//                     <th>Accounting Doc</th>
//                     <th>Document Type</th>
//                     <th>PDF</th>
//                     <th>Key</th>
//                     <th>Sent At</th>
//                     <th>Status</th>
//                   </tr>
//                 </thead>

//                 <tbody>
//                   {sent.map((item) => (
//                     <tr key={item.key}>
//                       <td>
//                         {item.invoiceNo || "-"}
//                       </td>

//                       <td>
//                         {item.accountingDoc || "-"}
//                       </td>

//                       <td>
//                         {item.accountingDocumentType ||
//                           item.preparedAccountingDocumentType ||
//                           "-"}
//                       </td>

//                       <td>
//                         {item.signedPdfSent === true ? (
//                           <span style={{ color: "green", fontWeight: "bold" }}>✓</span>
//                         ) : (
//                           <span style={{ color: "red", fontWeight: "bold" }}>✗</span>
//                         )}
//                       </td>

//                       <td>
//                         <span className="key-text">
//                           {item.key || "-"}
//                         </span>
//                       </td>

//                       <td>
//                         {formatDate(item.sentAt)}
//                       </td>

//                       <td>
//                         <span className="status sent">
//                           SENT
//                         </span>
//                       </td>
//                     </tr>
//                   ))}
//                 </tbody>
//               </table>
//             </div>
//           )}
//         </section>

//         <section className="panel table-panel">
//           <div className="panel-header">
//             <div>
//               <h3>Already Exists in INEBURA</h3>
//               <p>
//                 INEBURA confirmed these client and invoice numbers already
//                 exist in Authorized Invoices. They are not retried.
//               </p>
//             </div>
//           </div>

//           {duplicates.length === 0 ? (
//             <div className="empty">
//               No duplicate invoices reported by INEBURA.
//             </div>
//           ) : (
//             <div className="table-wrapper">
//               <table>
//                 <thead>
//                   <tr>
//                     <th>Invoice</th>
//                     <th>Accounting Doc</th>
//                     <th>Document Type</th>
//                     <th>Profit Center</th>
//                     <th>INEBURA response</th>
//                     <th>Detected At</th>
//                     <th>Status</th>
//                   </tr>
//                 </thead>
//                 <tbody>
//                   {duplicates.map((item) => (
//                     <tr key={item.key}>
//                       <td>{item.invoiceNo || "-"}</td>
//                       <td>{item.accountingDoc || "-"}</td>
//                       <td>
//   {item.accountingDocumentType || item.documentType || "-"}
// </td>
//                       <td>{item.profitCenter || "-"}</td>
//                       <td>{item.error || "Invoice already exists in Authorized Invoices."}</td>
//                       <td>{formatDate(item.duplicateAt)}</td>
//                       <td>
//                         <span className="status processing">
//                           ALREADY EXISTS
//                         </span>
//                       </td>
//                     </tr>
//                   ))}
//                 </tbody>
//               </table>
//             </div>
//           )}
//         </section>

//         <section className="panel table-panel">
//           <div className="panel-header">
//             <div>
//               <div className="failed-heading-row">
//                 <h3>Failed Invoices</h3>
//                 <button
//                   type="button"
//                   className="invoice-search-toggle"
//                   aria-label={invoiceSearchOpen ? "Close invoice search" : "Search invoice number"}
//                   title="Search invoice number"
//                   aria-expanded={invoiceSearchOpen}
//                   onClick={() => {
//                     if (invoiceSearchOpen) {
//                       clearInvoiceSearch();
//                     } else {
//                       setInvoiceSearchOpen(true);
//                     }
//                   }}
//                 >
//                   <svg
//                     viewBox="0 0 24 24"
//                     aria-hidden="true"
//                     focusable="false"
//                   >
//                     <circle cx="10.8" cy="10.8" r="6.8" />
//                     <path d="m16 16 5 5" />
//                   </svg>
//                 </button>
//               </div>
//               <p>
//                 Invoices that failed validation or
//                 communication.
//               </p>
//             </div>
//             {invoiceSearchOpen && (
//               <div className="invoice-search-controls">
//                 <input
//                   type="search"
//                   value={invoiceSearchInput}
//                 placeholder="Enter Invoice Number only"
//                   aria-label="Search invoice number"
//                   onChange={(event) => setInvoiceSearchInput(event.target.value)}
//                   onKeyDown={(event) => {
//                     if (event.key === "Enter") {
//                       event.preventDefault();
//                       handleInvoiceSearch();
//                     }
//                   }}
//                 />
//                 <button
//                   type="button"
//                   className="small-btn retry"
//                   onClick={handleInvoiceSearch}
//                   disabled={invoiceSearchLoading}
//                 >
//                   {invoiceSearchLoading ? "Searching..." : "Search"}
//                 </button>
//                 <button
//                   type="button"
//                   className="small-btn invoice-search-clear"
//                   onClick={clearInvoiceSearch}
//                 >
//                   Clear
//                 </button>
//               </div>
//             )}
//           </div>

//           {invoiceSearchOpen && (
//             <div className="invoice-search-results" aria-live="polite">
//               {invoiceSearchError && (
//                 <div className="alert error-alert">{invoiceSearchError}</div>
//               )}
//               {!invoiceSearchPerformed && !invoiceSearchError && (
//                 <p className="invoice-search-empty">
//                   Search for an exact or partial invoice number across available integration records.
//                 </p>
//               )}
//               {invoiceSearchPerformed && !invoiceSearchError && !invoiceSearchLoading && (
//                 invoiceSearchResults.length === 0 ? (
//                  <p className="invoice-search-empty invoice-search-empty--not-found">
//                     No matching invoice found. Please enter a valid Invoice Number only.
//                     Accounting Document numbers cannot be used for this search.
//                   </p>
//                 ) : (
//                   <>
//                     <p className="invoice-search-summary">
//                       {invoiceSearchResults.length} match(es) for “{invoiceSearchQuery}”
//                     </p>
//                     <div className="table-wrapper invoice-search-table">
//                       <table>
//                         <thead>
//                           <tr>
//                             <th>Invoice</th>
//                             <th>Accounting Doc</th>
//                             <th>SAP Posting Date</th>
//                             <th>Customer Code</th>
//                             <th>Client</th>
//                             <th>Profit Center</th>
//                             <th>Status</th>
//                             <th>Message / Error</th>
//                             <th>Retry Count</th>
//                             <th>Last Retry Date</th>
//                             <th>Last Retry Status</th>
//                             <th>Sent / Duplicate / Queue Date</th>
//                           </tr>
//                         </thead>
//                         <tbody>
//                           {invoiceSearchResults.map((item) => (
//                             <tr key={item.key}>
//                               <td>{item.invoiceNo || "-"}</td>
//                               <td>{item.accountingDoc || "-"}</td>
//                               <td>
//                                 {getSAPPostingDate(item)
//                                   ? formatHistoryExportDate(getSAPPostingDate(item))
//                                   : "-"}
//                               </td>
//                               <td>{item.customerCode || "-"}</td>
//                               <td>{item.client || "-"}</td>
//                               <td>{item.profitCenter || "-"}</td>
//                               <td>
//   <span className={getStatusClass(item.status)}>
//     {item.status === "DUPLICATE"
//       ? "ALREADY EXISTS IN INEBURA"
//       : item.status}
//   </span>
// </td>
//                               <td
//                                 className={`error-cell invoice-search-message invoice-search-message--${String(
//                                   item.status || "unknown"
//                                 ).toLowerCase()}`}
//                               >
//                                 {item.message || "-"}
//                               </td>
//                               <td>{item.retryCount ?? 0}</td>
//                               <td>{formatDate(item.lastRetryDate)}</td>
//                               <td>{item.lastRetryStatus || "-"}</td>
//                               <td>
//                                 {formatDate(
//                                   item.sentAt ||
//                                     item.duplicateAt ||
//                                     item.queuedAt ||
//                                     item.updatedAt
//                                 )}
//                               </td>
//                             </tr>
//                           ))}
//                         </tbody>
//                       </table>
//                     </div>
//                   </>
//                 )
//               )}
//             </div>
//           )}

//           {failed.length === 0 ? (
//             <div className="empty">
//               No failed invoices.
//             </div>
//           ) : (
//             <div className="table-wrapper">
//               <table>
//                 <thead>
//                   <tr>
//                     <th>SAP Posting Date</th>
//                     <th>Invoice</th>
//                     <th>Accounting Doc</th>
//                     <th>Document Type</th>
//                     <th>Customer Code</th>
//                     <th>Client</th>
//                     <th>Profit Center</th>
//                     <th>Status</th>
//                     <th>Error Message</th>
//                     <th>Failed At</th>
//                     <th>Retry Count</th>
//                     <th>Last Retry Date</th>
//                     <th>Last Retry Status</th>
//                     <th>Last Retry Error</th>
//                     <th>Action</th>
//                   </tr>
//                 </thead>

//                 <tbody>
//                   {failed.map((item) => (
//                     <tr key={item.key || item.id}>
//                       <td>
//                         {getSAPPostingDate(item)
//                           ? formatHistoryExportDate(getSAPPostingDate(item))
//                           : "-"}
//                       </td>
//                       <td>
//                         {item.invoiceNo || "-"}
//                       </td>

//                       <td>
//                         {item.accountingDoc || "-"}
//                       </td>

//                       <td>
//                         {item.accountingDocumentType ||
//                           item.preparedAccountingDocumentType ||
//                           "-"}
//                       </td>

//                       <td>{item.customerCode || "-"}</td>
//                       <td>{item.client || "-"}</td>

//                       <td>
//                         {item.profitCenter || "-"}
//                       </td>

//                       <td>{item.status || "FAILED"}</td>

//                       <td className="error-cell">
//                         {item.error || "Unknown error"}
//                       </td>

//                       <td>{formatDate(item.failedAt)}</td>

//                       <td>{item.retryCount || 0}</td>

//                       <td>
//                         {formatDate(item.lastRetryDate)}
//                       </td>

//                       <td>{item.lastRetryStatus || "-"}</td>
//                       <td className="error-cell">
//                         {item.lastRetryError || "-"}
//                       </td>

//                       <td>
//                         <button
//                           className="small-btn retry"
//                           disabled={
//                             retryIsRunning || !item.key || item.retryBlocked
//                           }
//                           onClick={() =>
//                             handleRetry(item.key)
//                           }
//                         >
//                           {item.retryBlocked ? "Needs Review" : "Retry"}
//                         </button>
//                       </td>
//                     </tr>
//                   ))}
//                 </tbody>
//               </table>
//             </div>
//           )}
//         </section>
//       </main>

//       {historyOpen && (
//         <div
//           className="history-backdrop"
//           onMouseDown={(event) => {
//             if (event.target === event.currentTarget) {
//               setHistoryOpen(false);
//             }
//           }}
//         >
//           <section
//             className="history-modal"
//             role="dialog"
//             aria-modal="true"
//             aria-labelledby="history-title"
//           >
//             <header className="history-modal-header">
//               <div>
//                 <span className="history-eyebrow">INTEGRATION REPORT</span>
//                 <h2 id="history-title">Daily Invoice History</h2>
//                 <p>Counts are based on invoices recorded by this integration.</p>
//               </div>
//               <button
//                 type="button"
//                 className="small-btn"
//                 onClick={() => setHistoryOpen(false)}
//                 aria-label="Close daily invoice history"
//               >
//                 Close
//               </button>
//             </header>

//             <div className="history-modal-content">
//             <div className="history-controls">
//               <label htmlFor="history-date">SAP created date</label>
//               <input
//                 id="history-date"
//                 type="date"
//                 value={historyDate}
//                 max={getYesterdayInIndia()}
//                 onChange={(event) => setHistoryDate(event.target.value)}
//               />
//               <button
//                 type="button"
//                 className="btn refresh"
//                 disabled={historyLoading || !historyDate}
//                 onClick={() => loadHistory(historyDate)}
//               >
//                 {historyLoading ? "Loading..." : "Show"}
//               </button>
//             </div>

//             {historyError && (
//               <div className="alert error-alert">{historyError}</div>
//             )}

//             {historyData && (
//               <>
//                 <p className="history-note">
//                   {historyData.source} by SAP document creation date for{" "}
//                   <strong>{historyData.date}</strong>. “Created” means unique
//                   invoices discovered and retained in integration history.
//                 </p>
//                 <div className="history-summary" aria-label="Filter invoice history by status">
//                   <button
//                     type="button"
//                     className={`history-summary-card history-summary-card--all${historyFilter === "ALL" ? " active" : ""}`}
//                     aria-pressed={historyFilter === "ALL"}
//                     onClick={() => setHistoryFilter("ALL")}
//                   >
//                     <span>Created / tracked</span>
//                     <strong>{historyData.created}</strong>
//                     <small>Show all</small>
//                   </button>
//                   <button
//                     type="button"
//                     className={`history-summary-card history-summary-card--sent${historyFilter === "SENT" ? " active" : ""}`}
//                     aria-pressed={historyFilter === "SENT"}
//                     onClick={() => setHistoryFilter("SENT")}
//                   >
//                     <span>Sent</span>
//                     <strong>{historyData.sent}</strong>
//                     <small>Show sent only</small>
//                   </button>
//                   <button
//                     type="button"
//                     className={`history-summary-card history-summary-card--failed${historyFilter === "FAILED" ? " active" : ""}`}
//                     aria-pressed={historyFilter === "FAILED"}
//                     onClick={() => setHistoryFilter("FAILED")}
//                   >
//                     <span>Failed</span>
//                     <strong>{historyData.failed}</strong>
//                     <small>Show failed only</small>
//                   </button>
//                   <button
//                     type="button"
//                     className={`history-summary-card history-summary-card--queued${historyFilter === "QUEUED" ? " active" : ""}`}
//                     aria-pressed={historyFilter === "QUEUED"}
//                     onClick={() => setHistoryFilter("QUEUED")}
//                   >
//                     <span>Still queued</span>
//                     <strong>{historyData.queued}</strong>
//                     <small>Show queued only</small>
//                   </button>
//                   <button
//                     type="button"
//                     className={`history-summary-card history-summary-card--other${historyFilter === "OTHER" ? " active" : ""}`}
//                     aria-pressed={historyFilter === "OTHER"}
//                     onClick={() => setHistoryFilter("OTHER")}
//                   >
//                     <span>Other / skipped</span>
//                     <strong>{historyData.other}</strong>
//                     <small>Show other only</small>
//                   </button>
//                 </div>

//                 <p className="history-filter-label">
//                   Showing {filteredHistoryInvoices.length}{" "}
//                   {historyFilter === "ALL"
//                     ? "tracked"
//                     : historyFilter.toLowerCase()}{" "}
//                   invoice(s)
//                 </p>
//                 <div className="history-table-toolbar">
//                   <span>
//                     Download the complete filtered list (
//                     {filteredHistoryInvoices.length} invoice(s))
//                   </span>
//                   <button
//                     type="button"
//                     className="btn refresh"
//                     disabled={filteredHistoryInvoices.length === 0}
//                     onClick={downloadHistoryCsv}
//                   >
//                     Download CSV
//                   </button>
//                 </div>
//                 <div className="history-table-wrapper">
//                   <table>
//                     <thead>
//                       <tr>
//                         <th>Invoice</th>
//                         <th>Accounting Doc</th>
//                         <th>Type</th>
//                         <th>Signed PDF</th>
//                         <th>Status</th>
//                         <th>Error</th>
//                       </tr>
//                     </thead>
//                     <tbody>
//                       {filteredHistoryInvoices.map((invoice) => (
//                         <tr key={invoice.key}>
//                           <td>{invoice.invoiceNo || "-"}</td>
//                           <td>{invoice.accountingDoc || "-"}</td>
//                           <td>{invoice.accountingDocumentType || "-"}</td>
//                           <td>
//                             {invoice.signedPdfSent === null ||
//                             invoice.signedPdfSent === undefined
//                               ? "-"
//                               : invoice.signedPdfSent
//                                 ? "Yes"
//                                 : "No"}
//                           </td>
//                           <td>{invoice.status}</td>
//                           <td className={invoice.error ? "error-cell" : ""}>
//                             {invoice.error || "-"}
//                           </td>
//                         </tr>
//                       ))}
//                     </tbody>
//                   </table>
//                   {filteredHistoryInvoices.length === 0 && (
//                     <div className="empty">
//                       {historyFilter === "ALL"
//                         ? "No tracked invoices for this date."
//                         : `No ${historyFilter.toLowerCase()} invoices for this date.`}
//                     </div>
//                   )}
//                 </div>
//               </>
//             )}
//             </div>
//           </section>
//         </div>
//       )}

//       {manualReconciliationOpen && (
//         <div
//           className="history-backdrop"
//           onMouseDown={(event) => {
//             if (event.target === event.currentTarget) {
//               setManualReconciliationOpen(false);
//             }
//           }}
//         >
//           <section
//             className="history-modal manual-reconciliation-modal"
//             role="dialog"
//             aria-modal="true"
//             aria-labelledby="manual-reconciliation-title"
//           >
//             <header className="history-modal-header">
//               <div>
//                 <span className="history-eyebrow">HISTORICAL INVOICE TOOL</span>
//                 <h2 id="manual-reconciliation-title">
//                   Check &amp; Push All Invoices
//                 </h2>
//                 <p>Review historical SAP invoices for company code 1000 before sending anything to INEBURA.</p>
//               </div>
//               <button
//                 type="button"
//                 className="small-btn"
//                 onClick={() => setManualReconciliationOpen(false)}
//               >
//                 Close
//               </button>
//             </header>

//             <div className="history-modal-content manual-reconciliation-content">
//               {manualError && (
//                 <div className="alert error-alert" role="alert">
//                   {manualError}
//                 </div>
//               )}

//               <form className="manual-reconciliation-form" onSubmit={handleManualCheck}>
//                 <label>
//                   From Date
//                   <input
//                     type="date"
//                     value={manualFromDate}
//                     max={manualToDate || undefined}
//                     required
//                     onChange={(event) => {
//                       setManualFromDate(event.target.value);
//                       setManualCheckResult(null);
//                       setManualPreviewOpen(false);
//                     }}
//                   />
//                 </label>
//                 <label>
//                   To Date
//                   <input
//                     type="date"
//                     value={manualToDate}
//                     min={manualFromDate || undefined}
//                     required
//                     onChange={(event) => {
//                       setManualToDate(event.target.value);
//                       setManualCheckResult(null);
//                       setManualPreviewOpen(false);
//                     }}
//                   />
//                 </label>
//                 <fieldset className="manual-document-types">
//                   <legend>Document types</legend>
//                   {["RV", "DZ", "DR", "DG"].map((documentType) => (
//                     <label key={documentType}>
//                       <input
//                         type="checkbox"
//                         checked={manualDocumentTypes.includes(documentType)}
//                         onChange={() => toggleManualDocumentType(documentType)}
//                       />
//                       {documentType}
//                     </label>
//                   ))}
//                 </fieldset>
//                 <button
//                   type="submit"
//                   className="btn primary"
//                   disabled={
//                     manualCheckLoading ||
//                     manualDocumentTypes.length === 0 ||
//                     manualProgress?.progress?.status === "RUNNING"
//                   }
//                 >
//                   {manualCheckLoading ? "Checking SAP..." : "Check Invoices"}
//                 </button>
//               </form>

//               {manualCheckResult && (
//                 <section className="manual-check-results" aria-live="polite">
//                   <h3>
//                     SAP check results{" "}
//                     <small>
//                       {manualCheckResult.fromDate} to {manualCheckResult.toDate}
//                     </small>
//                   </h3>
//                   <div className="manual-result-grid">
//                     <div><span>Total SAP invoices</span><strong>{manualCheckResult.totalSapInvoicesFound}</strong></div>
//                     <div><span>Already Sent</span><strong>{manualCheckResult.alreadySentCount}</strong></div>
//                     <div><span>Missing in INEBURA</span><strong>{manualCheckResult.missingCount}</strong></div>
//                     <div><span>RV invoices</span><strong>{manualCheckResult.typeCounts.RV}</strong></div>
//                     <div><span>DZ invoices</span><strong>{manualCheckResult.typeCounts.DZ}</strong></div>
//                     <div><span>DR invoices</span><strong>{manualCheckResult.typeCounts.DR}</strong></div>
//                     <div>
//   <span>DG credit notes</span>
//   <strong>{manualCheckResult.typeCounts.DG || 0}</strong>
// </div>
//                   </div>
//                   {(manualCheckResult.duplicateCount > 0 ||
//                     manualCheckResult.queuedCount > 0 ||
//                     manualCheckResult.alreadyFailedCount > 0) && (
//                    <p className="manual-check-note">
//   <span style={{ color: "#64748b" }}>
//     Not included as missing:{" "}
//   </span>

//   <span style={{ color: "#b45309", fontWeight: 700 }}>
//     {manualCheckResult.duplicateCount} known INEBURA duplicate(s)
//   </span>

//   <span style={{ color: "#64748b" }}>
//     ,{" "}
//   </span>

//   <span style={{ color: "#2563eb", fontWeight: 700 }}>
//     {manualCheckResult.queuedCount} invoice(s) already in the automatic queue
//   </span>

//   <span style={{ color: "#64748b" }}>
//     , and{" "}
//   </span>

//   <span style={{ color: "#dc2626", fontWeight: 700 }}>
//     {manualCheckResult.alreadyFailedCount} invoice(s) already in Failed Invoices
//   </span>

//   <span style={{ color: "#64748b" }}>
//     .
//   </span>
// </p>
//                   )}
//                   {manualCheckResult.missingCount > 0 && (
//                     <div className="manual-action-row">
//                       <button
//                         type="button"
//                         className="btn secondary"
//                         onClick={() => setManualPreviewOpen((open) => !open)}
//                       >
//                         {manualPreviewOpen ? "Hide Missing Invoices" : "Preview Missing Invoices"}
//                       </button>
//                       <button
//                         type="button"
//                         className="btn primary"
//                         onClick={handleManualStart}
//                         disabled={
//                           !manualPreviewOpen ||
//                           manualStarting ||
//                           manualProgress?.progress?.status === "RUNNING"
//                         }
//                       >
//                         {manualStarting ? "Starting..." : "Confirm & Start Push"}
//                       </button>
//                     </div>
//                   )}

//                   {manualPreviewOpen && (
//                     <div className="history-table-wrapper manual-preview-table">
//                       <table>
//                         <thead>
//                           <tr>
//                             <th>Invoice Number</th>
//                             <th>Accounting Document</th>
//                             <th>Document Type</th>
//                             <th>Posting Date</th>
//                             <th>Customer Number</th>
//                             <th>Amount</th>
//                             <th>Profit Center</th>
//                             <th>PDF Status</th>
//                           </tr>
//                         </thead>
//                         <tbody>
//                           {manualCheckResult.missingInvoices.map((invoice) => (
//                             <tr key={invoice.key}>
//                               <td>{invoice.invoiceNo || "-"}</td>
//                               <td>{invoice.accountingDoc || "-"}</td>
//                               <td>{invoice.documentType || "-"}</td>
//                               <td>{formatHistoryExportDate(invoice.postingDate) || "-"}</td>
//                               <td>{invoice.customer || "-"}</td>
//                               <td>{invoice.amount === "" ? "-" : invoice.amount}</td>
//                               <td>{invoice.profitCenter || "-"}</td>
//                               <td>{invoice.pdfStatus}</td>
//                             </tr>
//                           ))}
//                         </tbody>
//                       </table>
//                     </div>
//                   )}
//                 </section>
//               )}

//               {manualProgress?.progress && (
//                 <section className="manual-progress-section" aria-live="polite">
//                   <h3>
//                     {manualProgress.progress.status === "RUNNING"
//                       ? "Manual push in progress"
//                       : "Manual push results"}
//                   </h3>
//                   <div className="manual-result-grid">
//                     <div><span>Total invoices</span><strong>{manualProgress.progress.total}</strong></div>
//                     <div><span>Processing</span><strong>{manualProgress.progress.processing}</strong></div>
//                     <div><span>Successfully Sent</span><strong>{manualProgress.progress.succeeded}</strong></div>
//                     <div><span>Skipped</span><strong>{manualProgress.progress.skipped}</strong></div>
//                     <div><span>Failed</span><strong>{manualProgress.progress.failed}</strong></div>
//                   </div>
//                   {manualProgress.progress.status === "RUNNING" && (
//                     <>
//                       <p className="manual-current-invoice">
//                         Current invoice: {manualProgress.progress.currentInvoice || "Preparing next invoice"}
//                       </p>
//                       <progress
//                         className="manual-progress-bar"
//                         value={manualProgress.progress.processed}
//                         max={manualProgress.progress.total || 1}
//                       />
//                     </>
//                   )}
//                   {manualProgress.progress.status !== "RUNNING" && (
//                     <p className="manual-completion-message">
//                       Process {manualProgress.progress.status.toLowerCase()} at{" "}
//                       {manualProgress.progress.completedAt
//                         ? formatDate(manualProgress.progress.completedAt)
//                         : "—"}. Automatic invoice processing was not changed.
//                     </p>
//                   )}
//                   {manualProgress.failedInvoices?.length > 0 && (
//                     <>
//                       <h4>Failed invoices</h4>
//                       <div className="history-table-wrapper manual-preview-table">
//                         <table>
//                           <thead>
//                             <tr>
//                               <th>Invoice Number</th>
//                               <th>Accounting Document</th>
//                               <th>Type</th>
//                               <th>Posting Date</th>
//                               <th>Error</th>
//                             </tr>
//                           </thead>
//                           <tbody>
//                             {manualProgress.failedInvoices.map((invoice) => (
//                               <tr key={`${invoice.key}-${invoice.error}`}>
//                                 <td>{invoice.invoiceNo || "-"}</td>
//                                 <td>{invoice.accountingDoc || "-"}</td>
//                                 <td>{invoice.documentType || "-"}</td>
//                                 <td>{formatHistoryExportDate(invoice.postingDate) || "-"}</td>
//                                 <td className="error-cell">{invoice.error}</td>
//                               </tr>
//                             ))}
//                           </tbody>
//                         </table>
//                       </div>
//                       <button
//                         type="button"
//                         className="btn primary manual-retry-button"
//                         onClick={handleManualRetry}
//                         disabled={
//                           manualRetrying ||
//                           manualProgress.progress.status === "RUNNING" ||
//                           retryIsRunning
//                         }
//                       >
//                         {manualRetrying ? "Starting retry..." : "Retry Failed Invoices"}
//                       </button>
//                     </>
//                   )}
//                 </section>
//               )}
//             </div>
//           </section>
//         </div>
//       )}

//       {allFailedOpen && (
//   <div
//     className="history-backdrop"
//     onMouseDown={(event) => {
//       if (event.target === event.currentTarget) {
//         setAllFailedOpen(false);
//       }
//     }}
//   >
//     <section
//       className="history-modal all-failed-modal"
//       role="dialog"
//       aria-modal="true"
//       aria-labelledby="all-failed-title"
//     >
//       <header className="history-modal-header">
//         <div>
//           <span className="history-eyebrow">INTEGRATION REPORT</span>
//           <h2 id="all-failed-title">All Failed Invoices</h2>
//           <p>
//   All-time integration report. Invoices are separated into Sent,
//   Failed, and Skipped based on their current report status.
// </p>
//         </div>

//         <button
//           type="button"
//           className="small-btn"
//           onClick={() => setAllFailedOpen(false)}
//         >
//           Close
//         </button>
//       </header>

//       <div className="history-modal-content">
//         <div
//           className="history-summary all-failed-summary"
//           aria-label="Filter invoices by delivery status"
//         >
//           {[
//             ["SENT", "Successfully Sent", "Successful", "sent"],
//             ["FAILED", "Failed", "Failed invoices", "failed"],
//             ["SKIPPED", "Skipped", "Skipped invoices", "other"],
//           ].map(([filter, title, description, variant]) => (
//             <button
//               key={filter}
//               type="button"
//               className={`history-summary-card history-summary-card--${variant}${allFailedFilter === filter ? " active" : ""}`}
//               aria-pressed={allFailedFilter === filter}
//               onClick={() => setAllFailedFilter(filter)}
//             >
//               <span>{title}</span>
//               <strong>{allFailedReportCounts[filter]}</strong>
//               <small>{description}</small>
//             </button>
//           ))}
//         </div>

//         <p className="history-filter-label">
//           Showing {filteredAllFailedItems.length}{" "}
//           {allFailedFilter.toLowerCase()} invoice(s)
//         </p>

//         {filteredAllFailedItems.length === 0 ? (
//           <div className="history-table-wrapper">
//             <div className="empty">
//               No {allFailedFilter.toLowerCase()} invoices.
//             </div>
//           </div>
//         ) : (
//           <div className="history-table-wrapper">
//             <table>
//               <thead>
//                 <tr>
//                   <th>SAP Posting Date</th>
//                   <th>Invoice</th>
//                   <th>Accounting Doc</th>
//                   <th>Document Type</th>
//                   <th>Customer Code</th>
//                   <th>Client</th>
//                   <th>Profit Center</th>
//                   <th>Status</th>
//                   <th>Error Message</th>
//                   <th>Failed At</th>
//                   <th>Retry Count</th>
//                   <th>Last Retry</th>
//                 </tr>
//               </thead>

//               <tbody>
//                 {filteredAllFailedItems.map((item) => (
//                   <tr key={item.key || item.id}>
//                     <td>
//                       {getSAPPostingDate(item)
//                         ? formatHistoryExportDate(getSAPPostingDate(item))
//                         : "-"}
//                     </td>
//                     <td>{item.invoiceNo || "-"}</td>
//                     <td>{item.accountingDoc || "-"}</td>
//                     <td>{item.accountingDocumentType || "-"}</td>
//                     <td>{item.customerCode || "-"}</td>
//                     <td>{item.client || "-"}</td>
//                     <td>{item.profitCenter || "-"}</td>
//                     <td>{item.reportStatus}</td>
//                     <td className="error-cell">
//                       {item.reportStatus === "SENT"
//                         ? "-"
//                         : item.error || item.lastRetryError || "Unknown error"}
//                     </td>
//                     <td>
//                       {item.failedAt ? formatDate(item.failedAt) : "-"}
//                     </td>
//                     <td>{item.retryCount || 0}</td>
//                     <td>
//                       {item.lastRetryDate
//                         ? formatDate(item.lastRetryDate)
//                         : "-"}
//                     </td>
//                   </tr>
//                 ))}
//               </tbody>
//             </table>
//           </div>
//         )}
//       </div>
//     </section>
//   </div>
// )}

//       {showRetryAllModal && (
//         <div className="retry-modal-backdrop" role="presentation">
//           <div
//             className="retry-modal"
//             role="dialog"
//             aria-modal="true"
//             aria-labelledby="retry-all-modal-title"
//           >
//             <h3 id="retry-all-modal-title">Retry All Failed Invoices</h3>
//             <p>Do you want to retry all failed invoices from all dates?</p>
//             <div className="retry-modal-actions">
//               <button
//                 className="btn btn-danger"
//                 onClick={() => {
//                   setShowRetryAllModal(false);
//                   handleRetryAllFailed();
//                 }}
//               >
//                 OK
//               </button>
//               <button
//                 className="btn btn-secondary"
//                 onClick={() => setShowRetryAllModal(false)}
//               >
//                 Cancel
//               </button>
//             </div>
//           </div>
//         </div>
//       )}

//       <footer>
//         SAP → INEBURA Automation
//       </footer>
//     </div>
//   );
// }

// export default App;




// //  change to creation date ( DG+ DZ ) final working code  final 






// import { useCallback, useEffect, useRef, useState } from "react";
// import axios from "axios";
// import "./App.css";
// import { API_URL } from "./config";


// const API_BASE_URL =
//   API_URL 

// const api = axios.create({
//   baseURL: API_BASE_URL,
//   timeout: 60000,
// });

// function getYesterdayInIndia() {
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

//   return new Date(
//     Date.UTC(
//       Number(values.year),
//       Number(values.month) - 1,
//       Number(values.day) - 1
//     )
//   ).toISOString().slice(0, 10);
// }

// function formatHistoryExportDate(value) {
//   if (!value) {
//     return "";
//   }

//   const sapDateMatch = String(value).match(/^\/Date\((-?\d+)(?:[+-]\d+)?\)\/$/);
//   let date;

//   if (sapDateMatch) {
//     date = new Date(Number(sapDateMatch[1]));
//   } else {
//     const dateOnlyMatch = String(value).match(/^(\d{4})-(\d{2})-(\d{2})$/);
//     if (dateOnlyMatch) {
//       return `${dateOnlyMatch[3]}-${dateOnlyMatch[2]}-${dateOnlyMatch[1]}`;
//     }

//     date = new Date(value);
//   }

//   if (Number.isNaN(date.getTime())) {
//     return String(value);
//   }

//   const day = String(date.getUTCDate()).padStart(2, "0");
//   const month = String(date.getUTCMonth() + 1).padStart(2, "0");
//   const year = date.getUTCFullYear();

//   return `${day}-${month}-${year}`;
// }

// function getSAPPostingDate(item) {
//   return (
//     item.sapPostingDate ||
//     item.preparedPostingDate ||
//     item.sapCreatedDate ||
//     item.sapCreationDate ||
//     item.preparedCreationDate ||
//     ""
//   );
// }

// function App() {
//   const [status, setStatus] = useState(null);
//   const [loading, setLoading] = useState(true);
//   const [syncing, setSyncing] = useState(false);
//   const [processing, setProcessing] = useState(false);
//   const [message, setMessage] = useState("");
//   const [error, setError] = useState("");
//   const [currentTime, setCurrentTime] = useState(() => new Date());
//   const [historyOpen, setHistoryOpen] = useState(false);

//   const [allFailedOpen, setAllFailedOpen] = useState(false);
//   const [allFailedFilter, setAllFailedFilter] = useState("FAILED");

//   const [historyDate, setHistoryDate] = useState(getYesterdayInIndia);
//   const [historyData, setHistoryData] = useState(null);
//   const [historyLoading, setHistoryLoading] = useState(false);
//   const [historyError, setHistoryError] = useState("");
//   const [historyFilter, setHistoryFilter] = useState("ALL");
//   const [retryStarting, setRetryStarting] = useState(false);
//   const [invoiceSearchOpen, setInvoiceSearchOpen] = useState(false);
//   const [invoiceSearchInput, setInvoiceSearchInput] = useState("");
//   const [invoiceSearchQuery, setInvoiceSearchQuery] = useState("");
//   const [invoiceSearchResults, setInvoiceSearchResults] = useState([]);
//   const [invoiceSearchLoading, setInvoiceSearchLoading] = useState(false);
//   const [invoiceSearchError, setInvoiceSearchError] = useState("");
//   const [invoiceSearchPerformed, setInvoiceSearchPerformed] = useState(false);
//   const [manualReconciliationOpen, setManualReconciliationOpen] = useState(false);
//   const [manualFromDate, setManualFromDate] = useState("");
//   const [manualToDate, setManualToDate] = useState("");
//   const [manualDocumentTypes, setManualDocumentTypes] =
//   useState(["RV", "DZ", "DR", "DG"]);
//   const [manualCheckResult, setManualCheckResult] = useState(null);
//   const [manualCheckLoading, setManualCheckLoading] = useState(false);
//   const [manualPreviewOpen, setManualPreviewOpen] = useState(false);
//   const [manualError, setManualError] = useState("");
//   const [manualProgress, setManualProgress] = useState(null);
//   const [manualStarting, setManualStarting] = useState(false);
//   const [manualRetrying, setManualRetrying] = useState(false);



//   const messageTimerRef = useRef(null);

//   const loadStatus = useCallback(async () => {
//     try {
//       const response = await api.get("/api/status");
//       setStatus(response.data);
//       setError("");
//     } catch (err) {
//       console.error(err);
//       setError(
//         err.response?.data?.error ||
//           "Unable to connect to SAP-INEBURA backend."
//       );
//     } finally {
//       setLoading(false);
//     }
//   }, []);

//   useEffect(() => {
//     loadStatus();

//     const timer = setInterval(() => {
//       loadStatus();
//     }, 5000);

//     return () => clearInterval(timer);
//   }, [loadStatus]);

//   useEffect(() => {
//     const timer = setInterval(() => {
//       setCurrentTime(new Date());
//     }, 1000);

//     return () => clearInterval(timer);
//   }, []);

//   const handleSync = async () => {
//     try {
//       setSyncing(true);
//       setMessage("");
//       setError("");

//       const response = await api.post("/api/sync");

//       const successMessage = `SAP sync completed. ${
//   response.data?.result?.queued ?? 0
// } invoice(s) queued.`;

// setMessage(successMessage);

// clearTimeout(messageTimerRef.current);

// messageTimerRef.current = setTimeout(() => {
//   setMessage("");
// }, 10000);

//       await loadStatus();
//     } catch (err) {
//       console.error(err);
//       setError(
//         err.response?.data?.error ||
//           "SAP synchronization failed."
//       );
//     } finally {
//       setSyncing(false);
//     }
//   };

//   const handleProcessNow = async () => {
//     try {
//       setProcessing(true);
//       setMessage("");
//       setError("");

//       await api.post("/api/process-now");

//       setMessage("Due queue items processed.");

// clearTimeout(messageTimerRef.current);

// messageTimerRef.current = setTimeout(() => {
//   setMessage("");
// }, 10000);

//       await loadStatus();
//     } catch (err) {
//       console.error(err);
//       setError(
//         err.response?.data?.error ||
//           "Queue processing failed."
//       );
//     } finally {
//       setProcessing(false);
//     }
//   };

//   const handleRetry = async (key) => {
//     try {
//       setMessage("");
//       setError("");

//       const response = await api.post("/api/retry-failed", {
//         keys: [key],
//       });
//       setMessage(`Retry started for ${response.data.total} failed invoice(s).`);
//       await loadStatus();
//     } catch (err) {
//       console.error(err);
//       await loadStatus();
//       setError(
//         err.response?.data?.error ||
//           "Retry failed."
//       );
//     }
//   };

//   const handleRetryAllFailed = async () => {
//     try {
//       setRetryStarting(true);
//       setMessage("");
//       setError("");
//       const response = await api.post("/api/retry-failed");
//       setMessage(
//         `Retry started for ${response.data.total} failed invoice(s).`
//       );
//       await loadStatus();
//     } catch (err) {
//       console.error(err);
//       await loadStatus();
//       setError(
//         err.response?.data?.error ||
//           "Unable to start failed invoice retry."
//       );
//     } finally {
//       setRetryStarting(false);
//     }
//   };

//   const handleInvoiceSearch = async () => {
//     const invoiceNo = invoiceSearchInput.trim();
//     if (!invoiceNo) {
//       setInvoiceSearchError("Enter an invoice number to search.");
//       setInvoiceSearchResults([]);
//       setInvoiceSearchPerformed(false);
//       return;
//     }

//     try {
//       setInvoiceSearchLoading(true);
//       setInvoiceSearchError("");
//       setInvoiceSearchPerformed(true);
//       setInvoiceSearchQuery(invoiceNo);
//       const response = await api.get("/api/invoice-search", {
//         params: { invoiceNo },
//       });
//       setInvoiceSearchResults(response.data.results || []);
//     } catch (err) {
//       console.error(err);
//       setInvoiceSearchResults([]);
//       setInvoiceSearchError(
//         err.response?.data?.error || "Unable to search invoice history."
//       );
//     } finally {
//       setInvoiceSearchLoading(false);
//     }
//   };

//   const clearInvoiceSearch = () => {
//     setInvoiceSearchInput("");
//     setInvoiceSearchQuery("");
//     setInvoiceSearchResults([]);
//     setInvoiceSearchError("");
//     setInvoiceSearchPerformed(false);
//     setInvoiceSearchOpen(false);
//   };

//   const openManualReconciliation = () => {
//     setManualError("");
//     setManualCheckResult(null);
//     setManualPreviewOpen(false);
//     setManualFromDate("");
//     setManualToDate("");
//    setManualDocumentTypes(["RV", "DZ", "DR", "DG"]);
//     setManualReconciliationOpen(true);
//     void loadManualProgress();
//   };

//   const loadManualProgress = useCallback(async () => {
//     try {
//       const response = await api.get("/api/manual-reconciliation/progress");
//       setManualProgress(response.data);
//       setManualError("");
//     } catch (err) {
//       console.error(err);
//       setManualError(
//         err.response?.data?.error ||
//           "Unable to load manual reconciliation progress."
//       );
//     }
//   }, []);

//   useEffect(() => {
//     if (manualProgress?.progress?.status !== "RUNNING") {
//       return undefined;
//     }

//     const timer = setInterval(loadManualProgress, 1200);
//     return () => clearInterval(timer);
//   }, [manualProgress?.progress?.status, loadManualProgress]);

//   const handleManualCheck = async (event) => {
//     event.preventDefault();
//     try {
//       setManualCheckLoading(true);
//       setManualError("");
//       setManualCheckResult(null);
//       setManualPreviewOpen(false);
//       const response = await api.post("/api/manual-reconciliation/check", {
//         fromDate: manualFromDate,
//         toDate: manualToDate,
//         documentTypes: manualDocumentTypes,
//       });
//       setManualCheckResult(response.data);
//     } catch (err) {
//       console.error(err);
//       setManualError(
//         err.response?.data?.error || "Unable to check SAP invoices."
//       );
//     } finally {
//       setManualCheckLoading(false);
//     }
//   };

//   const handleManualStart = async () => {
//     if (!manualCheckResult?.missingInvoices?.length) {
//       return;
//     }
//     try {
//       setManualStarting(true);
//       setManualError("");
//       const response = await api.post("/api/manual-reconciliation/start", {
//         checkId: manualCheckResult.checkId,
//         keys: manualCheckResult.missingInvoices.map((invoice) => invoice.key),
//       });
//       setManualProgress({
//         progress: {
//           runId: response.data.runId,
//           status: "RUNNING",
//           total: response.data.total,
//           processed: 0,
//           processing: 0,
//           succeeded: 0,
//           skipped: 0,
//           failed: 0,
//           currentInvoice: "",
//         },
//         failedInvoices: [],
//       });
//       await loadManualProgress();
//     } catch (err) {
//       console.error(err);
//       setManualError(
//         err.response?.data?.error || "Unable to start manual invoice push."
//       );
//     } finally {
//       setManualStarting(false);
//     }
//   };

//   const handleManualRetry = async () => {
//     const failedKeys = manualProgress?.failedInvoices?.map((invoice) => invoice.key) || [];
//     if (failedKeys.length === 0) {
//       return;
//     }
//     try {
//       setManualRetrying(true);
//       setManualError("");
//       const response = await api.post("/api/manual-reconciliation/retry", {
//         keys: failedKeys,
//       });
//       setManualProgress((current) =>
//         current ? { ...current, failedInvoices: [] } : current
//       );
//       setMessage(
//         `Shared failed-invoice retry started for ${response.data.total} invoice(s).`
//       );
//       await loadStatus();
//     } catch (err) {
//       console.error(err);
//       setManualError(
//         err.response?.data?.error || "Unable to retry failed manual invoices."
//       );
//     } finally {
//       setManualRetrying(false);
//     }
//   };

//   const toggleManualDocumentType = (documentType) => {
//     setManualCheckResult(null);
//     setManualPreviewOpen(false);
//     setManualDocumentTypes((current) =>
//       current.includes(documentType)
//         ? current.filter((type) => type !== documentType)
//         : [...current, documentType]
//     );
//   };

//   const loadHistory = async (date = historyDate) => {
//     try {
//       setHistoryLoading(true);
//       setHistoryError("");
//       const response = await api.get("/api/history", {
//         params: { date },
//       });
//       setHistoryData(response.data);
//     } catch (err) {
//       console.error(err);
//       setHistoryError(
//         err.response?.data?.error ||
//           "Unable to load invoice history."
//       );
//       setHistoryData(null);
//     } finally {
//       setHistoryLoading(false);
//     }
//   };

//   // const openHistory = () => {
//   //   const yesterday = getYesterdayInIndia();
//   //   setHistoryDate(yesterday);
//   //   setHistoryFilter("ALL");
//   //   setHistoryOpen(true);
//   //   loadHistory(yesterday);
//   // };

//   const openHistory = () => {
//   const yesterday = getYesterdayInIndia();

//   setHistoryDate(yesterday);
//   setHistoryFilter("FAILED"); // Automatically show failed invoices
//   setHistoryOpen(true);
//   loadHistory(yesterday);
// };

//   const filteredHistoryInvoices = (historyData?.invoices || []).filter(
//     (invoice) => {
//       const invoiceStatus = String(invoice.status || "").toUpperCase();

//       if (historyFilter === "ALL") {
//         return true;
//       }
//       if (historyFilter === "QUEUED") {
//         return invoiceStatus === "QUEUED";
//       }
//       if (historyFilter === "OTHER") {
//         return ![
//           "SENT",
//           "FAILED",
//           "QUEUED",
//           "PROCESSING",
//           "READY",
//         ].includes(invoiceStatus);
//       }

//       return invoiceStatus === historyFilter;
//     }
//   );

//   const downloadHistoryCsv = () => {
//     if (!historyData || filteredHistoryInvoices.length === 0) {
//       return;
//     }

//     const columns = [
//       ["Invoice", "invoiceNo"],
//       ["Accounting Doc", "accountingDoc"],
//       ["Document Type", "accountingDocumentType"],
//       ["Signed PDF Included", "signedPdfSent"],
//       ["Created Date", "creationDate"],
//       ["Status", "status"],
//       ["Error", "error"],
//     ];
//     const escapeCsv = (value) => {
//       let text = String(value ?? "");
//       if (/^[\s]*[=+\-@]/.test(text)) {
//         text = `'${text}`;
//       }
//       return `"${text.replace(/"/g, '""')}"`;
//     };
//     const csv = [
//       columns.map(([label]) => escapeCsv(label)).join(","),
//       ...filteredHistoryInvoices.map((invoice) =>
//         columns
//           .map(([, key]) =>
//             escapeCsv(
//               key === "creationDate"
//                 ? formatHistoryExportDate(invoice[key])
//                 : key === "signedPdfSent"
//                   ? invoice[key] === null || invoice[key] === undefined
//                     ? ""
//                     : invoice[key]
//                       ? "Yes"
//                       : "No"
//                   : invoice[key]
//             )
//           )
//           .join(",")
//       ),
//     ].join("\r\n");
//     const blob = new Blob(["\uFEFF", csv], {
//       type: "text/csv;charset=utf-8;",
//     });
//     const url = URL.createObjectURL(blob);
//     const link = document.createElement("a");
//     link.href = url;
//     link.download = `invoice-history-${historyData.date}-${historyFilter.toLowerCase()}.csv`;
//     document.body.appendChild(link);
//     link.click();
//     link.remove();
//     URL.revokeObjectURL(url);
//   };

//   const handleDelete = async (id) => {
//     const confirmed = window.confirm(
//       "Are you sure you want to remove this queue item?"
//     );

//     if (!confirmed) return;

//     try {
//       setMessage("");
//       setError("");

//       await api.delete(`/api/queue/${id}`);

//       setMessage("Queue item deleted.");

//       await loadStatus();
//     } catch (err) {
//       console.error(err);
//       setError(
//         err.response?.data?.error ||
//           "Unable to delete queue item."
//       );
//     }
//   };

//   const formatDate = (value) => {
//     if (!value) return "-";

//     try {
//       return new Date(value).toLocaleString("en-IN");
//     } catch {
//       return value;
//     }
//   };

//   const getStatusClass = (value) => {
//     switch (value) {
//       case "SENT":
//         return "status sent";

//       case "FAILED":
//         return "status failed";

//       case "PROCESSING":
//       case "DUPLICATE":
//         return "status processing";

//       case "QUEUED":
//         return "status queued";

//       default:
//         return "status";
//     }
//   };

//   const queue = status?.queue || [];
//   const sent = status?.sent || [];
//   const duplicateMessagePattern =
//     /deduplication check on client and invoice no|invoice already exists in authorized invoices/i;
//   const duplicateRecords = [
//     ...(status?.duplicates || []),
//     ...(status?.failed || [])
//       .filter((item) => duplicateMessagePattern.test(item.error || ""))
//       .map((item) => ({
//         ...item,
//         status: "DUPLICATE",
//         duplicateAt: item.duplicateAt || item.failedAt,
//       })),
//   ];
//   const duplicates = [
//     ...new Map(
//       duplicateRecords.map((item) => [item.key || item.id, item])
//     ).values(),
//   ];
//   const failed = (status?.failedHistory || status?.failed || []).filter((failedItem) => {
//     // if (duplicateMessagePattern.test(failedItem.error || "")) {
//     //   return false;
//     // }

//     const isSameInvoice = (item) =>
//       (item.key && item.key === failedItem.key) ||
//       (
//         item.invoiceNo &&
//         item.invoiceNo === failedItem.invoiceNo &&
//         item.accountingDoc === failedItem.accountingDoc
//       );

//     return (
//       !sent.some(isSameInvoice) &&
//       !queue.some(
//         (item) =>
//           ["QUEUED", "PROCESSING"].includes(item.status) &&
//           isSameInvoice(item)
//       )
//     );
//   });
//   const allSentHistory = status?.sentHistory || sent;
//   const duplicateHistory = status?.duplicateHistory || [];
//   const allFailedReportItems = failed.map((item) => ({
//     ...item,
//     reportStatus:
//       String(item.lastRetryStatus || "").toUpperCase() === "SKIPPED"
//         ? "SKIPPED"
//         : "FAILED",
//   }));
//   const allSkippedReportItems = [
//     ...allFailedReportItems.filter((item) => item.reportStatus === "SKIPPED"),
//     ...duplicateHistory.map((item) => ({
//       ...item,
//       reportStatus: "SKIPPED",
//     })),
//   ];
//   const allFailedReportCounts = {
//     SENT: allSentHistory.length,
//     FAILED: allFailedReportItems.filter(
//       (item) => item.reportStatus === "FAILED"
//     ).length,
//     SKIPPED: allSkippedReportItems.length,
//   };
//   const filteredAllFailedItems = [
//     ...allSentHistory.map((item) => ({ ...item, reportStatus: "SENT" })),
//     ...allFailedReportItems.filter((item) => item.reportStatus === "FAILED"),
//     ...allSkippedReportItems,
//   ].filter((item) => item.reportStatus === allFailedFilter);
//   const rejected = status?.rejected || [];
//   const syncResult = status?.lastSyncResult || {};

// const issueMessages = [];

// if (syncResult.rejected > 0) {
//   issueMessages.push(
//     `${syncResult.rejected} invoice(s) rejected during SAP sync. Reason: Profit Center not maintained / not allowed.`
//   );
// }

// if (syncResult.skipped > 0) {
//   issueMessages.push(
//     `${syncResult.skipped} invoice(s) skipped because they were already sent or already queued.`
//   );
// }

// failed.forEach((item) => {
//   if (item.error) {
//     issueMessages.push(
//       `${item.invoiceNo || "Invoice"}: ${item.error}`
//     );
//   }
// });

//   const queuedCount = queue.filter(
//     (x) => x.status === "QUEUED"
//   ).length;

//   const processingCount = queue.filter(
//     (x) => x.status === "PROCESSING"
//   ).length;

//   const failedCount = status?.failedCount ?? failed.length;
//   const todayFailedCount = status?.failed?.length ?? 0;
//   const retryProgress = status?.failedRetryProgress;
//   const [showRetryAllModal, setShowRetryAllModal] = useState(false);
//   const retryIsRunning =
//     retryStarting || retryProgress?.status === "RUNNING";
//   const failedRetryDateRange = status?.failedRetryDateRange;

//   const sentCount = sent.length;

//   return (
//     <div className="app">
//       <header className="topbar">
//         <div>
//           <h1>SAP → INEBURA</h1>
//           <p>AR Invoice Automation Dashboard</p>
//         </div>

//         <div className="connection">
//           <span className="connection-dot"></span>
//           Backend
//           <span className="connection-time">
//             {currentTime.toLocaleTimeString("en-IN", {
//               timeZone: "Asia/Kolkata",
//             })}
//           </span>
//         </div>
//       </header>

//       <main className="container">
//         {message && (
//           <div className="alert success-alert">
//             {message}
//           </div>
//         )}

//         {error && (
//           <div className="alert error-alert">
//             {error}
//           </div>
//         )}
        
//         {status?.lastSyncResult?.rejected > 0 && (
//   <div className="alert error-alert">
//     ⚠️ {status.lastSyncResult.rejected} invoice(s) rejected:
//     Profit Center not maintained / not allowed.
//   </div>
// )}


//         <section className="toolbar">
//           <div>
//             <h2>Automation Control</h2>
//             <p>
//   Sync SAP AR data, wait{" "}
//   {status?.config?.delayMinutes ?? 45} minutes total. SAP AR, PDF, and
//   invoice/PDF matching checks start after{" "}
//   {status?.config?.preparationDelayMinutes ?? 30} minutes. If checks pass,
//   the invoice is sent at the end of the wait. New invoices need today's SAP
//   Posting Date; unresolved invoices are skipped at midnight and are not carried forward.
// </p>
//           </div>

//           <div className="actions">
//   <button
//     className="btn retry-all-button"
//     onClick={() => setShowRetryAllModal(true)}
//     disabled={retryIsRunning || failedCount === 0}
//   >
//     {retryIsRunning
//       ? "Retry in progress..."
//       : `Retry All Failed Invoices (${failedCount})`}
//   </button>
//   <button
//     className="btn secondary"
//     onClick={openHistory}
//   >
//     Daily History
//   </button>
//   <button
//     className="btn refresh"
//     onClick={loadStatus}
//     disabled={loading}
//   >
//     Refresh
//   </button>
// </div>
//         </section>

//         <section className="retry-all-panel" aria-live="polite">
//           <div className="retry-all-count">
//             <strong>{failedCount}</strong>
//             <span>
//               Failed/retry records dated{" "}
//               {failedRetryDateRange?.startDate || "last month"} through{" "}
//               {failedRetryDateRange?.endDate || "today"}
//             </span>
//           </div>
//           {retryProgress && (
//             <div className="retry-progress">
//               {retryProgress.status === "RUNNING" ? (
//                 <strong>
//                   Processing {retryProgress.processed} / {retryProgress.total} invoices
//                 </strong>
//               ) : (
//                 <>
//                   <strong>
//                     Last retry run {retryProgress.status.toLowerCase()} — total invoices selected:{" "}
//                     {retryProgress.total}
//                   </strong>
//                   <span>
//                     Successfully sent: {retryProgress.succeeded} · Failed:{" "}
//                     {retryProgress.failed} · Skipped: {retryProgress.skipped}
//                   </span>
//                 </>
//               )}
//               {retryProgress.latestErrors?.length > 0 && (
//                 <details>
//                   <summary>Latest retry errors</summary>
//                   <ul>
//                     {retryProgress.latestErrors.map((item, index) => (
//                       <li key={`${item.key || item.invoiceNo || "error"}-${index}`}>
//                         <strong>{item.invoiceNo || "Retry"}:</strong>{" "}
//                         {item.error}
//                       </li>
//                     ))}
//                   </ul>
//                 </details>
//               )}
//             </div>
//           )}
          
//           <small className="failed-retry-info">
//   <span>
//     Automatic failed-invoice retry: 11:00 PM Asia/Kolkata
//   </span>

//   <button
//     className="btn secondary"
//     onClick={openManualReconciliation}
//   >
//     Check &amp; Push All Invoices
//   </button>

//   <button
//     className="btn secondary"
//     onClick={() => {
//       setAllFailedFilter("FAILED");
//       setAllFailedOpen(true);
//     }}
//   >
//     All Failed Invoices
//   </button>
// </small>
          
//         </section>

//         <section className="cards">
//           <div className="card">
//             <span className="card-title">Queued</span>
//             <strong>{queuedCount}</strong>
//             <small>Waiting for delay</small>
//           </div>

//           <div className="card">
//             <span className="card-title">Processing</span>
//             <strong>{processingCount}</strong>
//             <small>Currently processing</small>
//           </div>

//           <div className="card">
//             <span className="card-title">Sent</span>
//             <strong>{sentCount}</strong>
//             <small>Successfully sent</small>
//           </div>

//           <div className="card danger-card">
//   <span className="card-title">Today's Failed</span>
// <strong>{todayFailedCount}</strong>
// <small>Failed today, excluding queued invoices</small>
// </div>
//         </section>

//         <section className="info-grid">
//           <div className="panel">
//             <h3>SAP Sync</h3>

//             <div className="info-row">
//               <span>Last Sync</span>
//               <strong>
//                 {formatDate(status?.lastSyncAt)}
//               </strong>
//             </div>

//             <div className="info-row">
//               <span>Records</span>
//               <strong>
//                 {status?.lastSyncResult?.rows ?? 0}
//               </strong>
//             </div>

//             <div className="info-row">
//               <span>Queued</span>
//               <strong>
//                 {status?.lastSyncResult?.queued ?? 0}
//               </strong>
//             </div>

//             <div className="info-row">
//               <span>Skipped</span>
//               <strong>
//                 {status?.lastSyncResult?.skipped ?? 0}
//               </strong>
//             </div>

//             <div className="info-row">
//               <span>Rejected</span>
//               <strong>
//                 {status?.lastSyncResult?.rejected ?? 0}
//               </strong>
//             </div>
//           </div>

//           <div className="panel">
//             <h3>Configuration</h3>

//             <div className="info-row">
//               <span>Queue Delay</span>
//               <strong>
//                 {status?.config?.delayMinutes ?? 45} minutes
//               </strong>
//             </div>

//             <div className="info-row">
//               <span>Validation Starts</span>
//               <strong>
//                 After {status?.config?.preparationDelayMinutes ?? 30} minutes
//               </strong>
//             </div>

//             <div className="info-row">
//               <span>Auto Sync</span>
//               <strong>
//                 {status?.config?.pollEnabled
//                   ? "Enabled"
//                   : "Disabled"}
//               </strong>
//             </div>


//             <div className="info-row">
//               <span>Profit Centers</span>
//               <strong>
//                 {status?.config?.allowedProfitCenters
//                   ?.length
//                   ? status.config.allowedProfitCenters.join(
//                       ", "
//                     )
//                   : "All"}
//               </strong>
//             </div>
//           </div>
//         </section>

//         <section className="panel table-panel">
//           <div className="panel-header">
//             <div>
//               <h3>Invoice Queue</h3>
//               <p>
//   SAP and PDF checks start after{" "}
//   {status?.config?.preparationDelayMinutes ?? 30} minutes; passing invoices
//   are sent after the {status?.config?.delayMinutes ?? 45}-minute wait. Only
//   today's SAP Posting Date is queued; unresolved invoices are skipped at midnight.
// </p>
//             </div>
//           </div>

//           {loading ? (
//             <div className="empty">
//               Loading queue...
//             </div>
//           ) : queue.length === 0 ? (
//             <div className="empty">
//               No invoices currently in queue.
//             </div>
//           ) : (
//             <div className="table-wrapper">
//               <table>
//                 <thead>
//                   <tr>
//                     <th>Invoice</th>
//                     <th>Accounting Doc</th>
//                       <th>Document Type</th>
//                     <th>Company</th>
//                     <th>Profit Center</th>
//                     <th>Queued At</th>
//                     <th>Process After</th>
//                     <th>Status</th>
//                     <th>Attempts</th>
//                     <th>Action</th>
//                   </tr>
//                 </thead>

//                 <tbody>
//                   {queue.map((item) => (
//                     <tr key={item.id}>
//                       <td>
//                         <strong>
//                           {item.invoiceNo || "-"}
//                         </strong>
//                       </td>

//                       <td>
//                         {item.accountingDoc || "-"}

//                       </td>
//                       <td>
//   <strong>
//     {item.accountingDocumentType ||
//       item.preparedAccountingDocumentType ||
//       "-"}
//   </strong>
// </td>

//                       <td>
//                         {item.companyCode || "-"}
//                       </td>

//                       <td>
//                         {item.profitCenter || "-"}
//                       </td>

//                       <td>
//                         {formatDate(item.queuedAt)}
//                       </td>

//                       <td>
//                         {formatDate(item.processAfter)}
//                       </td>

//                       <td>
//                         <span
//                           className={getStatusClass(
//                             item.status
//                           )}
//                         >
//                           {item.status}
//                         </span>
//                         {item.status === "QUEUED" && (
//                           <small
//                             className={
//                               item.preparationError
//                                 ? "queue-preparation error"
//                                 : "queue-preparation"
//                             }
//                             title={
//                               item.preparationError || undefined
//                             }
//                           >
//                             {item.preparationError
//                               ? `Checks pending: ${item.preparationError}`
//                               : item.preparationStatus === "READY"
//                                 ? "Checks passed; waiting for send time"
//                                 : `Checks start after ${status?.config?.preparationDelayMinutes ?? 30} minutes`}
//                           </small>
//                         )}
//                       </td>

//                       <td>
//                         {item.attempts || 0}
//                       </td>

//                       <td>
//                         <button
//                           className="small-btn delete"
//                           onClick={() =>
//                             handleDelete(item.id)
//                           }
//                         >
//                           Delete
//                         </button>
//                       </td>
//                     </tr>
//                   ))}
//                 </tbody>
//               </table>
//             </div>
//           )}
//         </section>

//         <section className="panel table-panel">
//           <div className="panel-header">
//             <div>
//               <h3>Sent Invoices</h3>
//               <p>
//                 Invoices successfully sent to INEBURA with their required attachments.
//               </p>
//             </div>
//           </div>

//           {sent.length === 0 ? (
//             <div className="empty">
//               No invoices sent yet.
//             </div>
//           ) : (
//             <div className="table-wrapper">
//               <table>
//                 <thead>
//                   <tr>
//                     <th>Invoice</th>
//                     <th>Accounting Doc</th>
//                     <th>Document Type</th>
//                     <th>PDF</th>
//                     <th>Key</th>
//                     <th>Sent At</th>
//                     <th>Status</th>
//                   </tr>
//                 </thead>

//                 <tbody>
//                   {sent.map((item) => (
//                     <tr key={item.key}>
//                       <td>
//                         {item.invoiceNo || "-"}
//                       </td>

//                       <td>
//                         {item.accountingDoc || "-"}
//                       </td>

//                       <td>
//                         {item.accountingDocumentType ||
//                           item.preparedAccountingDocumentType ||
//                           "-"}
//                       </td>

//                       <td>
//                         {item.signedPdfSent === true ? (
//                           <span style={{ color: "green", fontWeight: "bold" }}>✓</span>
//                         ) : (
//                           <span style={{ color: "red", fontWeight: "bold" }}>✗</span>
//                         )}
//                       </td>

//                       <td>
//                         <span className="key-text">
//                           {item.key || "-"}
//                         </span>
//                       </td>

//                       <td>
//                         {formatDate(item.sentAt)}
//                       </td>

//                       <td>
//                         <span className="status sent">
//                           SENT
//                         </span>
//                       </td>
//                     </tr>
//                   ))}
//                 </tbody>
//               </table>
//             </div>
//           )}
//         </section>

//         <section className="panel table-panel">
//           <div className="panel-header">
//             <div>
//               <h3>Already Exists in INEBURA</h3>
//               <p>
//                 INEBURA confirmed these client and invoice numbers already
//                 exist in Authorized Invoices. They are not retried.
//               </p>
//             </div>
//           </div>

//           {duplicates.length === 0 ? (
//             <div className="empty">
//               No duplicate invoices reported by INEBURA.
//             </div>
//           ) : (
//             <div className="table-wrapper">
//               <table>
//                 <thead>
//                   <tr>
//                     <th>Invoice</th>
//                     <th>Accounting Doc</th>
//                     <th>Document Type</th>
//                     <th>Profit Center</th>
//                     <th>INEBURA response</th>
//                     <th>Detected At</th>
//                     <th>Status</th>
//                   </tr>
//                 </thead>
//                 <tbody>
//                   {duplicates.map((item) => (
//                     <tr key={item.key}>
//                       <td>{item.invoiceNo || "-"}</td>
//                       <td>{item.accountingDoc || "-"}</td>
//                       <td>
//   {item.accountingDocumentType || item.documentType || "-"}
// </td>
//                       <td>{item.profitCenter || "-"}</td>
//                       <td>{item.error || "Invoice already exists in Authorized Invoices."}</td>
//                       <td>{formatDate(item.duplicateAt)}</td>
//                       <td>
//                         <span className="status processing">
//                           ALREADY EXISTS
//                         </span>
//                       </td>
//                     </tr>
//                   ))}
//                 </tbody>
//               </table>
//             </div>
//           )}
//         </section>

//         <section className="panel table-panel">
//           <div className="panel-header">
//             <div>
//               <div className="failed-heading-row">
//                 <h3>Failed Invoices</h3>
//                 <button
//                   type="button"
//                   className="invoice-search-toggle"
//                   aria-label={invoiceSearchOpen ? "Close invoice search" : "Search invoice number"}
//                   title="Search invoice number"
//                   aria-expanded={invoiceSearchOpen}
//                   onClick={() => {
//                     if (invoiceSearchOpen) {
//                       clearInvoiceSearch();
//                     } else {
//                       setInvoiceSearchOpen(true);
//                     }
//                   }}
//                 >
//                   <svg
//                     viewBox="0 0 24 24"
//                     aria-hidden="true"
//                     focusable="false"
//                   >
//                     <circle cx="10.8" cy="10.8" r="6.8" />
//                     <path d="m16 16 5 5" />
//                   </svg>
//                 </button>
//               </div>
//               <p>
//                 Invoices that failed validation or
//                 communication.
//               </p>
//             </div>
//             {invoiceSearchOpen && (
//               <div className="invoice-search-controls">
//                 <input
//                   type="search"
//                   value={invoiceSearchInput}
//                 placeholder="Enter Invoice Number only"
//                   aria-label="Search invoice number"
//                   onChange={(event) => setInvoiceSearchInput(event.target.value)}
//                   onKeyDown={(event) => {
//                     if (event.key === "Enter") {
//                       event.preventDefault();
//                       handleInvoiceSearch();
//                     }
//                   }}
//                 />
//                 <button
//                   type="button"
//                   className="small-btn retry"
//                   onClick={handleInvoiceSearch}
//                   disabled={invoiceSearchLoading}
//                 >
//                   {invoiceSearchLoading ? "Searching..." : "Search"}
//                 </button>
//                 <button
//                   type="button"
//                   className="small-btn invoice-search-clear"
//                   onClick={clearInvoiceSearch}
//                 >
//                   Clear
//                 </button>
//               </div>
//             )}
//           </div>

//           {invoiceSearchOpen && (
//             <div className="invoice-search-results" aria-live="polite">
//               {invoiceSearchError && (
//                 <div className="alert error-alert">{invoiceSearchError}</div>
//               )}
//               {!invoiceSearchPerformed && !invoiceSearchError && (
//                 <p className="invoice-search-empty">
//                   Search for an exact or partial invoice number across available integration records.
//                 </p>
//               )}
//               {invoiceSearchPerformed && !invoiceSearchError && !invoiceSearchLoading && (
//                 invoiceSearchResults.length === 0 ? (
//                  <p className="invoice-search-empty invoice-search-empty--not-found">
//                     No matching invoice found. Please enter a valid Invoice Number only.
//                     Accounting Document numbers cannot be used for this search.
//                   </p>
//                 ) : (
//                   <>
//                     <p className="invoice-search-summary">
//                       {invoiceSearchResults.length} match(es) for “{invoiceSearchQuery}”
//                     </p>
//                     <div className="table-wrapper invoice-search-table">
//                       <table>
//                         <thead>
//                           <tr>
//                             <th>Invoice</th>
//                             <th>Accounting Doc</th>
//                             <th>SAP Posting Date</th>
//                             <th>Customer Code</th>
//                             <th>Client</th>
//                             <th>Profit Center</th>
//                             <th>Status</th>
//                             <th>Message / Error</th>
//                             <th>Retry Count</th>
//                             <th>Last Retry Date</th>
//                             <th>Last Retry Status</th>
//                             <th>Sent / Duplicate / Queue Date</th>
//                           </tr>
//                         </thead>
//                         <tbody>
//                           {invoiceSearchResults.map((item) => (
//                             <tr key={item.key}>
//                               <td>{item.invoiceNo || "-"}</td>
//                               <td>{item.accountingDoc || "-"}</td>
//                               <td>
//                                 {getSAPPostingDate(item)
//                                   ? formatHistoryExportDate(getSAPPostingDate(item))
//                                   : "-"}
//                               </td>
//                               <td>{item.customerCode || "-"}</td>
//                               <td>{item.client || "-"}</td>
//                               <td>{item.profitCenter || "-"}</td>
//                               <td>
//   <span className={getStatusClass(item.status)}>
//     {item.status === "DUPLICATE"
//       ? "ALREADY EXISTS IN INEBURA"
//       : item.status}
//   </span>
// </td>
//                               <td
//                                 className={`error-cell invoice-search-message invoice-search-message--${String(
//                                   item.status || "unknown"
//                                 ).toLowerCase()}`}
//                               >
//                                 {item.message || "-"}
//                               </td>
//                               <td>{item.retryCount ?? 0}</td>
//                               <td>{formatDate(item.lastRetryDate)}</td>
//                               <td>{item.lastRetryStatus || "-"}</td>
//                               <td>
//                                 {formatDate(
//                                   item.sentAt ||
//                                     item.duplicateAt ||
//                                     item.queuedAt ||
//                                     item.updatedAt
//                                 )}
//                               </td>
//                             </tr>
//                           ))}
//                         </tbody>
//                       </table>
//                     </div>
//                   </>
//                 )
//               )}
//             </div>
//           )}

//           {failed.length === 0 ? (
//             <div className="empty">
//               No failed invoices.
//             </div>
//           ) : (
//             <div className="table-wrapper">
//               <table>
//                 <thead>
//                   <tr>
//                     <th>SAP Posting Date</th>
//                     <th>Invoice</th>
//                     <th>Accounting Doc</th>
//                     <th>Document Type</th>
//                     <th>Customer Code</th>
//                     <th>Client</th>
//                     <th>Profit Center</th>
//                     <th>Status</th>
//                     <th>Error Message</th>
//                     <th>Failed At</th>
//                     <th>Retry Count</th>
//                     <th>Last Retry Date</th>
//                     <th>Last Retry Status</th>
//                     <th>Last Retry Error</th>
//                     <th>Action</th>
//                   </tr>
//                 </thead>

//                 <tbody>
//                   {failed.map((item) => (
//                     <tr key={item.key || item.id}>
//                       <td>
//                         {getSAPPostingDate(item)
//                           ? formatHistoryExportDate(getSAPPostingDate(item))
//                           : "-"}
//                       </td>
//                       <td>
//                         {item.invoiceNo || "-"}
//                       </td>

//                       <td>
//                         {item.accountingDoc || "-"}
//                       </td>

//                       <td>
//                         {item.accountingDocumentType ||
//                           item.preparedAccountingDocumentType ||
//                           "-"}
//                       </td>

//                       <td>{item.customerCode || "-"}</td>
//                       <td>{item.client || "-"}</td>

//                       <td>
//                         {item.profitCenter || "-"}
//                       </td>

//                       <td>{item.status || "FAILED"}</td>

//                       <td className="error-cell">
//                         {item.error || "Unknown error"}
//                       </td>

//                       <td>{formatDate(item.failedAt)}</td>

//                       <td>{item.retryCount || 0}</td>

//                       <td>
//                         {formatDate(item.lastRetryDate)}
//                       </td>

//                       <td>{item.lastRetryStatus || "-"}</td>
//                       <td className="error-cell">
//                         {item.lastRetryError || "-"}
//                       </td>

//                       <td>
//                         <button
//                           className="small-btn retry"
//                           disabled={
//                             retryIsRunning || !item.key || item.retryBlocked
//                           }
//                           onClick={() =>
//                             handleRetry(item.key)
//                           }
//                         >
//                           {item.retryBlocked ? "Needs Review" : "Retry"}
//                         </button>
//                       </td>
//                     </tr>
//                   ))}
//                 </tbody>
//               </table>
//             </div>
//           )}
//         </section>
//       </main>

//       {historyOpen && (
//         <div
//           className="history-backdrop"
//           onMouseDown={(event) => {
//             if (event.target === event.currentTarget) {
//               setHistoryOpen(false);
//             }
//           }}
//         >
//           <section
//             className="history-modal"
//             role="dialog"
//             aria-modal="true"
//             aria-labelledby="history-title"
//           >
//             <header className="history-modal-header">
//               <div>
//                 <span className="history-eyebrow">INTEGRATION REPORT</span>
//                 <h2 id="history-title">Daily Invoice History</h2>
//                 <p>Counts are based on invoices recorded by this integration.</p>
//               </div>
//               <button
//                 type="button"
//                 className="small-btn"
//                 onClick={() => setHistoryOpen(false)}
//                 aria-label="Close daily invoice history"
//               >
//                 Close
//               </button>
//             </header>

//             <div className="history-modal-content">
//             <div className="history-controls">
//               <label htmlFor="history-date">SAP created date</label>
//               <input
//                 id="history-date"
//                 type="date"
//                 value={historyDate}
//                 max={getYesterdayInIndia()}
//                 onChange={(event) => setHistoryDate(event.target.value)}
//               />
//               <button
//                 type="button"
//                 className="btn refresh"
//                 disabled={historyLoading || !historyDate}
//                 onClick={() => loadHistory(historyDate)}
//               >
//                 {historyLoading ? "Loading..." : "Show"}
//               </button>
//             </div>

//             {historyError && (
//               <div className="alert error-alert">{historyError}</div>
//             )}

//             {historyData && (
//               <>
//                 <p className="history-note">
//                   {historyData.source} by SAP document creation date for{" "}
//                   <strong>{historyData.date}</strong>. “Created” means unique
//                   invoices discovered and retained in integration history.
//                 </p>
//                 <div className="history-summary" aria-label="Filter invoice history by status">
//                   <button
//                     type="button"
//                     className={`history-summary-card history-summary-card--all${historyFilter === "ALL" ? " active" : ""}`}
//                     aria-pressed={historyFilter === "ALL"}
//                     onClick={() => setHistoryFilter("ALL")}
//                   >
//                     <span>Created / tracked</span>
//                     <strong>{historyData.created}</strong>
//                     <small>Show all</small>
//                   </button>
//                   <button
//                     type="button"
//                     className={`history-summary-card history-summary-card--sent${historyFilter === "SENT" ? " active" : ""}`}
//                     aria-pressed={historyFilter === "SENT"}
//                     onClick={() => setHistoryFilter("SENT")}
//                   >
//                     <span>Sent</span>
//                     <strong>{historyData.sent}</strong>
//                     <small>Show sent only</small>
//                   </button>
//                   <button
//                     type="button"
//                     className={`history-summary-card history-summary-card--failed${historyFilter === "FAILED" ? " active" : ""}`}
//                     aria-pressed={historyFilter === "FAILED"}
//                     onClick={() => setHistoryFilter("FAILED")}
//                   >
//                     <span>Failed</span>
//                     <strong>{historyData.failed}</strong>
//                     <small>Show failed only</small>
//                   </button>
//                   <button
//                     type="button"
//                     className={`history-summary-card history-summary-card--queued${historyFilter === "QUEUED" ? " active" : ""}`}
//                     aria-pressed={historyFilter === "QUEUED"}
//                     onClick={() => setHistoryFilter("QUEUED")}
//                   >
//                     <span>Still queued</span>
//                     <strong>{historyData.queued}</strong>
//                     <small>Show queued only</small>
//                   </button>
//                   <button
//                     type="button"
//                     className={`history-summary-card history-summary-card--other${historyFilter === "OTHER" ? " active" : ""}`}
//                     aria-pressed={historyFilter === "OTHER"}
//                     onClick={() => setHistoryFilter("OTHER")}
//                   >
//                     <span>Other / skipped</span>
//                     <strong>{historyData.other}</strong>
//                     <small>Show other only</small>
//                   </button>
//                 </div>

//                 <p className="history-filter-label">
//                   Showing {filteredHistoryInvoices.length}{" "}
//                   {historyFilter === "ALL"
//                     ? "tracked"
//                     : historyFilter.toLowerCase()}{" "}
//                   invoice(s)
//                 </p>
//                 <div className="history-table-toolbar">
//                   <span>
//                     Download the complete filtered list (
//                     {filteredHistoryInvoices.length} invoice(s))
//                   </span>
//                   <button
//                     type="button"
//                     className="btn refresh"
//                     disabled={filteredHistoryInvoices.length === 0}
//                     onClick={downloadHistoryCsv}
//                   >
//                     Download CSV
//                   </button>
//                 </div>
//                 <div className="history-table-wrapper">
//                   <table>
//                     <thead>
//                       <tr>
//                         <th>Invoice</th>
//                         <th>Accounting Doc</th>
//                         <th>Type</th>
//                         <th>Signed PDF</th>
//                         <th>Status</th>
//                         <th>Error</th>
//                       </tr>
//                     </thead>
//                     <tbody>
//                       {filteredHistoryInvoices.map((invoice) => (
//                         <tr key={invoice.key}>
//                           <td>{invoice.invoiceNo || "-"}</td>
//                           <td>{invoice.accountingDoc || "-"}</td>
//                           <td>{invoice.accountingDocumentType || "-"}</td>
//                           <td>
//                             {invoice.signedPdfSent === null ||
//                             invoice.signedPdfSent === undefined
//                               ? "-"
//                               : invoice.signedPdfSent
//                                 ? "Yes"
//                                 : "No"}
//                           </td>
//                           <td>{invoice.status}</td>
//                           <td className={invoice.error ? "error-cell" : ""}>
//                             {invoice.error || "-"}
//                           </td>
//                         </tr>
//                       ))}
//                     </tbody>
//                   </table>
//                   {filteredHistoryInvoices.length === 0 && (
//                     <div className="empty">
//                       {historyFilter === "ALL"
//                         ? "No tracked invoices for this date."
//                         : `No ${historyFilter.toLowerCase()} invoices for this date.`}
//                     </div>
//                   )}
//                 </div>
//               </>
//             )}
//             </div>
//           </section>
//         </div>
//       )}

//       {manualReconciliationOpen && (
//         <div
//           className="history-backdrop"
//           onMouseDown={(event) => {
//             if (event.target === event.currentTarget) {
//               setManualReconciliationOpen(false);
//             }
//           }}
//         >
//           <section
//             className="history-modal manual-reconciliation-modal"
//             role="dialog"
//             aria-modal="true"
//             aria-labelledby="manual-reconciliation-title"
//           >
//             <header className="history-modal-header">
//               <div>
//                 <span className="history-eyebrow">HISTORICAL INVOICE TOOL</span>
//                 <h2 id="manual-reconciliation-title">
//                   Check &amp; Push All Invoices
//                 </h2>
//                 <p>Review historical SAP invoices for company code 1000 before sending anything to INEBURA.</p>
//               </div>
//               <button
//                 type="button"
//                 className="small-btn"
//                 onClick={() => setManualReconciliationOpen(false)}
//               >
//                 Close
//               </button>
//             </header>

//             <div className="history-modal-content manual-reconciliation-content">
//               {manualError && (
//                 <div className="alert error-alert" role="alert">
//                   {manualError}
//                 </div>
//               )}

//               <form className="manual-reconciliation-form" onSubmit={handleManualCheck}>
//                 <label>
//                   From Date
//                   <input
//                     type="date"
//                     value={manualFromDate}
//                     max={manualToDate || undefined}
//                     required
//                     onChange={(event) => {
//                       setManualFromDate(event.target.value);
//                       setManualCheckResult(null);
//                       setManualPreviewOpen(false);
//                     }}
//                   />
//                 </label>
//                 <label>
//                   To Date
//                   <input
//                     type="date"
//                     value={manualToDate}
//                     min={manualFromDate || undefined}
//                     required
//                     onChange={(event) => {
//                       setManualToDate(event.target.value);
//                       setManualCheckResult(null);
//                       setManualPreviewOpen(false);
//                     }}
//                   />
//                 </label>
//                 <fieldset className="manual-document-types">
//                   <legend>Document types</legend>
//                   {["RV", "DZ", "DR", "DG"].map((documentType) => (
//                     <label key={documentType}>
//                       <input
//                         type="checkbox"
//                         checked={manualDocumentTypes.includes(documentType)}
//                         onChange={() => toggleManualDocumentType(documentType)}
//                       />
//                       {documentType}
//                     </label>
//                   ))}
//                 </fieldset>
//                 <button
//                   type="submit"
//                   className="btn primary"
//                   disabled={
//                     manualCheckLoading ||
//                     manualDocumentTypes.length === 0 ||
//                     manualProgress?.progress?.status === "RUNNING"
//                   }
//                 >
//                   {manualCheckLoading ? "Checking SAP..." : "Check Invoices"}
//                 </button>
//               </form>

//               {manualCheckResult && (
//                 <section className="manual-check-results" aria-live="polite">
//                   <h3>
//                     SAP check results{" "}
//                     <small>
//                       {manualCheckResult.fromDate} to {manualCheckResult.toDate}
//                     </small>
//                   </h3>
//                   <div className="manual-result-grid">
//                     <div><span>Total SAP invoices</span><strong>{manualCheckResult.totalSapInvoicesFound}</strong></div>
//                     <div><span>Already Sent</span><strong>{manualCheckResult.alreadySentCount}</strong></div>
//                     <div><span>Missing in INEBURA</span><strong>{manualCheckResult.missingCount}</strong></div>
//                     <div><span>RV invoices</span><strong>{manualCheckResult.typeCounts.RV}</strong></div>
//                     <div><span>DZ invoices</span><strong>{manualCheckResult.typeCounts.DZ}</strong></div>
//                     <div><span>DR invoices</span><strong>{manualCheckResult.typeCounts.DR}</strong></div>
//                     <div>
//   <span>DG credit notes</span>
//   <strong>{manualCheckResult.typeCounts.DG || 0}</strong>
// </div>
//                   </div>
//                   {(manualCheckResult.duplicateCount > 0 ||
//                     manualCheckResult.queuedCount > 0 ||
//                     manualCheckResult.alreadyFailedCount > 0) && (
//                    <p className="manual-check-note">
//   <span style={{ color: "#64748b" }}>
//     Not included as missing:{" "}
//   </span>

//   <span style={{ color: "#b45309", fontWeight: 700 }}>
//     {manualCheckResult.duplicateCount} known INEBURA duplicate(s)
//   </span>

//   <span style={{ color: "#64748b" }}>
//     ,{" "}
//   </span>

//   <span style={{ color: "#2563eb", fontWeight: 700 }}>
//     {manualCheckResult.queuedCount} invoice(s) already in the automatic queue
//   </span>

//   <span style={{ color: "#64748b" }}>
//     , and{" "}
//   </span>

//   <span style={{ color: "#dc2626", fontWeight: 700 }}>
//     {manualCheckResult.alreadyFailedCount} invoice(s) already in Failed Invoices
//   </span>

//   <span style={{ color: "#64748b" }}>
//     .
//   </span>
// </p>
//                   )}
//                   {manualCheckResult.missingCount > 0 && (
//                     <div className="manual-action-row">
//                       <button
//                         type="button"
//                         className="btn secondary"
//                         onClick={() => setManualPreviewOpen((open) => !open)}
//                       >
//                         {manualPreviewOpen ? "Hide Missing Invoices" : "Preview Missing Invoices"}
//                       </button>
//                       <button
//                         type="button"
//                         className="btn primary"
//                         onClick={handleManualStart}
//                         disabled={
//                           !manualPreviewOpen ||
//                           manualStarting ||
//                           manualProgress?.progress?.status === "RUNNING"
//                         }
//                       >
//                         {manualStarting ? "Starting..." : "Confirm & Start Push"}
//                       </button>
//                     </div>
//                   )}

//                   {manualPreviewOpen && (
//                     <div className="history-table-wrapper manual-preview-table">
//                       <table>
//                         <thead>
//                           <tr>
//                             <th>Invoice Number</th>
//                             <th>Accounting Document</th>
//                             <th>Document Type</th>
//                             <th>Posting Date</th>
//                             <th>Customer Number</th>
//                             <th>Amount</th>
//                             <th>Profit Center</th>
//                             <th>PDF Status</th>
//                           </tr>
//                         </thead>
//                         <tbody>
//                           {manualCheckResult.missingInvoices.map((invoice) => (
//                             <tr key={invoice.key}>
//                               <td>{invoice.invoiceNo || "-"}</td>
//                               <td>{invoice.accountingDoc || "-"}</td>
//                               <td>{invoice.documentType || "-"}</td>
//                               <td>{formatHistoryExportDate(invoice.postingDate) || "-"}</td>
//                               <td>{invoice.customer || "-"}</td>
//                               <td>{invoice.amount === "" ? "-" : invoice.amount}</td>
//                               <td>{invoice.profitCenter || "-"}</td>
//                               <td>{invoice.pdfStatus}</td>
//                             </tr>
//                           ))}
//                         </tbody>
//                       </table>
//                     </div>
//                   )}
//                 </section>
//               )}

//               {manualProgress?.progress && (
//                 <section className="manual-progress-section" aria-live="polite">
//                   <h3>
//                     {manualProgress.progress.status === "RUNNING"
//                       ? "Manual push in progress"
//                       : "Manual push results"}
//                   </h3>
//                   <div className="manual-result-grid">
//                     <div><span>Total invoices</span><strong>{manualProgress.progress.total}</strong></div>
//                     <div><span>Processing</span><strong>{manualProgress.progress.processing}</strong></div>
//                     <div><span>Successfully Sent</span><strong>{manualProgress.progress.succeeded}</strong></div>
//                     <div><span>Skipped</span><strong>{manualProgress.progress.skipped}</strong></div>
//                     <div><span>Failed</span><strong>{manualProgress.progress.failed}</strong></div>
//                   </div>
//                   {manualProgress.progress.status === "RUNNING" && (
//                     <>
//                       <p className="manual-current-invoice">
//                         Current invoice: {manualProgress.progress.currentInvoice || "Preparing next invoice"}
//                       </p>
//                       <progress
//                         className="manual-progress-bar"
//                         value={manualProgress.progress.processed}
//                         max={manualProgress.progress.total || 1}
//                       />
//                     </>
//                   )}
//                   {manualProgress.progress.status !== "RUNNING" && (
//                     <p className="manual-completion-message">
//                       Process {manualProgress.progress.status.toLowerCase()} at{" "}
//                       {manualProgress.progress.completedAt
//                         ? formatDate(manualProgress.progress.completedAt)
//                         : "—"}. Automatic invoice processing was not changed.
//                     </p>
//                   )}
//                   {manualProgress.failedInvoices?.length > 0 && (
//                     <>
//                       <h4>Failed invoices</h4>
//                       <div className="history-table-wrapper manual-preview-table">
//                         <table>
//                           <thead>
//                             <tr>
//                               <th>Invoice Number</th>
//                               <th>Accounting Document</th>
//                               <th>Type</th>
//                               <th>Posting Date</th>
//                               <th>Error</th>
//                             </tr>
//                           </thead>
//                           <tbody>
//                             {manualProgress.failedInvoices.map((invoice) => (
//                               <tr key={`${invoice.key}-${invoice.error}`}>
//                                 <td>{invoice.invoiceNo || "-"}</td>
//                                 <td>{invoice.accountingDoc || "-"}</td>
//                                 <td>{invoice.documentType || "-"}</td>
//                                 <td>{formatHistoryExportDate(invoice.postingDate) || "-"}</td>
//                                 <td className="error-cell">{invoice.error}</td>
//                               </tr>
//                             ))}
//                           </tbody>
//                         </table>
//                       </div>
//                       <button
//                         type="button"
//                         className="btn primary manual-retry-button"
//                         onClick={handleManualRetry}
//                         disabled={
//                           manualRetrying ||
//                           manualProgress.progress.status === "RUNNING" ||
//                           retryIsRunning
//                         }
//                       >
//                         {manualRetrying ? "Starting retry..." : "Retry Failed Invoices"}
//                       </button>
//                     </>
//                   )}
//                 </section>
//               )}
//             </div>
//           </section>
//         </div>
//       )}

//       {allFailedOpen && (
//   <div
//     className="history-backdrop"
//     onMouseDown={(event) => {
//       if (event.target === event.currentTarget) {
//         setAllFailedOpen(false);
//       }
//     }}
//   >
//     <section
//       className="history-modal all-failed-modal"
//       role="dialog"
//       aria-modal="true"
//       aria-labelledby="all-failed-title"
//     >
//       <header className="history-modal-header">
//         <div>
//           <span className="history-eyebrow">INTEGRATION REPORT</span>
//           <h2 id="all-failed-title">All Failed Invoices</h2>
//           <p>
//   All-time integration report. Invoices are separated into Sent,
//   Failed, and Skipped based on their current report status.
// </p>
//         </div>

//         <button
//           type="button"
//           className="small-btn"
//           onClick={() => setAllFailedOpen(false)}
//         >
//           Close
//         </button>
//       </header>

//       <div className="history-modal-content">
//         <div
//           className="history-summary all-failed-summary"
//           aria-label="Filter invoices by delivery status"
//         >
//           {[
//             ["SENT", "Successfully Sent", "Successful", "sent"],
//             ["FAILED", "Failed", "Failed invoices", "failed"],
//             ["SKIPPED", "Skipped", "Skipped invoices", "other"],
//           ].map(([filter, title, description, variant]) => (
//             <button
//               key={filter}
//               type="button"
//               className={`history-summary-card history-summary-card--${variant}${allFailedFilter === filter ? " active" : ""}`}
//               aria-pressed={allFailedFilter === filter}
//               onClick={() => setAllFailedFilter(filter)}
//             >
//               <span>{title}</span>
//               <strong>{allFailedReportCounts[filter]}</strong>
//               <small>{description}</small>
//             </button>
//           ))}
//         </div>

//         <p className="history-filter-label">
//           Showing {filteredAllFailedItems.length}{" "}
//           {allFailedFilter.toLowerCase()} invoice(s)
//         </p>

//         {filteredAllFailedItems.length === 0 ? (
//           <div className="history-table-wrapper">
//             <div className="empty">
//               No {allFailedFilter.toLowerCase()} invoices.
//             </div>
//           </div>
//         ) : (
//           <div className="history-table-wrapper">
//             <table>
//               <thead>
//                 <tr>
//                   <th>SAP Posting Date</th>
//                   <th>Invoice</th>
//                   <th>Accounting Doc</th>
//                   <th>Document Type</th>
//                   <th>Customer Code</th>
//                   <th>Client</th>
//                   <th>Profit Center</th>
//                   <th>Status</th>
//                   <th>Error Message</th>
//                   <th>Failed At</th>
//                   <th>Retry Count</th>
//                   <th>Last Retry</th>
//                 </tr>
//               </thead>

//               <tbody>
//                 {filteredAllFailedItems.map((item) => (
//                   <tr key={item.key || item.id}>
//                     <td>
//                       {getSAPPostingDate(item)
//                         ? formatHistoryExportDate(getSAPPostingDate(item))
//                         : "-"}
//                     </td>
//                     <td>{item.invoiceNo || "-"}</td>
//                     <td>{item.accountingDoc || "-"}</td>
//                     <td>{item.accountingDocumentType || "-"}</td>
//                     <td>{item.customerCode || "-"}</td>
//                     <td>{item.client || "-"}</td>
//                     <td>{item.profitCenter || "-"}</td>
//                     <td>{item.reportStatus}</td>
//                     <td className="error-cell">
//                       {item.reportStatus === "SENT"
//                         ? "-"
//                         : item.error || item.lastRetryError || "Unknown error"}
//                     </td>
//                     <td>
//                       {item.failedAt ? formatDate(item.failedAt) : "-"}
//                     </td>
//                     <td>{item.retryCount || 0}</td>
//                     <td>
//                       {item.lastRetryDate
//                         ? formatDate(item.lastRetryDate)
//                         : "-"}
//                     </td>
//                   </tr>
//                 ))}
//               </tbody>
//             </table>
//           </div>
//         )}
//       </div>
//     </section>
//   </div>
// )}

//       {showRetryAllModal && (
//         <div className="retry-modal-backdrop" role="presentation">
//           <div
//             className="retry-modal"
//             role="dialog"
//             aria-modal="true"
//             aria-labelledby="retry-all-modal-title"
//           >
//             <h3 id="retry-all-modal-title">Retry All Failed Invoices</h3>
//             <p>Do you want to retry all failed invoices from all dates?</p>
//             <div className="retry-modal-actions">
//               <button
//                 className="btn btn-danger"
//                 onClick={() => {
//                   setShowRetryAllModal(false);
//                   handleRetryAllFailed();
//                 }}
//               >
//                 OK
//               </button>
//               <button
//                 className="btn btn-secondary"
//                 onClick={() => setShowRetryAllModal(false)}
//               >
//                 Cancel
//               </button>
//             </div>
//           </div>
//         </div>
//       )}

//       <footer>
//         SAP → INEBURA Automation
//       </footer>
//     </div>
//   );
// }

// export default App;







// //   new one 12 am ,12 apm 




// import { useCallback, useEffect, useRef, useState } from "react";
// import axios from "axios";
// import "./App.css";
// import { API_URL } from "./config";


// const API_BASE_URL =
//   API_URL 

// const api = axios.create({
//   baseURL: API_BASE_URL,
//   timeout: 60000,
// });

// function getYesterdayInIndia() {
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

//   return new Date(
//     Date.UTC(
//       Number(values.year),
//       Number(values.month) - 1,
//       Number(values.day) - 1
//     )
//   ).toISOString().slice(0, 10);
// }

// function formatHistoryExportDate(value) {
//   if (!value) {
//     return "";
//   }

//   const sapDateMatch = String(value).match(/^\/Date\((-?\d+)(?:[+-]\d+)?\)\/$/);
//   let date;

//   if (sapDateMatch) {
//     date = new Date(Number(sapDateMatch[1]));
//   } else {
//     const dateOnlyMatch = String(value).match(/^(\d{4})-(\d{2})-(\d{2})$/);
//     if (dateOnlyMatch) {
//       return `${dateOnlyMatch[3]}-${dateOnlyMatch[2]}-${dateOnlyMatch[1]}`;
//     }

//     date = new Date(value);
//   }

//   if (Number.isNaN(date.getTime())) {
//     return String(value);
//   }

//   const day = String(date.getUTCDate()).padStart(2, "0");
//   const month = String(date.getUTCMonth() + 1).padStart(2, "0");
//   const year = date.getUTCFullYear();

//   return `${day}-${month}-${year}`;
// }

// function getSAPPostingDate(item) {
//   return (
//     item.sapPostingDate ||
//     item.preparedPostingDate ||
//     item.sapCreatedDate ||
//     item.sapCreationDate ||
//     item.preparedCreationDate ||
//     ""
//   );
// }

// function App() {
//   const [status, setStatus] = useState(null);
//   const [loading, setLoading] = useState(true);
//   const [syncing, setSyncing] = useState(false);
//   const [processing, setProcessing] = useState(false);
//   const [message, setMessage] = useState("");
//   const [error, setError] = useState("");
//   const [currentTime, setCurrentTime] = useState(() => new Date());
//   const [historyOpen, setHistoryOpen] = useState(false);

//   const [allFailedOpen, setAllFailedOpen] = useState(false);
//   const [allFailedFilter, setAllFailedFilter] = useState("FAILED");

//   const [historyDate, setHistoryDate] = useState(getYesterdayInIndia);
//   const [historyData, setHistoryData] = useState(null);
//   const [historyLoading, setHistoryLoading] = useState(false);
//   const [historyError, setHistoryError] = useState("");
//   const [historyFilter, setHistoryFilter] = useState("ALL");
//   // 
//   // Missing Invoice Monitor
// const [missingMonitorOpen, setMissingMonitorOpen] = useState(false);
// const [missingMonitorDate, setMissingMonitorDate] = useState(
//   getYesterdayInIndia()
// );
// const [missingMonitorData, setMissingMonitorData] = useState(null);
// const [missingMonitorLoading, setMissingMonitorLoading] = useState(false);
// const [missingMonitorError, setMissingMonitorError] = useState("");
// //
//   const [retryStarting, setRetryStarting] = useState(false);
//   const [invoiceSearchOpen, setInvoiceSearchOpen] = useState(false);
//   const [invoiceSearchInput, setInvoiceSearchInput] = useState("");
//   const [invoiceSearchQuery, setInvoiceSearchQuery] = useState("");
//   const [invoiceSearchResults, setInvoiceSearchResults] = useState([]);
//   const [invoiceSearchLoading, setInvoiceSearchLoading] = useState(false);
//   const [invoiceSearchError, setInvoiceSearchError] = useState("");
//   const [invoiceSearchPerformed, setInvoiceSearchPerformed] = useState(false);
//   const [manualReconciliationOpen, setManualReconciliationOpen] = useState(false);
//   const [manualFromDate, setManualFromDate] = useState("");
//   const [manualToDate, setManualToDate] = useState("");
//   const [manualDocumentTypes, setManualDocumentTypes] =
//   useState(["RV", "DZ", "DR", "DG"]);
//   const [manualCheckResult, setManualCheckResult] = useState(null);
//   const [manualCheckLoading, setManualCheckLoading] = useState(false);
//   const [manualPreviewOpen, setManualPreviewOpen] = useState(false);
//   const [manualError, setManualError] = useState("");
//   const [manualProgress, setManualProgress] = useState(null);
//   const [manualStarting, setManualStarting] = useState(false);
//   const [manualRetrying, setManualRetrying] = useState(false);



//   const messageTimerRef = useRef(null);

//   const loadStatus = useCallback(async () => {
//     try {
//       const response = await api.get("/api/status");
//       setStatus(response.data);
//       setError("");
//     } catch (err) {
//       console.error(err);
//       setError(
//         err.response?.data?.error ||
//           "Unable to connect to SAP-INEBURA backend."
//       );
//     } finally {
//       setLoading(false);
//     }
//   }, []);

//   useEffect(() => {
//     loadStatus();

//     const timer = setInterval(() => {
//       loadStatus();
//     }, 15000);

//     return () => clearInterval(timer);
//   }, [loadStatus]);

//   useEffect(() => {
//     const timer = setInterval(() => {
//       setCurrentTime(new Date());
//     }, 1000);

//     return () => clearInterval(timer);
//   }, []);

//   const handleSync = async () => {
//     try {
//       setSyncing(true);
//       setMessage("");
//       setError("");

//       const response = await api.post("/api/sync");

//       const successMessage = `SAP sync completed. ${
//   response.data?.result?.queued ?? 0
// } invoice(s) queued.`;

// setMessage(successMessage);

// clearTimeout(messageTimerRef.current);

// messageTimerRef.current = setTimeout(() => {
//   setMessage("");
// }, 10000);

//       await loadStatus();
//     } catch (err) {
//       console.error(err);
//       setError(
//         err.response?.data?.error ||
//           "SAP synchronization failed."
//       );
//     } finally {
//       setSyncing(false);
//     }
//   };

//   const handleProcessNow = async () => {
//     try {
//       setProcessing(true);
//       setMessage("");
//       setError("");

//       await api.post("/api/process-now");

//       setMessage("Due queue items processed.");

// clearTimeout(messageTimerRef.current);

// messageTimerRef.current = setTimeout(() => {
//   setMessage("");
// }, 10000);

//       await loadStatus();
//     } catch (err) {
//       console.error(err);
//       setError(
//         err.response?.data?.error ||
//           "Queue processing failed."
//       );
//     } finally {
//       setProcessing(false);
//     }
//   };

//   const handleRetry = async (key) => {
//     try {
//       setMessage("");
//       setError("");

//       const response = await api.post("/api/retry-failed", {
//         keys: [key],
//       });
//       setMessage(`Retry started for ${response.data.total} failed invoice(s).`);
//       await loadStatus();
//     } catch (err) {
//       console.error(err);
//       await loadStatus();
//       setError(
//         err.response?.data?.error ||
//           "Retry failed."
//       );
//     }
//   };

//   const handleRetryAllFailed = async () => {
//     try {
//       setRetryStarting(true);
//       setMessage("");
//       setError("");
//       const response = await api.post("/api/retry-failed");
//       setMessage(
//         `Retry started for ${response.data.total} failed invoice(s).`
//       );
//       await loadStatus();
//     } catch (err) {
//       console.error(err);
//       await loadStatus();
//       setError(
//         err.response?.data?.error ||
//           "Unable to start failed invoice retry."
//       );
//     } finally {
//       setRetryStarting(false);
//     }
//   };

//   const handleInvoiceSearch = async () => {
//     const invoiceNo = invoiceSearchInput.trim();
//     if (!invoiceNo) {
//       setInvoiceSearchError("Enter an invoice number to search.");
//       setInvoiceSearchResults([]);
//       setInvoiceSearchPerformed(false);
//       return;
//     }

//     try {
//       setInvoiceSearchLoading(true);
//       setInvoiceSearchError("");
//       setInvoiceSearchPerformed(true);
//       setInvoiceSearchQuery(invoiceNo);
//       const response = await api.get("/api/invoice-search", {
//         params: { invoiceNo },
//       });
//       setInvoiceSearchResults(response.data.results || []);
//     } catch (err) {
//       console.error(err);
//       setInvoiceSearchResults([]);
//       setInvoiceSearchError(
//         err.response?.data?.error || "Unable to search invoice history."
//       );
//     } finally {
//       setInvoiceSearchLoading(false);
//     }
//   };

//   const clearInvoiceSearch = () => {
//     setInvoiceSearchInput("");
//     setInvoiceSearchQuery("");
//     setInvoiceSearchResults([]);
//     setInvoiceSearchError("");
//     setInvoiceSearchPerformed(false);
//     setInvoiceSearchOpen(false);
//   };

//   const openManualReconciliation = () => {
//     setManualError("");
//     setManualCheckResult(null);
//     setManualPreviewOpen(false);
//     setManualFromDate("");
//     setManualToDate("");
//    setManualDocumentTypes(["RV", "DZ", "DR", "DG"]);
//     setManualReconciliationOpen(true);
//     void loadManualProgress();
//   };

//   const loadManualProgress = useCallback(async () => {
//     try {
//       const response = await api.get("/api/manual-reconciliation/progress");
//       setManualProgress(response.data);
//       setManualError("");
//     } catch (err) {
//       console.error(err);
//       setManualError(
//         err.response?.data?.error ||
//           "Unable to load manual reconciliation progress."
//       );
//     }
//   }, []);

//   useEffect(() => {
//     if (manualProgress?.progress?.status !== "RUNNING") {
//       return undefined;
//     }

//     const timer = setInterval(loadManualProgress, 1200);
//     return () => clearInterval(timer);
//   }, [manualProgress?.progress?.status, loadManualProgress]);

//   const handleManualCheck = async (event) => {
//     event.preventDefault();
//     try {
//       setManualCheckLoading(true);
//       setManualError("");
//       setManualCheckResult(null);
//       setManualPreviewOpen(false);
//       const response = await api.post("/api/manual-reconciliation/check", {
//         fromDate: manualFromDate,
//         toDate: manualToDate,
//         documentTypes: manualDocumentTypes,
//       });
//       setManualCheckResult(response.data);
//     } catch (err) {
//       console.error(err);
//       setManualError(
//         err.response?.data?.error || "Unable to check SAP invoices."
//       );
//     } finally {
//       setManualCheckLoading(false);
//     }
//   };

//   const handleManualStart = async () => {
//     if (!manualCheckResult?.missingInvoices?.length) {
//       return;
//     }
//     try {
//       setManualStarting(true);
//       setManualError("");
//       const response = await api.post("/api/manual-reconciliation/start", {
//         checkId: manualCheckResult.checkId,
//         keys: manualCheckResult.missingInvoices.map((invoice) => invoice.key),
//       });
//       setManualProgress({
//         progress: {
//           runId: response.data.runId,
//           status: "RUNNING",
//           total: response.data.total,
//           processed: 0,
//           processing: 0,
//           succeeded: 0,
//           skipped: 0,
//           failed: 0,
//           currentInvoice: "",
//         },
//         failedInvoices: [],
//       });
//       await loadManualProgress();
//     } catch (err) {
//       console.error(err);
//       setManualError(
//         err.response?.data?.error || "Unable to start manual invoice push."
//       );
//     } finally {
//       setManualStarting(false);
//     }
//   };

//   const handleManualRetry = async () => {
//     const failedKeys = manualProgress?.failedInvoices?.map((invoice) => invoice.key) || [];
//     if (failedKeys.length === 0) {
//       return;
//     }
//     try {
//       setManualRetrying(true);
//       setManualError("");
//       const response = await api.post("/api/manual-reconciliation/retry", {
//         keys: failedKeys,
//       });
//       setManualProgress((current) =>
//         current ? { ...current, failedInvoices: [] } : current
//       );
//       setMessage(
//         `Shared failed-invoice retry started for ${response.data.total} invoice(s).`
//       );
//       await loadStatus();
//     } catch (err) {
//       console.error(err);
//       setManualError(
//         err.response?.data?.error || "Unable to retry failed manual invoices."
//       );
//     } finally {
//       setManualRetrying(false);
//     }
//   };

//   const toggleManualDocumentType = (documentType) => {
//     setManualCheckResult(null);
//     setManualPreviewOpen(false);
//     setManualDocumentTypes((current) =>
//       current.includes(documentType)
//         ? current.filter((type) => type !== documentType)
//         : [...current, documentType]
//     );
//   };

//   const loadHistory = async (date = historyDate) => {
//     try {
//       setHistoryLoading(true);
//       setHistoryError("");
//       const response = await api.get("/api/history", {
//         params: { date },
//       });
//       setHistoryData(response.data);
//     } catch (err) {
//       console.error(err);
//       setHistoryError(
//         err.response?.data?.error ||
//           "Unable to load invoice history."
//       );
//       setHistoryData(null);
//     } finally {
//       setHistoryLoading(false);
//     }
//   };

//   // const openHistory = () => {
//   //   const yesterday = getYesterdayInIndia();
//   //   setHistoryDate(yesterday);
//   //   setHistoryFilter("ALL");
//   //   setHistoryOpen(true);
//   //   loadHistory(yesterday);
//   // };

//   const openHistory = () => {
//   const yesterday = getYesterdayInIndia();

//   setHistoryDate(yesterday);
//   setHistoryFilter("FAILED"); // Automatically show failed invoices
//   setHistoryOpen(true);
//   loadHistory(yesterday);
// };


// const openMissingMonitor = () => {
//   const today = getTodayInIndia(); // Use your existing India-date helper if available
//   setMissingMonitorDate(today);
//   setMissingMonitorData(null);
//   setMissingMonitorError("");
//   setMissingMonitorOpen(true);
//   loadMissingMonitor(today);
// };
// function getTodayInIndia() {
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


// const loadMissingMonitor = async (date) => {
//   try {
//     setMissingMonitorLoading(true);
//     setMissingMonitorError("");

//     const response = await api.get("/api/missing-invoice-report", {
//       params: { date }
//     });

//     setMissingMonitorData(response.data);
//   } catch (err) {
//     console.error("Missing invoice report error:", err);
//     setMissingMonitorError(
//       err.response?.data?.error || "Unable to load missing invoice report."
//     );
//   } finally {
//     setMissingMonitorLoading(false);
//   }
// };


//   const filteredHistoryInvoices = (historyData?.invoices || []).filter(
//     (invoice) => {
//       const invoiceStatus = String(invoice.status || "").toUpperCase();

//       if (historyFilter === "ALL") {
//         return true;
//       }
//       if (historyFilter === "QUEUED") {
//         return invoiceStatus === "QUEUED";
//       }
//       if (historyFilter === "OTHER") {
//         return ![
//           "SENT",
//           "FAILED",
//           "QUEUED",
//           "PROCESSING",
//           "READY",
//         ].includes(invoiceStatus);
//       }

//       return invoiceStatus === historyFilter;
//     }
//   );

//   const downloadHistoryCsv = () => {
//     if (!historyData || filteredHistoryInvoices.length === 0) {
//       return;
//     }

//     const columns = [
//       ["Invoice", "invoiceNo"],
//       ["Accounting Doc", "accountingDoc"],
//       ["Document Type", "accountingDocumentType"],
//       ["Signed PDF Included", "signedPdfSent"],
//       ["Created Date", "creationDate"],
//       ["Status", "status"],
//       ["Error", "error"],
//     ];
//     const escapeCsv = (value) => {
//       let text = String(value ?? "");
//       if (/^[\s]*[=+\-@]/.test(text)) {
//         text = `'${text}`;
//       }
//       return `"${text.replace(/"/g, '""')}"`;
//     };
//     const csv = [
//       columns.map(([label]) => escapeCsv(label)).join(","),
//       ...filteredHistoryInvoices.map((invoice) =>
//         columns
//           .map(([, key]) =>
//             escapeCsv(
//               key === "creationDate"
//                 ? formatHistoryExportDate(invoice[key])
//                 : key === "signedPdfSent"
//                   ? invoice[key] === null || invoice[key] === undefined
//                     ? ""
//                     : invoice[key]
//                       ? "Yes"
//                       : "No"
//                   : invoice[key]
//             )
//           )
//           .join(",")
//       ),
//     ].join("\r\n");
//     const blob = new Blob(["\uFEFF", csv], {
//       type: "text/csv;charset=utf-8;",
//     });
//     const url = URL.createObjectURL(blob);
//     const link = document.createElement("a");
//     link.href = url;
//     link.download = `invoice-history-${historyData.date}-${historyFilter.toLowerCase()}.csv`;
//     document.body.appendChild(link);
//     link.click();
//     link.remove();
//     URL.revokeObjectURL(url);
//   };

//   const handleDelete = async (id) => {
//     const confirmed = window.confirm(
//       "Are you sure you want to remove this queue item?"
//     );

//     if (!confirmed) return;

//     try {
//       setMessage("");
//       setError("");

//       await api.delete(`/api/queue/${id}`);

//       setMessage("Queue item deleted.");

//       await loadStatus();
//     } catch (err) {
//       console.error(err);
//       setError(
//         err.response?.data?.error ||
//           "Unable to delete queue item."
//       );
//     }
//   };

//   const formatDate = (value) => {
//     if (!value) return "-";

//     try {
//       return new Date(value).toLocaleString("en-IN");
//     } catch {
//       return value;
//     }
//   };

//   const getStatusClass = (value) => {
//     switch (value) {
//       case "SENT":
//         return "status sent";

//       case "FAILED":
//         return "status failed";

//       case "PROCESSING":
//       case "DUPLICATE":
//         return "status processing";

//       case "QUEUED":
//         return "status queued";

//       default:
//         return "status";
//     }
//   };

//   const queue = status?.queue || [];
//   const sent = status?.sent || [];
//   const duplicateMessagePattern =
//     /deduplication check on client and invoice no|invoice already exists in authorized invoices/i;
//   const duplicateRecords = [
//     ...(status?.duplicates || []),
//     ...(status?.failed || [])
//       .filter((item) => duplicateMessagePattern.test(item.error || ""))
//       .map((item) => ({
//         ...item,
//         status: "DUPLICATE",
//         duplicateAt: item.duplicateAt || item.failedAt,
//       })),
//   ];
//   const duplicates = [
//     ...new Map(
//       duplicateRecords.map((item) => [item.key || item.id, item])
//     ).values(),
//   ];
//   const failed = (status?.failedHistory || status?.failed || []).filter((failedItem) => {
//     // if (duplicateMessagePattern.test(failedItem.error || "")) {
//     //   return false;
//     // }

//     const isSameInvoice = (item) =>
//       (item.key && item.key === failedItem.key) ||
//       (
//         item.invoiceNo &&
//         item.invoiceNo === failedItem.invoiceNo &&
//         item.accountingDoc === failedItem.accountingDoc
//       );

//     return (
//       !sent.some(isSameInvoice) &&
//       !queue.some(
//         (item) =>
//           ["QUEUED", "PROCESSING"].includes(item.status) &&
//           isSameInvoice(item)
//       )
//     );
//   });
//   const allSentHistory = status?.sentHistory || sent;
//   const duplicateHistory = status?.duplicateHistory || [];
//   const allFailedReportItems = failed.map((item) => ({
//     ...item,
//     reportStatus:
//       String(item.lastRetryStatus || "").toUpperCase() === "SKIPPED"
//         ? "SKIPPED"
//         : "FAILED",
//   }));
//   const allSkippedReportItems = [
//     ...allFailedReportItems.filter((item) => item.reportStatus === "SKIPPED"),
//     ...duplicateHistory.map((item) => ({
//       ...item,
//       reportStatus: "SKIPPED",
//     })),
//   ];
//   const allFailedReportCounts = {
//     SENT: allSentHistory.length,
//     FAILED: allFailedReportItems.filter(
//       (item) => item.reportStatus === "FAILED"
//     ).length,
//     SKIPPED: allSkippedReportItems.length,
//   };
//   const filteredAllFailedItems = [
//     ...allSentHistory.map((item) => ({ ...item, reportStatus: "SENT" })),
//     ...allFailedReportItems.filter((item) => item.reportStatus === "FAILED"),
//     ...allSkippedReportItems,
//   ].filter((item) => item.reportStatus === allFailedFilter);
//   const rejected = status?.rejected || [];
//   const syncResult = status?.lastSyncResult || {};

// const issueMessages = [];

// if (syncResult.rejected > 0) {
//   issueMessages.push(
//     `${syncResult.rejected} invoice(s) rejected during SAP sync. Reason: Profit Center not maintained / not allowed.`
//   );
// }

// if (syncResult.skipped > 0) {
//   issueMessages.push(
//     `${syncResult.skipped} invoice(s) skipped because they were already sent or already queued.`
//   );
// }

// failed.forEach((item) => {
//   if (item.error) {
//     issueMessages.push(
//       `${item.invoiceNo || "Invoice"}: ${item.error}`
//     );
//   }
// });

//   const queuedCount = queue.filter(
//     (x) => x.status === "QUEUED"
//   ).length;

//   const processingCount = queue.filter(
//     (x) => x.status === "PROCESSING"
//   ).length;

//   const failedCount = status?.failedCount ?? failed.length;
//   const todayFailedCount = status?.failed?.length ?? 0;
//   const retryProgress = status?.failedRetryProgress;
//   const [showRetryAllModal, setShowRetryAllModal] = useState(false);
//   const retryIsRunning =
//     retryStarting || retryProgress?.status === "RUNNING";
//   const failedRetryDateRange = status?.failedRetryDateRange;

//   const sentCount = sent.length;

//   return (
//     <div className="app">
//       <header className="topbar">
//         <div>
//           <h1>SAP → INEBURA</h1>
//           <p>AR Invoice Automation Dashboard</p>
//         </div>

//         <div className="connection">
//           <span className="connection-dot"></span>
//           Backend
//           <span className="connection-time">
//             {currentTime.toLocaleTimeString("en-IN", {
//               timeZone: "Asia/Kolkata",
//             })}
//           </span>
//         </div>
//       </header>

//       <main className="container">
//         {message && (
//           <div className="alert success-alert">
//             {message}
//           </div>
//         )}

//         {error && (
//           <div className="alert error-alert">
//             {error}
//           </div>
//         )}
        
//         {status?.lastSyncResult?.rejected > 0 && (
//   <div className="alert error-alert">
//     ⚠️ {status.lastSyncResult.rejected} invoice(s) rejected:
//     Profit Center not maintained / not allowed.
//   </div>
// )}


//         <section className="toolbar">
//           <div>
//             <h2>Automation Control</h2>
//             <p>
//   Sync SAP AR data, wait{" "}
//   {status?.config?.delayMinutes ?? 45} minutes total. SAP AR, PDF, and
//   invoice/PDF matching checks start after{" "}
//   {status?.config?.preparationDelayMinutes ?? 30} minutes. If checks pass,
//   the invoice is sent at the end of the wait. New invoices need today's SAP
//   Posting Date; unresolved invoices are skipped at midnight and are not carried forward.
// </p>
//           </div>

//           <div className="actions">
//   <button
//     className="btn retry-all-button"
//     onClick={() => setShowRetryAllModal(true)}
//     disabled={retryIsRunning || failedCount === 0}
//   >
//     {retryIsRunning
//       ? "Retry in progress..."
//       : `Retry All Failed Invoices (${failedCount})`}
//   </button>
//   <button
//     className="btn secondary"
//     onClick={openHistory}
//   >
//     Daily History
//   </button>
//   <button
//   className="btn secondary"
//   onClick={openMissingMonitor}
// >
//   Missing Invoice Monitor
// </button>
//   <button
//     className="btn refresh"
//     onClick={loadStatus}
//     disabled={loading}
//   >
//     Refresh
//   </button>
// </div>
//         </section>

//         <section className="retry-all-panel" aria-live="polite">
//           <div className="retry-all-count">
//             <strong>{failedCount}</strong>
//             <span>
//               Failed/retry records dated{" "}
//               {failedRetryDateRange?.startDate || "last month"} through{" "}
//               {failedRetryDateRange?.endDate || "today"}
//             </span>
//           </div>
//           {retryProgress && (
//             <div className="retry-progress">
//               {retryProgress.status === "RUNNING" ? (
//                 <strong>
//                   Processing {retryProgress.processed} / {retryProgress.total} invoices
//                 </strong>
//               ) : (
//                 <>
//                   <strong>
//                     Last retry run {retryProgress.status.toLowerCase()} — total invoices selected:{" "}
//                     {retryProgress.total}
//                   </strong>
//                   <span>
//                     Successfully sent: {retryProgress.succeeded} · Failed:{" "}
//                     {retryProgress.failed} · Skipped: {retryProgress.skipped}
//                   </span>
//                 </>
//               )}
//               {retryProgress.latestErrors?.length > 0 && (
//                 <details>
//                   <summary>Latest retry errors</summary>
//                   <ul>
//                     {retryProgress.latestErrors.map((item, index) => (
//                       <li key={`${item.key || item.invoiceNo || "error"}-${index}`}>
//                         <strong>{item.invoiceNo || "Retry"}:</strong>{" "}
//                         {item.error}
//                       </li>
//                     ))}
//                   </ul>
//                 </details>
//               )}
//             </div>
//           )}
          
//           <small className="failed-retry-info">
//   <span>
//     Automatic failed-invoice retry: 11:00 PM Asia/Kolkata
//   </span>

//   <button
//     className="btn secondary"
//     onClick={openManualReconciliation}
//   >
//     Check &amp; Push All Invoices
//   </button>

//   <button
//     className="btn secondary"
//     onClick={() => {
//       setAllFailedFilter("FAILED");
//       setAllFailedOpen(true);
//     }}
//   >
//     All Failed Invoices
//   </button>
// </small>
          
//         </section>

//         <section className="cards">
//           <div className="card">
//             <span className="card-title">Queued</span>
//             <strong>{queuedCount}</strong>
//             <small>Waiting for delay</small>
//           </div>

//           <div className="card">
//             <span className="card-title">Processing</span>
//             <strong>{processingCount}</strong>
//             <small>Currently processing</small>
//           </div>

//           <div className="card">
//             <span className="card-title">Sent</span>
//             <strong>{sentCount}</strong>
//             <small>Successfully sent</small>
//           </div>

//           <div className="card danger-card">
//   <span className="card-title">Today's Failed</span>
// <strong>{todayFailedCount}</strong>
// <small>Failed today, excluding queued invoices</small>
// </div>
//         </section>

//         <section className="info-grid">
//           <div className="panel">
//             <h3>SAP Sync</h3>

//             <div className="info-row">
//               <span>Last Sync</span>
//               <strong>
//                 {formatDate(status?.lastSyncAt)}
//               </strong>
//             </div>

//             <div className="info-row">
//               <span>Records</span>
//               <strong>
//                 {status?.lastSyncResult?.rows ?? 0}
//               </strong>
//             </div>

//             <div className="info-row">
//               <span>Queued</span>
//               <strong>
//                 {status?.lastSyncResult?.queued ?? 0}
//               </strong>
//             </div>

//             <div className="info-row">
//               <span>Skipped</span>
//               <strong>
//                 {status?.lastSyncResult?.skipped ?? 0}
//               </strong>
//             </div>

//             <div className="info-row">
//               <span>Rejected</span>
//               <strong>
//                 {status?.lastSyncResult?.rejected ?? 0}
//               </strong>
//             </div>
//           </div>

//           <div className="panel">
//             <h3>Configuration</h3>

//             <div className="info-row">
//               <span>Queue Delay</span>
//               <strong>
//                 {status?.config?.delayMinutes ?? 45} minutes
//               </strong>
//             </div>

//             <div className="info-row">
//               <span>Validation Starts</span>
//               <strong>
//                 After {status?.config?.preparationDelayMinutes ?? 30} minutes
//               </strong>
//             </div>

//             <div className="info-row">
//               <span>Auto Sync</span>
//               <strong>
//                 {status?.config?.pollEnabled
//                   ? "Enabled"
//                   : "Disabled"}
//               </strong>
//             </div>


//             <div className="info-row">
//               <span>Profit Centers</span>
//               <strong>
//                 {status?.config?.allowedProfitCenters
//                   ?.length
//                   ? status.config.allowedProfitCenters.join(
//                       ", "
//                     )
//                   : "All"}
//               </strong>
//             </div>
//           </div>
//         </section>

//         <section className="panel table-panel">
//           <div className="panel-header">
//             <div>
//               <h3>Invoice Queue</h3>
//               <p>
//   SAP and PDF checks start after{" "}
//   {status?.config?.preparationDelayMinutes ?? 30} minutes; passing invoices
//   are sent after the {status?.config?.delayMinutes ?? 45}-minute wait. Only
//   today's SAP Posting Date is queued; unresolved invoices are skipped at midnight.
// </p>
//             </div>
//           </div>

//           {loading ? (
//             <div className="empty">
//               Loading queue...
//             </div>
//           ) : queue.length === 0 ? (
//             <div className="empty">
//               No invoices currently in queue.
//             </div>
//           ) : (
//             <div className="table-wrapper">
//               <table>
//                 <thead>
//                   <tr>
//                     <th>Invoice</th>
//                     <th>Accounting Doc</th>
//                       <th>Document Type</th>
//                       <th>SAP Check</th>
//                     <th>Company</th>
//                     <th>Profit Center</th>
//                     <th>Queued At</th>
//                     <th>Process After</th>
//                     <th>Status</th>
//                     <th>Attempts</th>
//                     <th>Action</th>
//                   </tr>
//                 </thead>

//                 <tbody>
//                   {queue.map((item) => (
//                     <tr key={item.id}>
//                       <td>
//                         <strong>
//                           {item.invoiceNo || "-"}
//                         </strong>
//                       </td>

//                       <td>
//                         {item.accountingDoc || "-"}

//                       </td>
//                       <td>
//   <strong>
//     {item.accountingDocumentType ||
//       item.preparedAccountingDocumentType ||
//       "-"}
//   </strong>
// </td>

//                       <td>
//                         {item.companyCode || "-"}
//                       </td>

//                       <td>
//                         {item.profitCenter || "-"}
//                       </td>

//                       <td>
//                         {formatDate(item.queuedAt)}
//                       </td>

//                       <td>
//                         {formatDate(item.processAfter)}
//                       </td>

//                       <td>
//                         <span
//                           className={getStatusClass(
//                             item.status
//                           )}
//                         >
//                           {item.status}
//                         </span>
//                         {item.status === "QUEUED" && (
//                           <small
//                             className={
//                               item.preparationError
//                                 ? "queue-preparation error"
//                                 : "queue-preparation"
//                             }
//                             title={
//                               item.preparationError || undefined
//                             }
//                           >
//                             {item.preparationError
//                               ? `Checks pending: ${item.preparationError}`
//                               : item.preparationStatus === "READY"
//                                 ? "Checks passed; waiting for send time"
//                                 : `Checks start after ${status?.config?.preparationDelayMinutes ?? 30} minutes`}
//                           </small>
//                         )}
//                       </td>

//                       <td>
//                         {item.attempts || 0}
//                       </td>

//                       <td>
//                         <button
//                           className="small-btn delete"
//                           onClick={() =>
//                             handleDelete(item.id)
//                           }
//                         >
//                           Delete
//                         </button>
//                       </td>
//                     </tr>
//                   ))}
//                 </tbody>
//               </table>
//             </div>
//           )}
//         </section>

//         <section className="panel table-panel">
//           <div className="panel-header">
//             <div>
//               <h3>Sent Invoices</h3>
//               <p>
//                 Invoices successfully sent to INEBURA with their required attachments.
//               </p>
//             </div>
//           </div>

//           {sent.length === 0 ? (
//             <div className="empty">
//               No invoices sent yet.
//             </div>
//           ) : (
//             <div className="table-wrapper">
//               <table>
//                 <thead>
//                   <tr>
//                     <th>Invoice</th>
//                     <th>Accounting Doc</th>
//                     <th>Document Type</th>
                    
//                     <th>PDF</th>
//                     <th>Key</th>
//                     <th>Sent At</th>
//                     <th>Status</th>
//                   </tr>
//                 </thead>

//                 <tbody>
//                   {sent.map((item) => (
//                     <tr key={item.key}>
//                       <td>
//                         {item.invoiceNo || "-"}
//                       </td>

//                       <td>
//                         {item.accountingDoc || "-"}
//                       </td>

//                       <td>
//                         {item.accountingDocumentType ||
//                           item.preparedAccountingDocumentType ||
//                           "-"}
//                       </td>

//                       <td>
//                         {item.signedPdfSent === true ? (
//                           <span style={{ color: "green", fontWeight: "bold" }}>✓</span>
//                         ) : (
//                           <span style={{ color: "red", fontWeight: "bold" }}>✗</span>
//                         )}
//                       </td>

//                       <td>
//                         <span className="key-text">
//                           {item.key || "-"}
//                         </span>
//                       </td>

//                       <td>
//                         {formatDate(item.sentAt)}
//                       </td>

//                       <td>
//                         <span className="status sent">
//                           SENT
//                         </span>
//                       </td>
//                     </tr>
//                   ))}
//                 </tbody>
//               </table>
//             </div>
//           )}
//         </section>

//         <section className="panel table-panel">
//           <div className="panel-header">
//             <div>
//               <h3>Already Exists in INEBURA</h3>
//               <p>
//                 INEBURA confirmed these client and invoice numbers already
//                 exist in Authorized Invoices. They are not retried.
//               </p>
//             </div>
//           </div>

//           {duplicates.length === 0 ? (
//             <div className="empty">
//               No duplicate invoices reported by INEBURA.
//             </div>
//           ) : (
//             <div className="table-wrapper">
//               <table>
//                 <thead>
//                   <tr>
//                     <th>Invoice</th>
//                     <th>Accounting Doc</th>
//                     <th>Document Type</th>
//                     <th>Profit Center</th>
//                     <th>INEBURA response</th>
//                     <th>Detected At</th>
//                     <th>Status</th>
//                   </tr>
//                 </thead>
//                 <tbody>
//                   {duplicates.map((item) => (
//                     <tr key={item.key}>
//                       <td>{item.invoiceNo || "-"}</td>
//                       <td>{item.accountingDoc || "-"}</td>
//                       <td>
//   {item.accountingDocumentType || item.documentType || "-"}
// </td>
//                       <td>{item.profitCenter || "-"}</td>
//                       <td>{item.error || "Invoice already exists in Authorized Invoices."}</td>
//                       <td>{formatDate(item.duplicateAt)}</td>
//                       <td>
//                         <span className="status processing">
//                           ALREADY EXISTS
//                         </span>
//                       </td>
//                     </tr>
//                   ))}
//                 </tbody>
//               </table>
//             </div>
//           )}
//         </section>

//         <section className="panel table-panel">
//           <div className="panel-header">
//             <div>
//               <div className="failed-heading-row">
//                 <h3>Failed Invoices</h3>
//                 <button
//                   type="button"
//                   className="invoice-search-toggle"
//                   aria-label={invoiceSearchOpen ? "Close invoice search" : "Search invoice number"}
//                   title="Search invoice number"
//                   aria-expanded={invoiceSearchOpen}
//                   onClick={() => {
//                     if (invoiceSearchOpen) {
//                       clearInvoiceSearch();
//                     } else {
//                       setInvoiceSearchOpen(true);
//                     }
//                   }}
//                 >
//                   <svg
//                     viewBox="0 0 24 24"
//                     aria-hidden="true"
//                     focusable="false"
//                   >
//                     <circle cx="10.8" cy="10.8" r="6.8" />
//                     <path d="m16 16 5 5" />
//                   </svg>
//                 </button>
//               </div>
//               <p>
//                 Invoices that failed validation or
//                 communication.
//               </p>
//             </div>
//             {invoiceSearchOpen && (
//               <div className="invoice-search-controls">
//                 <input
//                   type="search"
//                   value={invoiceSearchInput}
//                 placeholder="Enter Invoice Number only"
//                   aria-label="Search invoice number"
//                   onChange={(event) => setInvoiceSearchInput(event.target.value)}
//                   onKeyDown={(event) => {
//                     if (event.key === "Enter") {
//                       event.preventDefault();
//                       handleInvoiceSearch();
//                     }
//                   }}
//                 />
//                 <button
//                   type="button"
//                   className="small-btn retry"
//                   onClick={handleInvoiceSearch}
//                   disabled={invoiceSearchLoading}
//                 >
//                   {invoiceSearchLoading ? "Searching..." : "Search"}
//                 </button>
//                 <button
//                   type="button"
//                   className="small-btn invoice-search-clear"
//                   onClick={clearInvoiceSearch}
//                 >
//                   Clear
//                 </button>
//               </div>
//             )}
//           </div>

//           {invoiceSearchOpen && (
//             <div className="invoice-search-results" aria-live="polite">
//               {invoiceSearchError && (
//                 <div className="alert error-alert">{invoiceSearchError}</div>
//               )}
//               {!invoiceSearchPerformed && !invoiceSearchError && (
//                 <p className="invoice-search-empty">
//                   Search for an exact or partial invoice number across available integration records.
//                 </p>
//               )}
//               {invoiceSearchPerformed && !invoiceSearchError && !invoiceSearchLoading && (
//                 invoiceSearchResults.length === 0 ? (
//                  <p className="invoice-search-empty invoice-search-empty--not-found">
//                     No matching invoice found. Please enter a valid Invoice Number only.
//                     Accounting Document numbers cannot be used for this search.
//                   </p>
//                 ) : (
//                   <>
//                     <p className="invoice-search-summary">
//                       {invoiceSearchResults.length} match(es) for “{invoiceSearchQuery}”
//                     </p>
//                     <div className="table-wrapper invoice-search-table">
//                       <table>
//                         <thead>
//                           <tr>
//                             <th>Invoice</th>
//                             <th>Accounting Doc</th>
//                             <th>SAP Posting Date</th>
//                             <th>Customer Code</th>
//                             <th>Client</th>
//                             <th>Profit Center</th>
//                             <th>Status</th>
//                             <th>Message / Error</th>
//                             <th>Retry Count</th>
//                             <th>Last Retry Date</th>
//                             <th>Last Retry Status</th>
//                             <th>Sent / Duplicate / Queue Date</th>
//                           </tr>
//                         </thead>
//                         <tbody>
//                           {invoiceSearchResults.map((item) => (
//                             <tr key={item.key}>
//                               <td>{item.invoiceNo || "-"}</td>
//                               <td>{item.accountingDoc || "-"}</td>
//                               <td>
//                                 {getSAPPostingDate(item)
//                                   ? formatHistoryExportDate(getSAPPostingDate(item))
//                                   : "-"}
//                               </td>
//                               <td>{item.customerCode || "-"}</td>
//                               <td>{item.client || "-"}</td>
//                               <td>{item.profitCenter || "-"}</td>
//                               <td>
//   <span className={getStatusClass(item.status)}>
//     {item.status === "DUPLICATE"
//       ? "ALREADY EXISTS IN INEBURA"
//       : item.status}
//   </span>
// </td>
//                               <td
//                                 className={`error-cell invoice-search-message invoice-search-message--${String(
//                                   item.status || "unknown"
//                                 ).toLowerCase()}`}
//                               >
//                                 {item.message || "-"}
//                               </td>
//                               <td>{item.retryCount ?? 0}</td>
//                               <td>{formatDate(item.lastRetryDate)}</td>
//                               <td>{item.lastRetryStatus || "-"}</td>
//                               <td>
//                                 {formatDate(
//                                   item.sentAt ||
//                                     item.duplicateAt ||
//                                     item.queuedAt ||
//                                     item.updatedAt
//                                 )}
//                               </td>
//                             </tr>
//                           ))}
//                         </tbody>
//                       </table>
//                     </div>
//                   </>
//                 )
//               )}
//             </div>
//           )}

//           {failed.length === 0 ? (
//             <div className="empty">
//               No failed invoices.
//             </div>
//           ) : (
//             <div className="table-wrapper">
//               <table>
//                 <thead>
//                   <tr>
//                     <th>SAP Posting Date</th>
//                     <th>Invoice</th>
//                     <th>Accounting Doc</th>
//                     <th>Document Type</th>
//                     <th>Customer Code</th>
//                     <th>Client</th>
//                     <th>Profit Center</th>
//                     <th>Status</th>
//                     <th>Error Message</th>
//                     <th>Failed At</th>
//                     <th>Retry Count</th>
//                     <th>Last Retry Date</th>
//                     <th>Last Retry Status</th>
//                     <th>Last Retry Error</th>
//                     <th>Action</th>
//                   </tr>
//                 </thead>

//                 <tbody>
//                   {failed.map((item) => (
//                     <tr key={item.key || item.id}>
//                       <td>
//                         {getSAPPostingDate(item)
//                           ? formatHistoryExportDate(getSAPPostingDate(item))
//                           : "-"}
//                       </td>
//                       <td>
//                         {item.invoiceNo || "-"}
//                       </td>

//                       <td>
//                         {item.accountingDoc || "-"}
//                       </td>

//                       <td>
//                         {item.accountingDocumentType ||
//                           item.preparedAccountingDocumentType ||
//                           "-"}
//                       </td>

//                       <td>{item.customerCode || "-"}</td>
//                       <td>{item.client || "-"}</td>

//                       <td>
//                         {item.profitCenter || "-"}
//                       </td>

//                       <td>{item.status || "FAILED"}</td>

//                       <td className="error-cell">
//                         {item.error || "Unknown error"}
//                       </td>

//                       <td>{formatDate(item.failedAt)}</td>

//                       <td>{item.retryCount || 0}</td>

//                       <td>
//                         {formatDate(item.lastRetryDate)}
//                       </td>

//                       <td>{item.lastRetryStatus || "-"}</td>
//                       <td className="error-cell">
//                         {item.lastRetryError || "-"}
//                       </td>

//                       <td>
//                         <button
//                           className="small-btn retry"
//                           disabled={
//                             retryIsRunning || !item.key || item.retryBlocked
//                           }
//                           onClick={() =>
//                             handleRetry(item.key)
//                           }
//                         >
//                           {item.retryBlocked ? "Needs Review" : "Retry"}
//                         </button>
//                       </td>
//                     </tr>
//                   ))}
//                 </tbody>
//               </table>
//             </div>
//           )}
//         </section>
//       </main>

//       {/* historyOpen Invoice Monitor */}

//       {historyOpen && (
//         <div
//           className="history-backdrop"
//           onMouseDown={(event) => {
//             if (event.target === event.currentTarget) {
//               setHistoryOpen(false);
//             }
//           }}
//         >
//           <section
//             className="history-modal"
//             role="dialog"
//             aria-modal="true"
//             aria-labelledby="history-title"
//           >
//             <header className="history-modal-header">
//               <div>
//                 <span className="history-eyebrow">INTEGRATION REPORT</span>
//                 <h2 id="history-title">Daily Invoice History</h2>
//                 <p>Counts are based on invoices recorded by this integration.</p>
//               </div>
//               <button
//                 type="button"
//                 className="small-btn"
//                 onClick={() => setHistoryOpen(false)}
//                 aria-label="Close daily invoice history"
//               >
//                 Close
//               </button>
//             </header>

//             <div className="history-modal-content">
//             <div className="history-controls">
//               <label htmlFor="history-date">SAP created date</label>
//               <input
//                 id="history-date"
//                 type="date"
//                 value={historyDate}
//                 max={getYesterdayInIndia()}
//                 onChange={(event) => setHistoryDate(event.target.value)}
//               />
//               <button
//                 type="button"
//                 className="btn refresh"
//                 disabled={historyLoading || !historyDate}
//                 onClick={() => loadHistory(historyDate)}
//               >
//                 {historyLoading ? "Loading..." : "Show"}
//               </button>
//             </div>

//             {historyError && (
//               <div className="alert error-alert">{historyError}</div>
//             )}

//             {historyData && (
//               <>
//                 <p className="history-note">
//                   {historyData.source} by SAP document creation date for{" "}
//                   <strong>{historyData.date}</strong>. “Created” means unique
//                   invoices discovered and retained in integration history.
//                 </p>
//                 <div className="history-summary" aria-label="Filter invoice history by status">
//                   <button
//                     type="button"
//                     className={`history-summary-card history-summary-card--all${historyFilter === "ALL" ? " active" : ""}`}
//                     aria-pressed={historyFilter === "ALL"}
//                     onClick={() => setHistoryFilter("ALL")}
//                   >
//                     <span>Created / tracked</span>
//                     <strong>{historyData.created}</strong>
//                     <small>Show all</small>
//                   </button>
//                   <button
//                     type="button"
//                     className={`history-summary-card history-summary-card--sent${historyFilter === "SENT" ? " active" : ""}`}
//                     aria-pressed={historyFilter === "SENT"}
//                     onClick={() => setHistoryFilter("SENT")}
//                   >
//                     <span>Sent</span>
//                     <strong>{historyData.sent}</strong>
//                     <small>Show sent only</small>
//                   </button>
//                   <button
//                     type="button"
//                     className={`history-summary-card history-summary-card--failed${historyFilter === "FAILED" ? " active" : ""}`}
//                     aria-pressed={historyFilter === "FAILED"}
//                     onClick={() => setHistoryFilter("FAILED")}
//                   >
//                     <span>Failed</span>
//                     <strong>{historyData.failed}</strong>
//                     <small>Show failed only</small>
//                   </button>
//                   <button
//                     type="button"
//                     className={`history-summary-card history-summary-card--queued${historyFilter === "QUEUED" ? " active" : ""}`}
//                     aria-pressed={historyFilter === "QUEUED"}
//                     onClick={() => setHistoryFilter("QUEUED")}
//                   >
//                     <span>Still queued</span>
//                     <strong>{historyData.queued}</strong>
//                     <small>Show queued only</small>
//                   </button>
//                   <button
//                     type="button"
//                     className={`history-summary-card history-summary-card--other${historyFilter === "OTHER" ? " active" : ""}`}
//                     aria-pressed={historyFilter === "OTHER"}
//                     onClick={() => setHistoryFilter("OTHER")}
//                   >
//                     <span>Other / skipped</span>
//                     <strong>{historyData.other}</strong>
//                     <small>Show other only</small>
//                   </button>
//                 </div>

//                 <p className="history-filter-label">
//                   Showing {filteredHistoryInvoices.length}{" "}
//                   {historyFilter === "ALL"
//                     ? "tracked"
//                     : historyFilter.toLowerCase()}{" "}
//                   invoice(s)
//                 </p>
//                 <div className="history-table-toolbar">
//                   <span>
//                     Download the complete filtered list (
//                     {filteredHistoryInvoices.length} invoice(s))
//                   </span>
//                   <button
//                     type="button"
//                     className="btn refresh"
//                     disabled={filteredHistoryInvoices.length === 0}
//                     onClick={downloadHistoryCsv}
//                   >
//                     Download CSV
//                   </button>
//                 </div>
//                 <div className="history-table-wrapper">
//                   <table>
//                     <thead>
//                       <tr>
//                         <th>Invoice</th>
//                         <th>Accounting Doc</th>
//                         <th>Type</th>
//                         <th>Signed PDF</th>
//                         <th>Status</th>
//                         <th>Error</th>
//                       </tr>
//                     </thead>
//                     <tbody>
//                       {filteredHistoryInvoices.map((invoice) => (
//                         <tr key={invoice.key}>
//                           <td>{invoice.invoiceNo || "-"}</td>
//                           <td>{invoice.accountingDoc || "-"}</td>
//                           <td>{invoice.accountingDocumentType || "-"}</td>
//                           <td>
//                             {invoice.signedPdfSent === null ||
//                             invoice.signedPdfSent === undefined
//                               ? "-"
//                               : invoice.signedPdfSent
//                                 ? "Yes"
//                                 : "No"}
//                           </td>
//                           <td>{invoice.status}</td>
//                           <td className={invoice.error ? "error-cell" : ""}>
//                             {invoice.error || "-"}
//                           </td>
//                         </tr>
//                       ))}
//                     </tbody>
//                   </table>
//                   {filteredHistoryInvoices.length === 0 && (
//                     <div className="empty">
//                       {historyFilter === "ALL"
//                         ? "No tracked invoices for this date."
//                         : `No ${historyFilter.toLowerCase()} invoices for this date.`}
//                     </div>
//                   )}
//                 </div>
//               </>
//             )}
//             </div>
//           </section>
//         </div>
//       )}

//       {/* Missing Invoice Monitor */}

// {missingMonitorOpen && (
//   <div
//     className="history-backdrop"
//     onMouseDown={(event) => {
//       if (event.target === event.currentTarget) {
//         setMissingMonitorOpen(false);
//       }
//     }}
//   >
//     <section
//       className="history-modal"
//       role="dialog"
//       aria-modal="true"
//       aria-labelledby="missing-monitor-title"
//     >
//       <header className="history-modal-header">
//         <div>
//           <span className="history-eyebrow">SAP / CBO COMPARISON</span>
//           <h2 id="missing-monitor-title">Missing Invoice Monitor</h2>
//           <p>Daily automatic missing-invoice comparison report.</p>
//         </div>

//         <button
//           type="button"
//           className="small-btn"
//           onClick={() => setMissingMonitorOpen(false)}
//         >
//           Close
//         </button>
//       </header>

//       <div className="history-modal-content">
//         <div className="history-controls">
//           <label htmlFor="missing-monitor-date">Report date</label>

//           <input
//             id="missing-monitor-date"
//             type="date"
//             value={missingMonitorDate}
//             onChange={(event) => {
//               const date = event.target.value;
//               setMissingMonitorDate(date);
//               loadMissingMonitor(date);
//             }}
//           />

//           <button
//             className="btn secondary"
//             onClick={() => loadMissingMonitor(missingMonitorDate)}
//             disabled={missingMonitorLoading}
//           >
//             Refresh Report
//           </button>
//         </div>

//         {missingMonitorLoading && <p>Loading report...</p>}

//         {missingMonitorError && (
//           <div className="alert error-alert">
//             {missingMonitorError}
//           </div>
//         )}

//         {missingMonitorData && (
//           <>
//             <div className="cards">
//               <div className="card">
//                 <span className="card-title">SAP Invoices</span>
//                 <strong>{missingMonitorData.totalSapInvoices ?? 0}</strong>
//               </div>

//               <div className="card">
//                 <span className="card-title">CBO Matched</span>
//                 <strong>{missingMonitorData.matchedCount ?? 0}</strong>
//               </div>

//               <div className="card">
//                 <span className="card-title">Missing</span>
//                 <strong>{missingMonitorData.missingCount ?? 0}</strong>
//               </div>

//               <div className="card">
//                 <span className="card-title">Sent</span>
//                 <strong>{missingMonitorData.sentCount ?? 0}</strong>
//               </div>

//               <div className="card">
//                 <span className="card-title">Failed</span>
//                 <strong>{missingMonitorData.failedCount ?? 0}</strong>
//               </div>
//             </div>

//             <h3>Automatic Execution Details</h3>

//             <p>
//               12:00 AM run:{" "}
//               {missingMonitorData.midnightRun?.status || "Not run"}
//             </p>

//             <p>
//               12:00 PM run:{" "}
//               {missingMonitorData.noonRun?.status || "Not run"} 
//             </p>
//           </>
//         )}
//       </div>
//     </section>
//   </div>
// )}

// {/* Manual Reconciliation */}
//       {manualReconciliationOpen && (
//         <div
//           className="history-backdrop"
//           onMouseDown={(event) => {
//             if (event.target === event.currentTarget) {
//               setManualReconciliationOpen(false);
//             }
//           }}
//         >
//           <section
//             className="history-modal manual-reconciliation-modal"
//             role="dialog"
//             aria-modal="true"
//             aria-labelledby="manual-reconciliation-title"
//           >
//             <header className="history-modal-header">
//               <div>
//                 <span className="history-eyebrow">HISTORICAL INVOICE TOOL</span>
//                 <h2 id="manual-reconciliation-title">
//                   Check &amp; Push All Invoices
//                 </h2>
//                 <p>Review historical SAP invoices for company code 1000 before sending anything to INEBURA.</p>
//               </div>
//               <button
//                 type="button"
//                 className="small-btn"
//                 onClick={() => setManualReconciliationOpen(false)}
//               >
//                 Close
//               </button>
//             </header>

//             <div className="history-modal-content manual-reconciliation-content">
//               {manualError && (
//                 <div className="alert error-alert" role="alert">
//                   {manualError}
//                 </div>
//               )}

//               <form className="manual-reconciliation-form" onSubmit={handleManualCheck}>
//                 <label>
//                   From Date
//                   <input
//                     type="date"
//                     value={manualFromDate}
//                     max={manualToDate || undefined}
//                     required
//                     onChange={(event) => {
//                       setManualFromDate(event.target.value);
//                       setManualCheckResult(null);
//                       setManualPreviewOpen(false);
//                     }}
//                   />
//                 </label>
//                 <label>
//                   To Date
//                   <input
//                     type="date"
//                     value={manualToDate}
//                     min={manualFromDate || undefined}
//                     required
//                     onChange={(event) => {
//                       setManualToDate(event.target.value);
//                       setManualCheckResult(null);
//                       setManualPreviewOpen(false);
//                     }}
//                   />
//                 </label>
//                 <fieldset className="manual-document-types">
//                   <legend>Document types</legend>
//                   {["RV", "DZ", "DR", "DG"].map((documentType) => (
//                     <label key={documentType}>
//                       <input
//                         type="checkbox"
//                         checked={manualDocumentTypes.includes(documentType)}
//                         onChange={() => toggleManualDocumentType(documentType)}
//                       />
//                       {documentType}
//                     </label>
//                   ))}
//                 </fieldset>
//                 <button
//                   type="submit"
//                   className="btn primary"
//                   disabled={
//                     manualCheckLoading ||
//                     manualDocumentTypes.length === 0 ||
//                     manualProgress?.progress?.status === "RUNNING"
//                   }
//                 >
//                   {manualCheckLoading ? "Checking SAP..." : "Check Invoices"}
//                 </button>
//               </form>

//               {manualCheckResult && (
//                 <section className="manual-check-results" aria-live="polite">
//                   <h3>
//                     SAP check results{" "}
//                     <small>
//                       {manualCheckResult.fromDate} to {manualCheckResult.toDate}
//                     </small>
//                   </h3>
//                   <div className="manual-result-grid">
//                     <div><span>Total SAP invoices</span><strong>{manualCheckResult.totalSapInvoicesFound}</strong></div>
//                     <div><span>Already Sent</span><strong>{manualCheckResult.alreadySentCount}</strong></div>
//                     <div><span>Missing in INEBURA</span><strong>{manualCheckResult.missingCount}</strong></div>
//                     <div><span>RV invoices</span><strong>{manualCheckResult.typeCounts.RV}</strong></div>
//                     <div><span>DZ invoices</span><strong>{manualCheckResult.typeCounts.DZ}</strong></div>
//                     <div><span>DR invoices</span><strong>{manualCheckResult.typeCounts.DR}</strong></div>
//                     <div>
//   <span>DG credit notes</span>
//   <strong>{manualCheckResult.typeCounts.DG || 0}</strong>
// </div>
//                   </div>
//                   {(manualCheckResult.duplicateCount > 0 ||
//                     manualCheckResult.queuedCount > 0 ||
//                     manualCheckResult.alreadyFailedCount > 0) && (
//                    <p className="manual-check-note">
//   <span style={{ color: "#64748b" }}>
//     Not included as missing:{" "}
//   </span>

//   <span style={{ color: "#b45309", fontWeight: 700 }}>
//     {manualCheckResult.duplicateCount} known INEBURA duplicate(s)
//   </span>

//   <span style={{ color: "#64748b" }}>
//     ,{" "}
//   </span>

//   <span style={{ color: "#2563eb", fontWeight: 700 }}>
//     {manualCheckResult.queuedCount} invoice(s) already in the automatic queue
//   </span>

//   <span style={{ color: "#64748b" }}>
//     , and{" "}
//   </span>

//   <span style={{ color: "#dc2626", fontWeight: 700 }}>
//     {manualCheckResult.alreadyFailedCount} invoice(s) already in Failed Invoices
//   </span>

//   <span style={{ color: "#64748b" }}>
//     .
//   </span>
// </p>
//                   )}
//                   {manualCheckResult.missingCount > 0 && (
//                     <div className="manual-action-row">
//                       <button
//                         type="button"
//                         className="btn secondary"
//                         onClick={() => setManualPreviewOpen((open) => !open)}
//                       >
//                         {manualPreviewOpen ? "Hide Missing Invoices" : "Preview Missing Invoices"}
//                       </button>
//                       <button
//                         type="button"
//                         className="btn primary"
//                         onClick={handleManualStart}
//                         disabled={
//                           !manualPreviewOpen ||
//                           manualStarting ||
//                           manualProgress?.progress?.status === "RUNNING"
//                         }
//                       >
//                         {manualStarting ? "Starting..." : "Confirm & Start Push"}
//                       </button>
//                     </div>
//                   )}

//                   {manualPreviewOpen && (
//                     <div className="history-table-wrapper manual-preview-table">
//                       <table>
//                         <thead>
//                           <tr>
//                             <th>Invoice Number</th>
//                             <th>Accounting Document</th>
//                             <th>Document Type</th>
//                             <th>Posting Date</th>
//                             <th>Customer Number</th>
//                             <th>Amount</th>
//                             <th>Profit Center</th>
//                             <th>PDF Status</th>
//                           </tr>
//                         </thead>
//                         <tbody>
//                           {manualCheckResult.missingInvoices.map((invoice) => (
//                             <tr key={invoice.key}>
//                               <td>{invoice.invoiceNo || "-"}</td>
//                               <td>{invoice.accountingDoc || "-"}</td>
//                               <td>{invoice.documentType || "-"}</td>
//                               <td>{formatHistoryExportDate(invoice.postingDate) || "-"}</td>
//                               <td>{invoice.customer || "-"}</td>
//                               <td>{invoice.amount === "" ? "-" : invoice.amount}</td>
//                               <td>{invoice.profitCenter || "-"}</td>
//                               <td>{invoice.pdfStatus}</td>
//                             </tr>
//                           ))}
//                         </tbody>
//                       </table>
//                     </div>
//                   )}
//                 </section>
//               )}

//               {manualProgress?.progress && (
//                 <section className="manual-progress-section" aria-live="polite">
//                   <h3>
//                     {manualProgress.progress.status === "RUNNING"
//                       ? "Manual push in progress"
//                       : "Manual push results"}
//                   </h3>
//                   <div className="manual-result-grid">
//                     <div><span>Total invoices</span><strong>{manualProgress.progress.total}</strong></div>
//                     <div><span>Processing</span><strong>{manualProgress.progress.processing}</strong></div>
//                     <div><span>Successfully Sent</span><strong>{manualProgress.progress.succeeded}</strong></div>
//                     <div><span>Skipped</span><strong>{manualProgress.progress.skipped}</strong></div>
//                     <div><span>Failed</span><strong>{manualProgress.progress.failed}</strong></div>
//                   </div>
//                   {manualProgress.progress.status === "RUNNING" && (
//                     <>
//                       <p className="manual-current-invoice">
//                         Current invoice: {manualProgress.progress.currentInvoice || "Preparing next invoice"}
//                       </p>
//                       <progress
//                         className="manual-progress-bar"
//                         value={manualProgress.progress.processed}
//                         max={manualProgress.progress.total || 1}
//                       />
//                     </>
//                   )}
//                   {manualProgress.progress.status !== "RUNNING" && (
//                     <p className="manual-completion-message">
//                       Process {manualProgress.progress.status.toLowerCase()} at{" "}
//                       {manualProgress.progress.completedAt
//                         ? formatDate(manualProgress.progress.completedAt)
//                         : "—"}. Automatic invoice processing was not changed.
//                     </p>
//                   )}
//                   {manualProgress.failedInvoices?.length > 0 && (
//                     <>
//                       <h4>Failed invoices</h4>
//                       <div className="history-table-wrapper manual-preview-table">
//                         <table>
//                           <thead>
//                             <tr>
//                               <th>Invoice Number</th>
//                               <th>Accounting Document</th>
//                               <th>Type</th>
//                               <th>Posting Date</th>
//                               <th>Error</th>
//                             </tr>
//                           </thead>
//                           <tbody>
//                             {manualProgress.failedInvoices.map((invoice) => (
//                               <tr key={`${invoice.key}-${invoice.error}`}>
//                                 <td>{invoice.invoiceNo || "-"}</td>
//                                 <td>{invoice.accountingDoc || "-"}</td>
//                                 <td>{invoice.documentType || "-"}</td>
//                                 <td>{formatHistoryExportDate(invoice.postingDate) || "-"}</td>
//                                 <td className="error-cell">{invoice.error}</td>
//                               </tr>
//                             ))}
//                           </tbody>
//                         </table>
//                       </div>
//                       <button
//                         type="button"
//                         className="btn primary manual-retry-button"
//                         onClick={handleManualRetry}
//                         disabled={
//                           manualRetrying ||
//                           manualProgress.progress.status === "RUNNING" ||
//                           retryIsRunning
//                         }
//                       >
//                         {manualRetrying ? "Starting retry..." : "Retry Failed Invoices"}
//                       </button>
//                     </>
//                   )}
//                 </section>
//               )}
//             </div>
//           </section>
//         </div>
//       )}

//       {allFailedOpen && (
//   <div
//     className="history-backdrop"
//     onMouseDown={(event) => {
//       if (event.target === event.currentTarget) {
//         setAllFailedOpen(false);
//       }
//     }}
//   >
//     <section
//       className="history-modal all-failed-modal"
//       role="dialog"
//       aria-modal="true"
//       aria-labelledby="all-failed-title"
//     >
//       <header className="history-modal-header">
//         <div>
//           <span className="history-eyebrow">INTEGRATION REPORT</span>
//           <h2 id="all-failed-title">All Failed Invoices</h2>
//           <p>
//   All-time integration report. Invoices are separated into Sent,
//   Failed, and Skipped based on their current report status.
// </p>
//         </div>

//         <button
//           type="button"
//           className="small-btn"
//           onClick={() => setAllFailedOpen(false)}
//         >
//           Close
//         </button>
//       </header>

//       <div className="history-modal-content">
//         <div
//           className="history-summary all-failed-summary"
//           aria-label="Filter invoices by delivery status"
//         >
//           {[
//             ["SENT", "Successfully Sent", "Successful", "sent"],
//             ["FAILED", "Failed", "Failed invoices", "failed"],
//             ["SKIPPED", "Skipped", "Skipped invoices", "other"],
//           ].map(([filter, title, description, variant]) => (
//             <button
//               key={filter}
//               type="button"
//               className={`history-summary-card history-summary-card--${variant}${allFailedFilter === filter ? " active" : ""}`}
//               aria-pressed={allFailedFilter === filter}
//               onClick={() => setAllFailedFilter(filter)}
//             >
//               <span>{title}</span>
//               <strong>{allFailedReportCounts[filter]}</strong>
//               <small>{description}</small>
//             </button>
//           ))}
//         </div>

//         <p className="history-filter-label">
//           Showing {filteredAllFailedItems.length}{" "}
//           {allFailedFilter.toLowerCase()} invoice(s)
//         </p>

//         {filteredAllFailedItems.length === 0 ? (
//           <div className="history-table-wrapper">
//             <div className="empty">
//               No {allFailedFilter.toLowerCase()} invoices.
//             </div>
//           </div>
//         ) : (
//           <div className="history-table-wrapper">
//             <table>
//               <thead>
//                 <tr>
//                   <th>SAP Posting Date</th>
//                   <th>Invoice</th>
//                   <th>Accounting Doc</th>
//                   <th>Document Type</th>
//                   <th>Customer Code</th>
//                   <th>Client</th>
//                   <th>Profit Center</th>
//                   <th>Status</th>
//                   <th>Error Message</th>
//                   <th>Failed At</th>
//                   <th>Retry Count</th>
//                   <th>Last Retry</th>
//                 </tr>
//               </thead>

//               <tbody>
//                 {filteredAllFailedItems.map((item) => (
//                   <tr key={item.key || item.id}>
//                     <td>
//                       {getSAPPostingDate(item)
//                         ? formatHistoryExportDate(getSAPPostingDate(item))
//                         : "-"}
//                     </td>
//                     <td>{item.invoiceNo || "-"}</td>
//                     <td>{item.accountingDoc || "-"}</td>
//                     <td>{item.accountingDocumentType || "-"}</td>
//                     <td>{item.customerCode || "-"}</td>
//                     <td>{item.client || "-"}</td>
//                     <td>{item.profitCenter || "-"}</td>
//                     <td>{item.reportStatus}</td>
//                     <td className="error-cell">
//                       {item.reportStatus === "SENT"
//                         ? "-"
//                         : item.error || item.lastRetryError || "Unknown error"}
//                     </td>
//                     <td>
//                       {item.failedAt ? formatDate(item.failedAt) : "-"}
//                     </td>
//                     <td>{item.retryCount || 0}</td>
//                     <td>
//                       {item.lastRetryDate
//                         ? formatDate(item.lastRetryDate)
//                         : "-"}
//                     </td>
//                   </tr>
//                 ))}
//               </tbody>
//             </table>
//           </div>
//         )}
//       </div>
//     </section>
//   </div>
// )}

//       {showRetryAllModal && (
//         <div className="retry-modal-backdrop" role="presentation">
//           <div
//             className="retry-modal"
//             role="dialog"
//             aria-modal="true"
//             aria-labelledby="retry-all-modal-title"
//           >
//             <h3 id="retry-all-modal-title">Retry All Failed Invoices</h3>
//             <p>Do you want to retry all failed invoices from all dates?</p>
//             <div className="retry-modal-actions">
//               <button
//                 className="btn btn-danger"
//                 onClick={() => {
//                   setShowRetryAllModal(false);
//                   handleRetryAllFailed();
//                 }}
//               >
//                 OK
//               </button>
//               <button
//                 className="btn btn-secondary"
//                 onClick={() => setShowRetryAllModal(false)}
//               >
//                 Cancel
//               </button>
//             </div>
//           </div>
//         </div>
//       )}

//       <footer>
//         SAP → INEBURA Automation
//       </footer>
//     </div>
//   );
// }

// export default App;
 





import { useCallback, useEffect, useRef, useState } from "react";
import axios from "axios";
import "./App.css";
import { API_URL } from "./config";


const API_BASE_URL =
  API_URL 

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60000,
});

function getYesterdayInIndia() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const values = {};

  for (const part of parts) {
    if (part.type !== "literal") {
      values[part.type] = part.value;
    }
  }

  return new Date(
    Date.UTC(
      Number(values.year),
      Number(values.month) - 1,
      Number(values.day) - 1
    )
  ).toISOString().slice(0, 10);
}

function formatHistoryExportDate(value) {
  if (!value) {
    return "";
  }

  const sapDateMatch = String(value).match(/^\/Date\((-?\d+)(?:[+-]\d+)?\)\/$/);
  let date;

  if (sapDateMatch) {
    date = new Date(Number(sapDateMatch[1]));
  } else {
    const dateOnlyMatch = String(value).match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (dateOnlyMatch) {
      return `${dateOnlyMatch[3]}-${dateOnlyMatch[2]}-${dateOnlyMatch[1]}`;
    }

    date = new Date(value);
  }

  if (Number.isNaN(date.getTime())) {
    return String(value);
  }

  const day = String(date.getUTCDate()).padStart(2, "0");
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const year = date.getUTCFullYear();

  return `${day}-${month}-${year}`;
}

function getSAPPostingDate(item) {
  return (
    item.sapPostingDate ||
    item.preparedPostingDate ||
    item.sapCreatedDate ||
    item.sapCreationDate ||
    item.preparedCreationDate ||
    ""
  );
}

function InvoiceNumberLabel({ item }) {
  const isMissingInvoice = Boolean(
    item?.isMissingInvoice ||
      item?.source === "MISSING_INVOICE_AUTO" ||
      item?.createdFrom === "MISSING_INVOICE_AUTOMATION" ||
      item?.missingInvoiceFlag
  );

  return (
    <>
      {isMissingInvoice && (
        <span
          aria-label="Missing invoice"
          title="Missing invoice from automatic SAP/CBO scan"
          style={{
            color: "#7c3aed",
            fontSize: "0.8em",
            marginRight: 6,
            verticalAlign: "middle",
          }}
        >
          ●
        </span>
      )}
      {item?.invoiceNo || "-"}
    </>
  );
}

function App() {
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [currentTime, setCurrentTime] = useState(() => new Date());
  const [historyOpen, setHistoryOpen] = useState(false);

  const [allFailedOpen, setAllFailedOpen] = useState(false);
  const [allFailedFilter, setAllFailedFilter] = useState("FAILED");

  const [historyDate, setHistoryDate] = useState(getYesterdayInIndia);
  const [historyData, setHistoryData] = useState(null);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState("");
  const [historyFilter, setHistoryFilter] = useState("ALL");
  // 
  // Missing Invoice Monitor
const [missingMonitorOpen, setMissingMonitorOpen] = useState(false);
const [missingMonitorDate, setMissingMonitorDate] = useState(
  getYesterdayInIndia()
);
const [missingMonitorData, setMissingMonitorData] = useState(null);
const [missingMonitorLoading, setMissingMonitorLoading] = useState(false);
const [missingMonitorError, setMissingMonitorError] = useState("");
//
  const [retryStarting, setRetryStarting] = useState(false);
  const [invoiceSearchOpen, setInvoiceSearchOpen] = useState(false);
  const [invoiceSearchInput, setInvoiceSearchInput] = useState("");
  const [invoiceSearchQuery, setInvoiceSearchQuery] = useState("");
  const [invoiceSearchResults, setInvoiceSearchResults] = useState([]);
  const [invoiceSearchLoading, setInvoiceSearchLoading] = useState(false);
  const [invoiceSearchError, setInvoiceSearchError] = useState("");
  const [invoiceSearchPerformed, setInvoiceSearchPerformed] = useState(false);
  const [manualReconciliationOpen, setManualReconciliationOpen] = useState(false);
  const [manualFromDate, setManualFromDate] = useState("");
  const [manualToDate, setManualToDate] = useState("");
  const [manualDocumentTypes, setManualDocumentTypes] =
  useState(["RV", "DZ", "DR", "DG"]);
  const [manualCheckResult, setManualCheckResult] = useState(null);
  const [manualCheckLoading, setManualCheckLoading] = useState(false);
  const [manualPreviewOpen, setManualPreviewOpen] = useState(false);
  const [manualError, setManualError] = useState("");
  const [manualProgress, setManualProgress] = useState(null);
  const [manualStarting, setManualStarting] = useState(false);
  const [manualRetrying, setManualRetrying] = useState(false);



  const messageTimerRef = useRef(null);

  const loadStatus = useCallback(async () => {
    try {
      const response = await api.get("/api/status");
      setStatus(response.data);
      setError("");
    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.error ||
          "Unable to connect to SAP-INEBURA backend."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStatus();

    const timer = setInterval(() => {
      loadStatus();
    }, 15000);

    return () => clearInterval(timer);
  }, [loadStatus]);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const handleSync = async () => {
    try {
      setSyncing(true);
      setMessage("");
      setError("");

      const response = await api.post("/api/sync");

      const successMessage = `SAP sync completed. ${
  response.data?.result?.queued ?? 0
} invoice(s) queued.`;

setMessage(successMessage);

clearTimeout(messageTimerRef.current);

messageTimerRef.current = setTimeout(() => {
  setMessage("");
}, 10000);

      await loadStatus();
    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.error ||
          "SAP synchronization failed."
      );
    } finally {
      setSyncing(false);
    }
  };

  const handleProcessNow = async () => {
    try {
      setProcessing(true);
      setMessage("");
      setError("");

      await api.post("/api/process-now");

      setMessage("Due queue items processed.");

clearTimeout(messageTimerRef.current);

messageTimerRef.current = setTimeout(() => {
  setMessage("");
}, 10000);

      await loadStatus();
    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.error ||
          "Queue processing failed."
      );
    } finally {
      setProcessing(false);
    }
  };

  const handleRetry = async (key) => {
    try {
      setMessage("");
      setError("");

      const response = await api.post("/api/retry-failed", {
        keys: [key],
      });
      setMessage(`Retry started for ${response.data.total} failed invoice(s).`);
      await loadStatus();
    } catch (err) {
      console.error(err);
      await loadStatus();
      setError(
        err.response?.data?.error ||
          "Retry failed."
      );
    }
  };

  const handleRetryAllFailed = async () => {
    try {
      setRetryStarting(true);
      setMessage("");
      setError("");
      const response = await api.post("/api/retry-failed");
      setMessage(
        `Retry started for ${response.data.total} failed invoice(s).`
      );
      await loadStatus();
    } catch (err) {
      console.error(err);
      await loadStatus();
      setError(
        err.response?.data?.error ||
          "Unable to start failed invoice retry."
      );
    } finally {
      setRetryStarting(false);
    }
  };

  const handleInvoiceSearch = async () => {
    const invoiceNo = invoiceSearchInput.trim();
    if (!invoiceNo) {
      setInvoiceSearchError("Enter an invoice number to search.");
      setInvoiceSearchResults([]);
      setInvoiceSearchPerformed(false);
      return;
    }

    try {
      setInvoiceSearchLoading(true);
      setInvoiceSearchError("");
      setInvoiceSearchPerformed(true);
      setInvoiceSearchQuery(invoiceNo);
      const response = await api.get("/api/invoice-search", {
        params: { invoiceNo },
      });
      setInvoiceSearchResults(response.data.results || []);
    } catch (err) {
      console.error(err);
      setInvoiceSearchResults([]);
      setInvoiceSearchError(
        err.response?.data?.error || "Unable to search invoice history."
      );
    } finally {
      setInvoiceSearchLoading(false);
    }
  };

  const clearInvoiceSearch = () => {
    setInvoiceSearchInput("");
    setInvoiceSearchQuery("");
    setInvoiceSearchResults([]);
    setInvoiceSearchError("");
    setInvoiceSearchPerformed(false);
    setInvoiceSearchOpen(false);
  };

  const openManualReconciliation = () => {
    setManualError("");
    setManualCheckResult(null);
    setManualPreviewOpen(false);
    setManualFromDate("");
    setManualToDate("");
   setManualDocumentTypes(["RV", "DZ", "DR", "DG"]);
    setManualReconciliationOpen(true);
    void loadManualProgress();
  };

  const loadManualProgress = useCallback(async () => {
    try {
      const response = await api.get("/api/manual-reconciliation/progress");
      setManualProgress(response.data);
      setManualError("");
    } catch (err) {
      console.error(err);
      setManualError(
        err.response?.data?.error ||
          "Unable to load manual reconciliation progress."
      );
    }
  }, []);

  useEffect(() => {
    if (manualProgress?.progress?.status !== "RUNNING") {
      return undefined;
    }

    const timer = setInterval(loadManualProgress, 1200);
    return () => clearInterval(timer);
  }, [manualProgress?.progress?.status, loadManualProgress]);

  const handleManualCheck = async (event) => {
    event.preventDefault();
    try {
      setManualCheckLoading(true);
      setManualError("");
      setManualCheckResult(null);
      setManualPreviewOpen(false);
      const response = await api.post("/api/manual-reconciliation/check", {
        fromDate: manualFromDate,
        toDate: manualToDate,
        documentTypes: manualDocumentTypes,
      });
      setManualCheckResult(response.data);
    } catch (err) {
      console.error(err);
      setManualError(
        err.response?.data?.error || "Unable to check SAP invoices."
      );
    } finally {
      setManualCheckLoading(false);
    }
  };

  const handleManualStart = async () => {
    if (!manualCheckResult?.missingInvoices?.length) {
      return;
    }
    try {
      setManualStarting(true);
      setManualError("");
      const response = await api.post("/api/manual-reconciliation/start", {
        checkId: manualCheckResult.checkId,
        keys: manualCheckResult.missingInvoices.map((invoice) => invoice.key),
      });
      setManualProgress({
        progress: {
          runId: response.data.runId,
          status: "RUNNING",
          total: response.data.total,
          processed: 0,
          processing: 0,
          succeeded: 0,
          skipped: 0,
          failed: 0,
          currentInvoice: "",
        },
        failedInvoices: [],
      });
      await loadManualProgress();
    } catch (err) {
      console.error(err);
      setManualError(
        err.response?.data?.error || "Unable to start manual invoice push."
      );
    } finally {
      setManualStarting(false);
    }
  };

  const handleManualRetry = async () => {
    const failedKeys = manualProgress?.failedInvoices?.map((invoice) => invoice.key) || [];
    if (failedKeys.length === 0) {
      return;
    }
    try {
      setManualRetrying(true);
      setManualError("");
      const response = await api.post("/api/manual-reconciliation/retry", {
        keys: failedKeys,
      });
      setManualProgress((current) =>
        current ? { ...current, failedInvoices: [] } : current
      );
      setMessage(
        `Shared failed-invoice retry started for ${response.data.total} invoice(s).`
      );
      await loadStatus();
    } catch (err) {
      console.error(err);
      setManualError(
        err.response?.data?.error || "Unable to retry failed manual invoices."
      );
    } finally {
      setManualRetrying(false);
    }
  };

  const toggleManualDocumentType = (documentType) => {
    setManualCheckResult(null);
    setManualPreviewOpen(false);
    setManualDocumentTypes((current) =>
      current.includes(documentType)
        ? current.filter((type) => type !== documentType)
        : [...current, documentType]
    );
  };

  const loadHistory = async (date = historyDate) => {
    try {
      setHistoryLoading(true);
      setHistoryError("");
      const response = await api.get("/api/history", {
        params: { date },
      });
      setHistoryData(response.data);
    } catch (err) {
      console.error(err);
      setHistoryError(
  err.response?.data?.details ||
  err.response?.data?.error ||
    "Unable to load invoice history."
);
      setHistoryData(null);
    } finally {
      setHistoryLoading(false);
    }
  };

  // const openHistory = () => {
  //   const yesterday = getYesterdayInIndia();
  //   setHistoryDate(yesterday);
  //   setHistoryFilter("ALL");
  //   setHistoryOpen(true);
  //   loadHistory(yesterday);
  // };

  const openHistory = () => {
  const yesterday = getYesterdayInIndia();

  setHistoryDate(yesterday);
  setHistoryFilter("ALL");// Automatically show failed invoices
  setHistoryOpen(true);
  loadHistory(yesterday);
};


const openMissingMonitor = () => {
  const today = getTodayInIndia(); // Use your existing India-date helper if available
  setMissingMonitorDate(today);
  setMissingMonitorData(null);
  setMissingMonitorError("");
  setMissingMonitorOpen(true);
  loadMissingMonitor(today);
};
function getTodayInIndia() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const values = {};

  for (const part of parts) {
    if (part.type !== "literal") {
      values[part.type] = part.value;
    }
  }

  return `${values.year}-${values.month}-${values.day}`;
}


const loadMissingMonitor = useCallback(async (date, { silent = false } = {}) => {
  try {
    if (!silent) setMissingMonitorLoading(true);
    setMissingMonitorError("");

    const response = await api.get("/api/missing-invoice-report", {
      params: { date }
    });

    setMissingMonitorData(response.data);
  } catch (err) {
    console.error("Missing invoice report error:", err);
    setMissingMonitorError(
      err.response?.data?.error || "Unable to load missing invoice report."
    );
  } finally {
    if (!silent) setMissingMonitorLoading(false);
  }
}, []);

const missingMonitorRunActive = [
  missingMonitorData?.midnightRun?.status,
  missingMonitorData?.noonRun?.status,
  missingMonitorData?.recoveryRun?.status,
].includes("RUNNING");
const missingMonitorInterrupted = [
  missingMonitorData?.midnightRun,
  missingMonitorData?.noonRun,
  missingMonitorData?.recoveryRun,
].find((run) => run?.status === "INTERRUPTED");

useEffect(() => {
  if (!missingMonitorOpen || !missingMonitorRunActive) return undefined;

  const intervalId = window.setInterval(() => {
    void loadMissingMonitor(missingMonitorDate, { silent: true });
  }, 5000);

  return () => window.clearInterval(intervalId);
}, [
  missingMonitorOpen,
  missingMonitorDate,
  missingMonitorRunActive,
  loadMissingMonitor,
]);


  const filteredHistoryInvoices = (historyData?.invoices || []).filter(
    (invoice) => {
      const invoiceStatus = String(invoice.status || "").toUpperCase();

      if (historyFilter === "ALL") {
        return true;
      }
      if (historyFilter === "QUEUED") {
        return invoiceStatus === "QUEUED";
      }
      if (historyFilter === "OTHER") {
        return ![
          "SENT",
          "FAILED",
          "QUEUED",
          "PROCESSING",
          "READY",
        ].includes(invoiceStatus);
      }

      return invoiceStatus === historyFilter;
    }
  );

  const downloadHistoryCsv = () => {
    if (!historyData || filteredHistoryInvoices.length === 0) {
      return;
    }

   const columns = [
  ["Invoice", "invoiceNo"],
  ["Accounting Doc", "accountingDoc"],
  ["SAP Created Date", "creationDate"],
  ["Document Type", "accountingDocumentType"],
  ["CBO Status", "cboStatus"],
  ["Integration Status", "integrationStatus"],
  ["Signed PDF Included", "signedPdfSent"],
  ["Error", "error"],
];
    const escapeCsv = (value) => {
      let text = String(value ?? "");
      if (/^[\s]*[=+\-@]/.test(text)) {
        text = `'${text}`;
      }
      return `"${text.replace(/"/g, '""')}"`;
    };
    const csv = [
      columns.map(([label]) => escapeCsv(label)).join(","),
      ...filteredHistoryInvoices.map((invoice) =>
        columns
          .map(([, key]) =>
            escapeCsv(
              key === "creationDate"
                ? formatHistoryExportDate(invoice[key])
                : key === "signedPdfSent"
                  ? invoice[key] === null || invoice[key] === undefined
                    ? ""
                    : invoice[key]
                      ? "Yes"
                      : "No"
                  : invoice[key]
            )
          )
          .join(",")
      ),
    ].join("\r\n");
    const blob = new Blob(["\uFEFF", csv], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `invoice-history-${historyData.date}-${historyFilter.toLowerCase()}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to remove this queue item?"
    );

    if (!confirmed) return;

    try {
      setMessage("");
      setError("");

      await api.delete(`/api/queue/${id}`);

      setMessage("Queue item deleted.");

      await loadStatus();
    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.error ||
          "Unable to delete queue item."
      );
    }
  };

  const formatDate = (value) => {
    if (!value) return "-";

    try {
      return new Date(value).toLocaleString("en-IN");
    } catch {
      return value;
    }
  };

  const getStatusClass = (value) => {
    switch (value) {
      case "SENT":
        return "status sent";

      case "FAILED":
        return "status failed";

      case "PROCESSING":
      case "DUPLICATE":
        return "status processing";

      case "QUEUED":
        return "status queued";

      default:
        return "status";
    }
  };

  const queue = status?.queue || [];
  const sent = status?.sent || [];
  const duplicateMessagePattern =
    /deduplication check on client and invoice no|invoice already exists in authorized invoices/i;
  const duplicateRecords = [
    ...(status?.duplicates || []),
    ...(status?.failed || [])
      .filter((item) => duplicateMessagePattern.test(item.error || ""))
      .map((item) => ({
        ...item,
        status: "DUPLICATE",
        duplicateAt: item.duplicateAt || item.failedAt,
      })),
  ];
  const duplicates = [
    ...new Map(
      duplicateRecords.map((item) => [item.key || item.id, item])
    ).values(),
  ];
  const failed = (status?.failedHistory || status?.failed || []).filter((failedItem) => {
    // if (duplicateMessagePattern.test(failedItem.error || "")) {
    //   return false;
    // }

    const isSameInvoice = (item) =>
      (item.key && item.key === failedItem.key) ||
      (
        item.invoiceNo &&
        item.invoiceNo === failedItem.invoiceNo &&
        item.accountingDoc === failedItem.accountingDoc
      );

    return (
      !sent.some(isSameInvoice) &&
      !queue.some(
        (item) =>
          ["QUEUED", "PROCESSING"].includes(item.status) &&
          isSameInvoice(item)
      )
    );
  });
  const allSentHistory = status?.sentHistory || sent;
  const duplicateHistory = status?.duplicateHistory || [];
  const allFailedReportItems = failed.map((item) => ({
    ...item,
    reportStatus:
      String(item.lastRetryStatus || "").toUpperCase() === "SKIPPED"
        ? "SKIPPED"
        : "FAILED",
  }));
  const allSkippedReportItems = [
    ...allFailedReportItems.filter((item) => item.reportStatus === "SKIPPED"),
    ...duplicateHistory.map((item) => ({
      ...item,
      reportStatus: "SKIPPED",
    })),
  ];
  const allFailedReportCounts = {
    SENT: allSentHistory.length,
    FAILED: allFailedReportItems.filter(
      (item) => item.reportStatus === "FAILED"
    ).length,
    SKIPPED: allSkippedReportItems.length,
  };
  const filteredAllFailedItems = [
    ...allSentHistory.map((item) => ({ ...item, reportStatus: "SENT" })),
    ...allFailedReportItems.filter((item) => item.reportStatus === "FAILED"),
    ...allSkippedReportItems,
  ].filter((item) => item.reportStatus === allFailedFilter);
  const rejected = status?.rejected || [];
  const syncResult = status?.lastSyncResult || {};

const issueMessages = [];

if (syncResult.rejected > 0) {
  issueMessages.push(
    `${syncResult.rejected} invoice(s) rejected during SAP sync. Reason: Profit Center not maintained / not allowed.`
  );
}

if (syncResult.skipped > 0) {
  issueMessages.push(
    `${syncResult.skipped} invoice(s) skipped because they were already sent or already queued.`
  );
}

failed.forEach((item) => {
  if (item.error) {
    issueMessages.push(
      `${item.invoiceNo || "Invoice"}: ${item.error}`
    );
  }
});

  const queuedCount = queue.filter(
    (x) => x.status === "QUEUED"
  ).length;

  const processingCount = queue.filter(
    (x) => x.status === "PROCESSING"
  ).length;

  const failedCount = status?.failedCount ?? failed.length;
  const todayFailedCount = status?.failed?.length ?? 0;
  const retryProgress = status?.failedRetryProgress;
  const [showRetryAllModal, setShowRetryAllModal] = useState(false);
  const retryIsRunning =
    retryStarting || retryProgress?.status === "RUNNING";
  const failedRetryDateRange = status?.failedRetryDateRange;

  const sentCount = sent.length;

  return (
    <div className="app">
      <header className="topbar">
        <div>
          <h1>SAP → INEBURA</h1>
          <p>AR Invoice Automation Dashboard</p>
        </div>

        <div className="connection">
          <span className="connection-dot"></span>
          Backend
          <span className="connection-time">
            {currentTime.toLocaleTimeString("en-IN", {
              timeZone: "Asia/Kolkata",
            })}
          </span>
        </div>
      </header>

      <main className="container">
        {message && (
          <div className="alert success-alert">
            {message}
          </div>
        )}

        {error && (
          <div className="alert error-alert">
            {error}
          </div>
        )}
        
        {status?.lastSyncResult?.rejected > 0 && (
  <div className="alert error-alert">
    ⚠️ {status.lastSyncResult.rejected} invoice(s) rejected:
    Profit Center not maintained / not allowed.
  </div>
)}


        <section className="toolbar">
          <div>
            <h2>Automation Control</h2>
            <p>
  Sync SAP AR data, wait{" "}
  {status?.config?.delayMinutes ?? 45} minutes total. SAP AR, PDF, and
  invoice/PDF matching checks start after{" "}
  {status?.config?.preparationDelayMinutes ?? 30} minutes. If checks pass,
  the invoice is sent at the end of the wait. New invoices need today's SAP
  Posting Date; unresolved invoices are skipped at midnight and are not carried forward.
</p>
          </div>

          <div className="actions">
  <button
    className="btn retry-all-button"
    onClick={() => setShowRetryAllModal(true)}
    disabled={retryIsRunning || failedCount === 0}
  >
    {retryIsRunning
      ? "Retry in progress..."
      : `Retry All Failed Invoices (${failedCount})`}
  </button>
  <button
    className="btn secondary"
    onClick={openHistory}
  >
    Daily History
  </button>
  <button
  className="btn secondary"
  onClick={openMissingMonitor}
>
  Missing Invoice Monitor
</button>
  <button
    className="btn refresh"
    onClick={loadStatus}
    disabled={loading}
  >
    Refresh
  </button>
</div>
        </section>

        <section className="retry-all-panel" aria-live="polite">
          <div className="retry-all-count">
            <strong>{failedCount}</strong>
            <span>
              Failed/retry records dated{" "}
              {failedRetryDateRange?.startDate || "last month"} through{" "}
              {failedRetryDateRange?.endDate || "today"}
            </span>
          </div>
          {retryProgress && (
            <div className="retry-progress">
              {retryProgress.status === "RUNNING" ? (
                <strong>
                  Processing {retryProgress.processed} / {retryProgress.total} invoices
                </strong>
              ) : (
                <>
                  <strong>
                    Last retry run {retryProgress.status.toLowerCase()} — total invoices selected:{" "}
                    {retryProgress.total}
                  </strong>
                  <span>
                    Successfully sent: {retryProgress.succeeded} · Failed:{" "}
                    {retryProgress.failed} · Skipped: {retryProgress.skipped}
                  </span>
                </>
              )}
              {retryProgress.latestErrors?.length > 0 && (
                <details>
                  <summary>Latest retry errors</summary>
                  <ul>
                    {retryProgress.latestErrors.map((item, index) => (
                      <li key={`${item.key || item.invoiceNo || "error"}-${index}`}>
                        <strong>{item.invoiceNo || "Retry"}:</strong>{" "}
                        {item.error}
                      </li>
                    ))}
                  </ul>
                </details>
              )}
            </div>
          )}
          
          <small className="failed-retry-info">
  <span>
    Automatic failed-invoice retry: 11:00 PM Asia/Kolkata
  </span>

  <button
    className="btn secondary"
    onClick={openManualReconciliation}
  >
    Check &amp; Push All Invoices
  </button>

  <button
    className="btn secondary"
    onClick={() => {
      setAllFailedFilter("FAILED");
      setAllFailedOpen(true);
    }}
  >
    All Failed Invoices
  </button>
</small>
          
        </section>

        <section className="cards">
          <div className="card">
            <span className="card-title">Queued</span>
            <strong>{queuedCount}</strong>
            <small>Waiting for delay</small>
          </div>

          <div className="card">
            <span className="card-title">Processing</span>
            <strong>{processingCount}</strong>
            <small>Currently processing</small>
          </div>

          <div className="card">
            <span className="card-title">Sent</span>
            <strong>{sentCount}</strong>
            <small>Successfully sent</small>
          </div>

          <div className="card danger-card">
  <span className="card-title">Today's Failed</span>
<strong>{todayFailedCount}</strong>
<small>Failed today, excluding queued invoices</small>
</div>
        </section>

        <p style={{ color: "#64748b", fontSize: 12, margin: "0 0 16px" }}>
          <span style={{ color: "#7c3aed", marginRight: 6 }}>●</span>
          Missing invoice from the automatic SAP/CBO scan; no dot means regular invoice.
        </p>

        <section className="info-grid">
          <div className="panel">
            <h3>SAP Sync</h3>

            <div className="info-row">
              <span>Last Sync</span>
              <strong>
                {formatDate(status?.lastSyncAt)}
              </strong>
            </div>

            <div className="info-row">
              <span>Records</span>
              <strong>
                {status?.lastSyncResult?.rows ?? 0}
              </strong>
            </div>

            <div className="info-row">
              <span>Queued</span>
              <strong>
                {status?.lastSyncResult?.queued ?? 0}
              </strong>
            </div>

            <div className="info-row">
              <span>Skipped</span>
              <strong>
                {status?.lastSyncResult?.skipped ?? 0}
              </strong>
            </div>

            <div className="info-row">
              <span>Rejected</span>
              <strong>
                {status?.lastSyncResult?.rejected ?? 0}
              </strong>
            </div>
          </div>

          <div className="panel">
            <h3>Configuration</h3>

            <div className="info-row">
              <span>Queue Delay</span>
              <strong>
                {status?.config?.delayMinutes ?? 45} minutes
              </strong>
            </div>

            <div className="info-row">
              <span>Validation Starts</span>
              <strong>
                After {status?.config?.preparationDelayMinutes ?? 30} minutes
              </strong>
            </div>

            <div className="info-row">
              <span>Auto Sync</span>
              <strong>
                {status?.config?.pollEnabled
                  ? "Enabled"
                  : "Disabled"}
              </strong>
            </div>


            <div className="info-row">
              <span>Profit Centers</span>
              <strong>
                {status?.config?.allowedProfitCenters
                  ?.length
                  ? status.config.allowedProfitCenters.join(
                      ", "
                    )
                  : "All"}
              </strong>
            </div>
          </div>
        </section>

        <section className="panel table-panel">
          <div className="panel-header">
            <div>
              <h3>Invoice Queue</h3>
              <p>
  SAP and PDF checks start after{" "}
  {status?.config?.preparationDelayMinutes ?? 30} minutes; passing invoices
  are sent after the {status?.config?.delayMinutes ?? 45}-minute wait. Only
  today's SAP Posting Date is queued; unresolved invoices are skipped at midnight.
</p>
            </div>
          </div>

          {loading ? (
            <div className="empty">
              Loading queue...
            </div>
          ) : queue.length === 0 ? (
            <div className="empty">
              No invoices currently in queue.
            </div>
          ) : (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Invoice</th>
                    <th>Accounting Doc</th>
                      <th>Document Type</th>
                      <th>SAP Check</th>
                    <th>Company</th>
                    <th>Profit Center</th>
                    <th>Queued At</th>
                    <th>Process After</th>
                    <th>Status</th>
                    <th>Attempts</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {queue.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <strong>
                          <InvoiceNumberLabel item={item} />
                        </strong>
                      </td>

                      <td>
                        {item.accountingDoc || "-"}

                      </td>
                      <td>
  <strong>
    {item.accountingDocumentType ||
      item.preparedAccountingDocumentType ||
      "-"}
  </strong>
</td>

                      <td>
                        {item.companyCode || "-"}
                      </td>

                      <td>
                        {item.profitCenter || "-"}
                      </td>

                      <td>
                        {formatDate(item.queuedAt)}
                      </td>

                      <td>
                        {formatDate(item.processAfter)}
                      </td>

                      <td>
                        <span
                          className={getStatusClass(
                            item.status
                          )}
                        >
                          {item.status}
                        </span>
                        {item.status === "QUEUED" && (
                          <small
                            className={
                              item.preparationError
                                ? "queue-preparation error"
                                : "queue-preparation"
                            }
                            title={
                              item.preparationError || undefined
                            }
                          >
                            {item.preparationError
                              ? `Checks pending: ${item.preparationError}`
                              : item.preparationStatus === "READY"
                                ? "Checks passed; waiting for send time"
                                : `Checks start after ${status?.config?.preparationDelayMinutes ?? 30} minutes`}
                          </small>
                        )}
                      </td>

                      <td>
                        {item.attempts || 0}
                      </td>

                      <td>
                        <button
                          className="small-btn delete"
                          onClick={() =>
                            handleDelete(item.id)
                          }
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="panel table-panel">
          <div className="panel-header">
            <div>
              <h3>Sent Invoices</h3>
              <p>
                Invoices successfully sent to INEBURA with their required attachments.
              </p>
            </div>
          </div>

          {sent.length === 0 ? (
            <div className="empty">
              No invoices sent yet.
            </div>
          ) : (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Invoice</th>
                    <th>Accounting Doc</th>
                    <th>Document Type</th>
                    
                    <th>PDF</th>
                    <th>Key</th>
                    <th>Sent At</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {sent.map((item) => (
                    <tr key={item.key}>
                      <td>
                        <InvoiceNumberLabel item={item} />
                      </td>

                      <td>
                        {item.accountingDoc || "-"}
                      </td>

                      <td>
                        {item.accountingDocumentType ||
                          item.preparedAccountingDocumentType ||
                          "-"}
                      </td>

                      <td>
                        {item.signedPdfSent === true ? (
                          <span style={{ color: "green", fontWeight: "bold" }}>✓</span>
                        ) : (
                          <span style={{ color: "red", fontWeight: "bold" }}>✗</span>
                        )}
                      </td>

                      <td>
                        <span className="key-text">
                          {item.key || "-"}
                        </span>
                      </td>

                      <td>
                        {formatDate(item.sentAt)}
                      </td>

                      <td>
                        <span className="status sent">
                          SENT
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="panel table-panel">
          <div className="panel-header">
            <div>
              <h3>Already Exists in INEBURA</h3>
              <p>
                INEBURA confirmed these client and invoice numbers already
                exist in Authorized Invoices. They are not retried.
              </p>
            </div>
          </div>

          {duplicates.length === 0 ? (
            <div className="empty">
              No duplicate invoices reported by INEBURA.
            </div>
          ) : (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Invoice</th>
                    <th>Accounting Doc</th>
                    <th>Document Type</th>
                    <th>Profit Center</th>
                    <th>INEBURA response</th>
                    <th>Detected At</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {duplicates.map((item) => (
                    <tr key={item.key}>
                      <td><InvoiceNumberLabel item={item} /></td>
                      <td>{item.accountingDoc || "-"}</td>
                      <td>
  {item.accountingDocumentType || item.documentType || "-"}
</td>
                      <td>{item.profitCenter || "-"}</td>
                      <td>{item.error || "Invoice already exists in Authorized Invoices."}</td>
                      <td>{formatDate(item.duplicateAt)}</td>
                      <td>
                        <span className="status processing">
                          ALREADY EXISTS
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="panel table-panel">
          <div className="panel-header">
            <div>
              <div className="failed-heading-row">
                <h3>Failed Invoices</h3>
                <button
                  type="button"
                  className="invoice-search-toggle"
                  aria-label={invoiceSearchOpen ? "Close invoice search" : "Search invoice number"}
                  title="Search invoice number"
                  aria-expanded={invoiceSearchOpen}
                  onClick={() => {
                    if (invoiceSearchOpen) {
                      clearInvoiceSearch();
                    } else {
                      setInvoiceSearchOpen(true);
                    }
                  }}
                >
                  <svg
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                    focusable="false"
                  >
                    <circle cx="10.8" cy="10.8" r="6.8" />
                    <path d="m16 16 5 5" />
                  </svg>
                </button>
              </div>
              <p>
                Invoices that failed validation or
                communication.
              </p>
            </div>
            {invoiceSearchOpen && (
              <div className="invoice-search-controls">
                <input
                  type="search"
                  value={invoiceSearchInput}
                placeholder="Enter Invoice Number only"
                  aria-label="Search invoice number"
                  onChange={(event) => setInvoiceSearchInput(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      handleInvoiceSearch();
                    }
                  }}
                />
                <button
                  type="button"
                  className="small-btn retry"
                  onClick={handleInvoiceSearch}
                  disabled={invoiceSearchLoading}
                >
                  {invoiceSearchLoading ? "Searching..." : "Search"}
                </button>
                <button
                  type="button"
                  className="small-btn invoice-search-clear"
                  onClick={clearInvoiceSearch}
                >
                  Clear
                </button>
              </div>
            )}
          </div>

          {invoiceSearchOpen && (
            <div className="invoice-search-results" aria-live="polite">
              {invoiceSearchError && (
                <div className="alert error-alert">{invoiceSearchError}</div>
              )}
              {!invoiceSearchPerformed && !invoiceSearchError && (
                <p className="invoice-search-empty">
                  Search for an exact or partial invoice number across available integration records.
                </p>
              )}
              {invoiceSearchPerformed && !invoiceSearchError && !invoiceSearchLoading && (
                invoiceSearchResults.length === 0 ? (
                 <p className="invoice-search-empty invoice-search-empty--not-found">
                    No matching invoice found. Please enter a valid Invoice Number only.
                    Accounting Document numbers cannot be used for this search.
                  </p>
                ) : (
                  <>
                    <p className="invoice-search-summary">
                      {invoiceSearchResults.length} match(es) for “{invoiceSearchQuery}”
                    </p>
                    <div className="table-wrapper invoice-search-table">
                      <table>
                        <thead>
                          <tr>
                            <th>Invoice</th>
                            <th>Accounting Doc</th>
                            <th>SAP Posting Date</th>
                            <th>Customer Code</th>
                            <th>Client</th>
                            <th>Profit Center</th>
                            <th>Status</th>
                            <th>Message / Error</th>
                            <th>Retry Count</th>
                            <th>Last Retry Date</th>
                            <th>Last Retry Status</th>
                            <th>Sent / Duplicate / Queue Date</th>
                          </tr>
                        </thead>
                        <tbody>
                          {invoiceSearchResults.map((item) => (
                            <tr key={item.key}>
                              <td><InvoiceNumberLabel item={item} /></td>
                              <td>{item.accountingDoc || "-"}</td>
                              <td>
                                {getSAPPostingDate(item)
                                  ? formatHistoryExportDate(getSAPPostingDate(item))
                                  : "-"}
                              </td>
                              <td>{item.customerCode || "-"}</td>
                              <td>{item.client || "-"}</td>
                              <td>{item.profitCenter || "-"}</td>
                              <td>
  <span className={getStatusClass(item.status)}>
    {item.status === "DUPLICATE"
      ? "ALREADY EXISTS IN INEBURA"
      : item.status}
  </span>
</td>
                              <td
                                className={`error-cell invoice-search-message invoice-search-message--${String(
                                  item.status || "unknown"
                                ).toLowerCase()}`}
                              >
                                {item.message || "-"}
                              </td>
                              <td>{item.retryCount ?? 0}</td>
                              <td>{formatDate(item.lastRetryDate)}</td>
                              <td>{item.lastRetryStatus || "-"}</td>
                              <td>
                                {formatDate(
                                  item.sentAt ||
                                    item.duplicateAt ||
                                    item.queuedAt ||
                                    item.updatedAt
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </>
                )
              )}
            </div>
          )}

          {failed.length === 0 ? (
            <div className="empty">
              No failed invoices.
            </div>
          ) : (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>SAP Posting Date</th>
                    <th>Invoice</th>
                    <th>Accounting Doc</th>
                    <th>Document Type</th>
                    <th>Customer Code</th>
                    <th>Client</th>
                    <th>Profit Center</th>
                    <th>Status</th>
                    <th>Error Message</th>
                    <th>Failed At</th>
                    <th>Retry Count</th>
                    <th>Last Retry Date</th>
                    <th>Last Retry Status</th>
                    <th>Last Retry Error</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {failed.map((item) => (
                    <tr key={item.key || item.id}>
                      <td>
                        {getSAPPostingDate(item)
                          ? formatHistoryExportDate(getSAPPostingDate(item))
                          : "-"}
                      </td>
                      <td>
                        <InvoiceNumberLabel item={item} />
                      </td>

                      <td>
                        {item.accountingDoc || "-"}
                      </td>

                      <td>
                        {item.accountingDocumentType ||
                          item.preparedAccountingDocumentType ||
                          "-"}
                      </td>

                      <td>{item.customerCode || "-"}</td>
                      <td>{item.client || "-"}</td>

                      <td>
                        {item.profitCenter || "-"}
                      </td>

                      <td>{item.status || "FAILED"}</td>

                      <td className="error-cell">
                        {item.error || "Unknown error"}
                      </td>

                      <td>{formatDate(item.failedAt)}</td>

                      <td>{item.retryCount || 0}</td>

                      <td>
                        {formatDate(item.lastRetryDate)}
                      </td>

                      <td>{item.lastRetryStatus || "-"}</td>
                      <td className="error-cell">
                        {item.lastRetryError || "-"}
                      </td>

                      <td>
                        <button
                          className="small-btn retry"
                          disabled={
                            retryIsRunning || !item.key || item.retryBlocked
                          }
                          onClick={() =>
                            handleRetry(item.key)
                          }
                        >
                          {item.retryBlocked ? "Needs Review" : "Retry"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>

      {/* historyOpen Invoice Monitor */}

      {historyOpen && (
        <div
          className="history-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setHistoryOpen(false);
            }
          }}
        >
          <section
            className="history-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="history-title"
          >
            <header className="history-modal-header">
              <div>
                <span className="history-eyebrow">INTEGRATION REPORT</span>
                <h2 id="history-title">Daily Invoice History</h2>
                <p>Counts are based on invoices recorded by this integration.</p>
              </div>
              <button
                type="button"
                className="small-btn"
                onClick={() => setHistoryOpen(false)}
                aria-label="Close daily invoice history"
              >
                Close
              </button>
            </header>

            <div className="history-modal-content">
            <div className="history-controls">
              <label htmlFor="history-date">SAP created date</label>
              <input
                id="history-date"
                type="date"
                value={historyDate}
                max={getYesterdayInIndia()}
                onChange={(event) => setHistoryDate(event.target.value)}
              />
              <button
                type="button"
                className="btn refresh"
                disabled={historyLoading || !historyDate}
                onClick={() => loadHistory(historyDate)}
              >
                {historyLoading ? "Loading..." : "Show"}
              </button>
            </div>

            {historyError && (
              <div className="alert error-alert">{historyError}</div>
            )}

            {historyData && (
              <>
                <p className="history-note">
                  {historyData.source} by SAP document creation date for{" "}
                  <strong>{historyData.date}</strong>. “Created” means unique
                  invoices discovered and retained in integration history.
                </p>
                <div className="history-summary" aria-label="Filter invoice history by status">
                  <button
                    type="button"
                    className={`history-summary-card history-summary-card--all${historyFilter === "ALL" ? " active" : ""}`}
                    aria-pressed={historyFilter === "ALL"}
                    onClick={() => setHistoryFilter("ALL")}
                  >
                    <span>Created / tracked</span>
                    <strong>{historyData.created}</strong>
                    <small>Show all</small>
                  </button>
                  <button
                    type="button"
                    className={`history-summary-card history-summary-card--sent${historyFilter === "SENT" ? " active" : ""}`}
                    aria-pressed={historyFilter === "SENT"}
                    onClick={() => setHistoryFilter("SENT")}
                  >
                    <span>Sent</span>
                    <strong>{historyData.sent}</strong>
                    <small>Show sent only</small>
                  </button>
                  <button
                    type="button"
                    className={`history-summary-card history-summary-card--failed${historyFilter === "FAILED" ? " active" : ""}`}
                    aria-pressed={historyFilter === "FAILED"}
                    onClick={() => setHistoryFilter("FAILED")}
                  >
                    <span>Failed</span>
                    <strong>{historyData.failed}</strong>
                    <small>Show failed only</small>
                  </button>
                  <button
                    type="button"
                    className={`history-summary-card history-summary-card--queued${historyFilter === "QUEUED" ? " active" : ""}`}
                    aria-pressed={historyFilter === "QUEUED"}
                    onClick={() => setHistoryFilter("QUEUED")}
                  >
                    <span>Still queued</span>
                    <strong>{historyData.queued}</strong>
                    <small>Show queued only</small>
                  </button>
                  <button
                    type="button"
                    className={`history-summary-card history-summary-card--other${historyFilter === "OTHER" ? " active" : ""}`}
                    aria-pressed={historyFilter === "OTHER"}
                    onClick={() => setHistoryFilter("OTHER")}
                  >
                    <span>Other / skipped</span>
                    <strong>{historyData.other}</strong>
                    <small>Show other only</small>
                  </button>
                </div>

                <p className="history-filter-label">
                  Showing {filteredHistoryInvoices.length}{" "}
                  {historyFilter === "ALL"
                    ? "tracked"
                    : historyFilter.toLowerCase()}{" "}
                  invoice(s)
                </p>
                <div className="history-table-toolbar">
                  <span>
                    Download the complete filtered list (
                    {filteredHistoryInvoices.length} invoice(s))
                  </span>
                  <button
                    type="button"
                    className="btn refresh"
                    disabled={filteredHistoryInvoices.length === 0}
                    onClick={downloadHistoryCsv}
                  >
                    Download CSV
                  </button>
                </div>
                <div className="history-table-wrapper">
                  <table>
                    <thead>
  <tr>
    <th>Invoice</th>
    <th>Accounting Doc</th>
    <th>SAP Created Date</th>
    <th>Type</th>
    <th>CBO Status</th> 
    <th>Integration Status</th>
    <th>Signed PDF</th>
    <th>Error</th>
  </tr>
</thead>
                    <tbody>
                      {filteredHistoryInvoices.map((invoice) => (
                       <tr key={invoice.key}>
  <td>{invoice.invoiceNo || "-"}</td>

  <td>{invoice.accountingDoc || "-"}</td>

  <td>
    {invoice.creationDate
      ? formatHistoryExportDate(invoice.creationDate)
      : "-"}
  </td>

  <td>{invoice.accountingDocumentType || "-"}</td>

  <td>{invoice.cboStatus || "Not found"}</td>

  <td>{invoice.integrationStatus || invoice.status || "-"}</td>

  <td>
    {invoice.signedPdfSent === null ||
    invoice.signedPdfSent === undefined
      ? "-"
      : invoice.signedPdfSent
        ? "Yes"
        : "No"}
  </td>

  <td className={invoice.error ? "error-cell" : ""}>
    {invoice.error || "-"}
  </td>
</tr>
                      ))}
                    </tbody>
                  </table>
                  {filteredHistoryInvoices.length === 0 && (
                    <div className="empty">
                      {historyFilter === "ALL"
                        ? "No tracked invoices for this date."
                        : `No ${historyFilter.toLowerCase()} invoices for this date.`}
                    </div>
                  )}
                </div>
              </>
            )}
            </div>
          </section>
        </div>
      )}

      {/* Missing Invoice Monitor */}

{missingMonitorOpen && (
  <div
    className="history-backdrop"
    onMouseDown={(event) => {
      if (event.target === event.currentTarget) {
        setMissingMonitorOpen(false);
      }
    }}
  >
    <section
      className="history-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="missing-monitor-title"
    >
      <header className="history-modal-header">
        <div>
          <span className="history-eyebrow">SAP / CBO COMPARISON</span>
          <h2 id="missing-monitor-title">Missing Invoice Monitor</h2>
          <p>Daily automatic missing-invoice comparison report.</p>
        </div>

        <button
          type="button"
          className="small-btn"
          onClick={() => setMissingMonitorOpen(false)}
        >
          Close
        </button>
      </header>

      <div className="history-modal-content">
        <div className="history-controls">
          <label htmlFor="missing-monitor-date">Report date</label>

          <input
            id="missing-monitor-date"
            type="date"
            value={missingMonitorDate}
            onChange={(event) => {
              const date = event.target.value;
              setMissingMonitorDate(date);
              loadMissingMonitor(date);
            }}
          />

          <button
            className="btn secondary"
            onClick={() => loadMissingMonitor(missingMonitorDate)}
            disabled={missingMonitorLoading}
          >
            Refresh Report
          </button>
        </div>

        {missingMonitorLoading && !missingMonitorData && <p>Loading report...</p>}

        {missingMonitorError && (
          <div className="alert error-alert">
            {missingMonitorError}
          </div>
        )}

        {missingMonitorData && (
          <>
            {missingMonitorRunActive && (
              <p role="status">
                A scan is running. Counts refresh automatically and may be partial until it completes.
              </p>
            )}
            {missingMonitorInterrupted && (
              <p role="alert">
                The backend restarted before the scan completed. Items already added remain in the separate missing-invoice queue.
              </p>
            )}

            <div className="cards">
              <div className="card">
                <span className="card-title">SAP Invoices</span>
                <strong>{missingMonitorData.totalSapInvoices ?? 0}</strong>
              </div>

              <div className="card">
                <span className="card-title">CBO Matched</span>
                <strong>{missingMonitorData.matchedCount ?? 0}</strong>
              </div>

              <div className="card">
                <span className="card-title">Missing</span>
                <strong>{missingMonitorData.missingCount ?? 0}</strong>
              </div>

              <div className="card">
                <span className="card-title">Added this scan</span>
                <strong>{missingMonitorData.queuedCount ?? 0}</strong>
              </div>

              <div className="card">
                <span className="card-title">Missing queued now</span>
                <strong>{missingMonitorData.currentMissingQueueCount ?? "—"}</strong>
              </div>

              <div className="card">
                <span className="card-title">Regular queue now</span>
                <strong>{missingMonitorData.currentRegularQueueCount ?? "—"}</strong>
              </div>

              <div className="card">
                <span className="card-title">Sent</span>
                <strong>{missingMonitorData.sentCount ?? 0}</strong>
              </div>

              <div className="card">
                <span className="card-title">Failed</span>
                <strong>{missingMonitorData.failedCount ?? 0}</strong>
              </div>
            </div>

            <h3>Automatic Execution Details</h3>

            <p>
              12:00 AM run:{" "}
              {missingMonitorData.midnightRun?.status || "Not run"}
            </p>

            <p>
              12:00 PM run:{" "}
              {missingMonitorData.noonRun?.status || "Not run"} 
            </p>
          </>
        )}
      </div>
    </section>
  </div>
)}

{/* Manual Reconciliation */}
      {manualReconciliationOpen && (
        <div
          className="history-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setManualReconciliationOpen(false);
            }
          }}
        >
          <section
            className="history-modal manual-reconciliation-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="manual-reconciliation-title"
          >
            <header className="history-modal-header">
              <div>
                <span className="history-eyebrow">HISTORICAL INVOICE TOOL</span>
                <h2 id="manual-reconciliation-title">
                  Check &amp; Push All Invoices
                </h2>
                <p>Review historical SAP invoices for company code 1000 before sending anything to INEBURA.</p>
              </div>
              <button
                type="button"
                className="small-btn"
                onClick={() => setManualReconciliationOpen(false)}
              >
                Close
              </button>
            </header>

            <div className="history-modal-content manual-reconciliation-content">
              {manualError && (
                <div className="alert error-alert" role="alert">
                  {manualError}
                </div>
              )}

              <form className="manual-reconciliation-form" onSubmit={handleManualCheck}>
                <label>
                  From Date
                  <input
                    type="date"
                    value={manualFromDate}
                    max={manualToDate || undefined}
                    required
                    onChange={(event) => {
                      setManualFromDate(event.target.value);
                      setManualCheckResult(null);
                      setManualPreviewOpen(false);
                    }}
                  />
                </label>
                <label>
                  To Date
                  <input
                    type="date"
                    value={manualToDate}
                    min={manualFromDate || undefined}
                    required
                    onChange={(event) => {
                      setManualToDate(event.target.value);
                      setManualCheckResult(null);
                      setManualPreviewOpen(false);
                    }}
                  />
                </label>
                <fieldset className="manual-document-types">
                  <legend>Document types</legend>
                  {["RV", "DZ", "DR", "DG"].map((documentType) => (
                    <label key={documentType}>
                      <input
                        type="checkbox"
                        checked={manualDocumentTypes.includes(documentType)}
                        onChange={() => toggleManualDocumentType(documentType)}
                      />
                      {documentType}
                    </label>
                  ))}
                </fieldset>
                <button
                  type="submit"
                  className="btn primary"
                  disabled={
                    manualCheckLoading ||
                    manualDocumentTypes.length === 0 ||
                    manualProgress?.progress?.status === "RUNNING"
                  }
                >
                  {manualCheckLoading ? "Checking SAP..." : "Check Invoices"}
                </button>
              </form>

              {manualCheckResult && (
                <section className="manual-check-results" aria-live="polite">
                  <h3>
                    SAP check results{" "}
                    <small>
                      {manualCheckResult.fromDate} to {manualCheckResult.toDate}
                    </small>
                  </h3>
                  <div className="manual-result-grid">
                    <div><span>Total SAP invoices</span><strong>{manualCheckResult.totalSapInvoicesFound}</strong></div>
                    <div><span>Already Sent</span><strong>{manualCheckResult.alreadySentCount}</strong></div>
                    <div><span>Missing in INEBURA</span><strong>{manualCheckResult.missingCount}</strong></div>
                    <div><span>RV invoices</span><strong>{manualCheckResult.typeCounts.RV}</strong></div>
                    <div><span>DZ invoices</span><strong>{manualCheckResult.typeCounts.DZ}</strong></div>
                    <div><span>DR invoices</span><strong>{manualCheckResult.typeCounts.DR}</strong></div>
                    <div>
  <span>DG credit notes</span>
  <strong>{manualCheckResult.typeCounts.DG || 0}</strong>
</div>
                  </div>
                  {(manualCheckResult.duplicateCount > 0 ||
                    manualCheckResult.queuedCount > 0 ||
                    manualCheckResult.alreadyFailedCount > 0) && (
                   <p className="manual-check-note">
  <span style={{ color: "#64748b" }}>
    Not included as missing:{" "}
  </span>

  <span style={{ color: "#b45309", fontWeight: 700 }}>
    {manualCheckResult.duplicateCount} known INEBURA duplicate(s)
  </span>

  <span style={{ color: "#64748b" }}>
    ,{" "}
  </span>

  <span style={{ color: "#2563eb", fontWeight: 700 }}>
    {manualCheckResult.queuedCount} invoice(s) already in the automatic queue
  </span>

  <span style={{ color: "#64748b" }}>
    , and{" "}
  </span>

  <span style={{ color: "#dc2626", fontWeight: 700 }}>
    {manualCheckResult.alreadyFailedCount} invoice(s) already in Failed Invoices
  </span>

  <span style={{ color: "#64748b" }}>
    .
  </span>
</p>
                  )}
                  {manualCheckResult.missingCount > 0 && (
                    <div className="manual-action-row">
                      <button
                        type="button"
                        className="btn secondary"
                        onClick={() => setManualPreviewOpen((open) => !open)}
                      >
                        {manualPreviewOpen ? "Hide Missing Invoices" : "Preview Missing Invoices"}
                      </button>
                      <button
                        type="button"
                        className="btn primary"
                        onClick={handleManualStart}
                        disabled={
                          !manualPreviewOpen ||
                          manualStarting ||
                          manualProgress?.progress?.status === "RUNNING"
                        }
                      >
                        {manualStarting ? "Starting..." : "Confirm & Start Push"}
                      </button>
                    </div>
                  )}

                  {manualPreviewOpen && (
                    <div className="history-table-wrapper manual-preview-table">
                      <table>
                        <thead>
                          <tr>
                            <th>Invoice Number</th>
                            <th>Accounting Document</th>
                            <th>Document Type</th>
                            <th>Posting Date</th>
                            <th>Customer Number</th>
                            <th>Amount</th>
                            <th>Profit Center</th>
                            <th>PDF Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {manualCheckResult.missingInvoices.map((invoice) => (
                            <tr key={invoice.key}>
                              <td>{invoice.invoiceNo || "-"}</td>
                              <td>{invoice.accountingDoc || "-"}</td>
                              <td>{invoice.documentType || "-"}</td>
                              <td>{formatHistoryExportDate(invoice.postingDate) || "-"}</td>
                              <td>{invoice.customer || "-"}</td>
                              <td>{invoice.amount === "" ? "-" : invoice.amount}</td>
                              <td>{invoice.profitCenter || "-"}</td>
                              <td>{invoice.pdfStatus}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </section>
              )}

              {manualProgress?.progress && (
                <section className="manual-progress-section" aria-live="polite">
                  <h3>
                    {manualProgress.progress.status === "RUNNING"
                      ? "Manual push in progress"
                      : "Manual push results"}
                  </h3>
                  <div className="manual-result-grid">
                    <div><span>Total invoices</span><strong>{manualProgress.progress.total}</strong></div>
                    <div><span>Processing</span><strong>{manualProgress.progress.processing}</strong></div>
                    <div><span>Successfully Sent</span><strong>{manualProgress.progress.succeeded}</strong></div>
                    <div><span>Skipped</span><strong>{manualProgress.progress.skipped}</strong></div>
                    <div><span>Failed</span><strong>{manualProgress.progress.failed}</strong></div>
                  </div>
                  {manualProgress.progress.status === "RUNNING" && (
                    <>
                      <p className="manual-current-invoice">
                        Current invoice: {manualProgress.progress.currentInvoice || "Preparing next invoice"}
                      </p>
                      <progress
                        className="manual-progress-bar"
                        value={manualProgress.progress.processed}
                        max={manualProgress.progress.total || 1}
                      />
                    </>
                  )}
                  {manualProgress.progress.status !== "RUNNING" && (
                    <p className="manual-completion-message">
                      Process {manualProgress.progress.status.toLowerCase()} at{" "}
                      {manualProgress.progress.completedAt
                        ? formatDate(manualProgress.progress.completedAt)
                        : "—"}. Automatic invoice processing was not changed.
                    </p>
                  )}
                  {manualProgress.failedInvoices?.length > 0 && (
                    <>
                      <h4>Failed invoices</h4>
                      <div className="history-table-wrapper manual-preview-table">
                        <table>
                          <thead>
                            <tr>
                              <th>Invoice Number</th>
                              <th>Accounting Document</th>
                              <th>Type</th>
                              <th>Posting Date</th>
                              <th>Error</th>
                            </tr>
                          </thead>
                          <tbody>
                            {manualProgress.failedInvoices.map((invoice) => (
                              <tr key={`${invoice.key}-${invoice.error}`}>
                                <td>{invoice.invoiceNo || "-"}</td>
                                <td>{invoice.accountingDoc || "-"}</td>
                                <td>{invoice.documentType || "-"}</td>
                                <td>{formatHistoryExportDate(invoice.postingDate) || "-"}</td>
                                <td className="error-cell">{invoice.error}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                      <button
                        type="button"
                        className="btn primary manual-retry-button"
                        onClick={handleManualRetry}
                        disabled={
                          manualRetrying ||
                          manualProgress.progress.status === "RUNNING" ||
                          retryIsRunning
                        }
                      >
                        {manualRetrying ? "Starting retry..." : "Retry Failed Invoices"}
                      </button>
                    </>
                  )}
                </section>
              )}
            </div>
          </section>
        </div>
      )}

      {allFailedOpen && (
  <div
    className="history-backdrop"
    onMouseDown={(event) => {
      if (event.target === event.currentTarget) {
        setAllFailedOpen(false);
      }
    }}
  >
    <section
      className="history-modal all-failed-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="all-failed-title"
    >
      <header className="history-modal-header">
        <div>
          <span className="history-eyebrow">INTEGRATION REPORT</span>
          <h2 id="all-failed-title">All Failed Invoices</h2>
          <p>
  All-time integration report. Invoices are separated into Sent,
  Failed, and Skipped based on their current report status.
</p>
        </div>

        <button
          type="button"
          className="small-btn"
          onClick={() => setAllFailedOpen(false)}
        >
          Close
        </button>
      </header>

      <div className="history-modal-content">
        <div
          className="history-summary all-failed-summary"
          aria-label="Filter invoices by delivery status"
        >
          {[
            ["SENT", "Successfully Sent", "Successful", "sent"],
            ["FAILED", "Failed", "Failed invoices", "failed"],
            ["SKIPPED", "Skipped", "Skipped invoices", "other"],
          ].map(([filter, title, description, variant]) => (
            <button
              key={filter}
              type="button"
              className={`history-summary-card history-summary-card--${variant}${allFailedFilter === filter ? " active" : ""}`}
              aria-pressed={allFailedFilter === filter}
              onClick={() => setAllFailedFilter(filter)}
            >
              <span>{title}</span>
              <strong>{allFailedReportCounts[filter]}</strong>
              <small>{description}</small>
            </button>
          ))}
        </div>

        <p className="history-filter-label">
          Showing {filteredAllFailedItems.length}{" "}
          {allFailedFilter.toLowerCase()} invoice(s)
        </p>

        {filteredAllFailedItems.length === 0 ? (
          <div className="history-table-wrapper">
            <div className="empty">
              No {allFailedFilter.toLowerCase()} invoices.
            </div>
          </div>
        ) : (
          <div className="history-table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>SAP Posting Date</th>
                  <th>Invoice</th>
                  <th>Accounting Doc</th>
                  <th>Document Type</th>
                  <th>Customer Code</th>
                  <th>Client</th>
                  <th>Profit Center</th>
                  <th>Status</th>
                  <th>Error Message</th>
                  <th>Failed At</th>
                  <th>Retry Count</th>
                  <th>Last Retry</th>
                </tr>
              </thead>

              <tbody>
                {filteredAllFailedItems.map((item) => (
                  <tr key={item.key || item.id}>
                    <td>
                      {getSAPPostingDate(item)
                        ? formatHistoryExportDate(getSAPPostingDate(item))
                        : "-"}
                    </td>
                    <td><InvoiceNumberLabel item={item} /></td>
                    <td>{item.accountingDoc || "-"}</td>
                    <td>{item.accountingDocumentType || "-"}</td>
                    <td>{item.customerCode || "-"}</td>
                    <td>{item.client || "-"}</td>
                    <td>{item.profitCenter || "-"}</td>
                    <td>{item.reportStatus}</td>
                    <td className="error-cell">
                      {item.reportStatus === "SENT"
                        ? "-"
                        : item.error || item.lastRetryError || "Unknown error"}
                    </td>
                    <td>
                      {item.failedAt ? formatDate(item.failedAt) : "-"}
                    </td>
                    <td>{item.retryCount || 0}</td>
                    <td>
                      {item.lastRetryDate
                        ? formatDate(item.lastRetryDate)
                        : "-"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  </div>
)}

      {showRetryAllModal && (
        <div className="retry-modal-backdrop" role="presentation">
          <div
            className="retry-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="retry-all-modal-title"
          >
            <h3 id="retry-all-modal-title">Retry All Failed Invoices</h3>
            <p>Do you want to retry all failed invoices from all dates?</p>
            <div className="retry-modal-actions">
              <button
                className="btn btn-danger"
                onClick={() => {
                  setShowRetryAllModal(false);
                  handleRetryAllFailed();
                }}
              >
                OK
              </button>
              <button
                className="btn btn-secondary"
                onClick={() => setShowRetryAllModal(false)}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      <footer>
        SAP → INEBURA Automation
      </footer>
    </div>
  );
}

export default App;
 












