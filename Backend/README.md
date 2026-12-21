# Current runtime and storage status

- The active Node.js server is `server.js`; RV, DR, DG, and DZ invoice workflows remain in that server.
- Temporary invoice state is stored in `data/state.json` (or `STATE_DIR/state.json` when `STATE_DIR` is configured). Manual reconciliation progress uses `manual-reconciliation.json` in the same directory.
- Terminal operational records expire after 24 hours. Queued and processing records are retained until resolved. Prepared PDFs keep the existing five-day cleanup.
- `state.json` remains the operational source for invoice processing and application reads. SAP CBO is used only as a secondary tracking store; existing state is not migrated.
- On Cloud Foundry, startup fails closed unless `STATE_DIR` and `STATE_STORAGE_DURABLE=true` are set. These settings are an operator assertion, not proof that the mount is persistent. BTP deployment/cutover remains blocked until the volume service and mount are verified.
- Historical date-range reconciliation is blocked with HTTP 503 until the INEBURA delivery lookup, pagination, accepted-status semantics, and idempotency behavior are verified. No missing-only sends are enabled.
- The 20,000-invoice/day target is not a proven capacity; the included load test is synthetic and does not validate SAP, INEBURA, BTP disk, or persistence performance.

## SAP CBO first-stage invoice tracking

The backend uses `cboStorage.js` for OData V2 access to entity set `YY1_SAP_INEBURA_API`, using `InvoiceKey` as the semantic business key and the `YY1_SAP_INEBURA_APISap_upsert` POST function import. CBO is not used to serve dashboard/history/search endpoints and does not replace `state.json`.

Configure `CBO_BASE_URL`, `CBO_ENTITY_SET`, `CBO_USERNAME`, `CBO_PASSWORD`, and `CBO_RETENTION_DAYS=30` in `Backend/.env`. The CBO URL must use HTTPS. Read-only Basic authentication and CSRF-token retrieval were verified. One isolated synthetic test upsert was attempted; it returned HTTP 404 and was not retried. No live upsert has succeeded.

Set `CBO_WRITES_ENABLED=false` until SAP confirms the live function-import runtime and a write test is explicitly approved. `true` enables only final-status CBO writes (`SENT`, `FAILED`, `DUPLICATE`); QUEUED and PROCESSING events are never staged or sent.

### SAP Gateway function-import incident

- SAP Gateway reported `Invalid Function Import Parameter 'InvoiceDate'` (error code `00505692409C1ED98BC56577A40755A7`), transaction ID `6DFFBDC8ADC500E0E006B0A6B2267B67`, timestamp `20261128054818.5480370` as reported by SAP.
- The failed test request used POST to `YY1_SAP_INEBURA_API_CDS/YY1_SAP_INEBURA_APISap_upsert`, with an empty body and query-string parameters. The captured URI did not contain `InvoiceDate`. The request originated from the isolated test script, not a running invoice workflow.
- The current live OData V2 metadata advertises 34 function-import parameters. Their names and EDM types match `cboStorage.js`; `InvoiceDate` is declared as `Edm.DateTime`. The current backend tracking-record builder does not populate `InvoiceDate`.
- The error therefore does not establish a client-side `InvoiceDate` serialization defect. A mismatch or validation requirement in the deployed SAP runtime is possible but is not confirmed. Do not add `InvoiceDate` or change the client based on this error alone.
- SAP administrator confirmation is pending: compare the deployed function-import runtime signature and activation/cache state with the currently served `$metadata`, and determine why the runtime reports a parameter absent from the captured request. Do not retry any write until SAP confirms the cause and a new test is approved.

Only newly queued, same-day invoices created on or after 28 November 2026 are eligible for a CBO create. The integration does not scan or migrate `state.json`. New status events are durably staged in `data/cbo-outbox.json` and retried after CBO errors; CBO network operations are asynchronous and limited to four concurrent requests. Queueing, SAP fetching, PDF preparation, INEBURA submission, and existing API response formats remain backed by the existing workflow.

Retention is configured for 30 days and uses `SentAt`, `FailedAt`, or `DuplicateAt` according to the terminal status. The `findExpiredRecords()` helper only returns eligible candidates; it does not send DELETE requests and is not scheduled. It excludes active and retry-blocked records and accepts a protected-key set for invoices still needed for retry or reconciliation. No candidate scan or deletion currently runs automatically. SAP metadata does not advertise deletion support, so automatic cleanup must remain disabled until SAP confirms the operation and it is separately approved and tested.

Run the local mocked CBO checks from `Backend` with `node --test cboStorage.test.js`. They cover OData function-import request construction, duplicate lookup, status updates, pagination, and read-only retention selection. The CBO service's page/rate limits, function-import write behavior, and capacity at 20,000 invoices per day have not been verified; do not treat the target volume as supported without an approved load test.

The integration notes below include historical verification details. In particular, references to separate `creditNote.js` or `DZinvoice.js` modules do not describe files in the current checkout.

# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is enabled on this template. See [this documentation](https://react.dev/learn/react-compiler) for more information.

Note: This will impact Vite dev & build performances.
You can also try [the experimental native React Compiler support in plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react/README.md#rust-react-compiler) by using `compiler: true` in the plugin options instead of using the Babel plugin.

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.

## Client-specific INEBURA tokens

The integration selects the INEBURA token using the payload's `Client`, which is mapped from the SAP profit center by `getClientFromProfitCenter()` in `server.js`. Configure one environment variable per client:

- `INEBURA_TOKEN_IFM`
- `INEBURA_TOKEN_FOOD`
- `INEBURA_TOKEN_ARCHER`
- `INEBURA_TOKEN_HOFINCONS`

The matching token is required for each client. If a client mapping or token is missing, processing fails explicitly rather than using another client's token.

## SAP city sent to INEBURA

The invoice `City` field uses only SAP's `CityName`. Postal code is sent separately and is never used as a fallback for `City`. If SAP's `CityName` is blank, invoice preparation fails required-field validation.

## Signed SAP invoice attachments

The integration fetches the GOS PDF from `API_CV_ATTACHMENT_SRV/AttachmentContentSet(...)/$value` and sends those PDF bytes to INEBURA. The SAP billing document number is used as `LinkedSAPObjectKey`; the generated billing PDF endpoint is not used as a fallback.

The RV/DR AR Aging response can omit `ReferenceDocument`. For RV rows with a missing value, the backend performs a read-only lookup through the configured `SAP_DZ_API_PATH` ZFBL5N entity using the existing DZ SAP credentials. It matches by company code, accounting document, and `DocumentReferenceID`, and checks fiscal year when both sources provide it. Only one unique SAP `ReferenceDocument` is accepted; missing or ambiguous matches remain blocked. `AssignmentReference` is never used as a PDF-key fallback.

The attachment key defaults are the values configured in `server.js` from the SAP attachment URL supplied for this integration. Override them in the backend environment when they change:

- `SAP_SIGNED_ATTACHMENT_PATH`
- `SAP_ATTACHMENT_DOC_TYPE`
- `SAP_ATTACHMENT_DOC_NUMBER`
- `SAP_ATTACHMENT_DOC_VERSION`
- `SAP_ATTACHMENT_DOC_PART`
- `SAP_ATTACHMENT_LOGICAL_DOCUMENT`
- `SAP_ATTACHMENT_ARCHIVE_DOCUMENT_ID`
- `SAP_ATTACHMENT_BUSINESS_OBJECT_TYPE`

RV invoices fail preparation if SAP does not return a PDF attachment. DR invoices retain the existing data-only behavior when SAP responds that no attachment exists. In Daily Invoice History, **Signed PDF** shows whether the PDF was included in a successfully accepted INEBURA request; verify the actual stored attachment in INEBURA for end-to-end confirmation. The integration checks that SAP returned PDF bytes, but does not independently validate the PDF's cryptographic signature.

## DG + DZ Credit and Collection Automation

The application runs one Express server on port 5000. `server.js` retains the invoice workflow and accepts only RV and DR. Invoice queue items, history, status, manual checks, and retries are filtered to those two SAP document types. Old DZ records in the invoice state file are left untouched and are not processed or shown in the invoice dashboard.

`creditNote.js` registers `/api/credit-collection/...` on that same Express app; it does not start a server. It keeps three independent, file-backed workflows: DG Credit Notes, DZ Advance, and DZ On Account. The ZFBL5N entity metadata verified `SpecialGLCode` as the Special G/L field. The routing helper groups line items by `CompanyCode|FiscalYear|AccountingDocument`; DG includes open and cleared lines. For DZ, `SpecialGLCode === "A"` is Advance and blank/other values are On Account; missing properties and conflicting line-item values are rejected.

Read-only ZFBL5N synchronization requires `SAP_ZFBL5N_BASE_URL`, `SAP_ZFBL5N_USERNAME`, and `SAP_ZFBL5N_PASSWORD` for every page request; it never falls back to invoice credentials. Invoice requests continue to use `SAP_BASE_URL`, `SAP_USERNAME`, and `SAP_PASSWORD`. `SAP_ZFBL5N_PATH` points to the ZFBL5N entity; `SAP_ZFBL5N_PAGE_SIZE` bounds each request. The SAP query requests DG/DZ records and follows OData next links; returned rows are then restricted to Company Code `1000` before routing or preview. A bounded live probe with CompanyCode in the SAP filter timed out, while the same date/type query without that filter returned HTTP 200, so the company filter is applied locally instead. `$skip` is used when SAP returns a full page without a next link. It applies no open/cleared filter and does not substitute the AR Aging API. Persisted records and totals from other company codes are not shown; unscoped legacy totals are withheld until a fresh Company Code 1000 sync. PostingDate values in SAP's `/Date(milliseconds)/` format are converted to an exact UTC calendar date for previews. Automatic DG/DZ sync now queries only today's PostingDate in Asia/Kolkata each interval; older PostingDate ranges remain available through manual SAP preview. This keeps the automatic one-minute read bounded while preserving explicit historical reconciliation.

The existing IFM-only Credit Note token variables are present in `.env`; their values are not logged or documented here. DG/DZ status exposes the existing `SAP_SIGNED_ATTACHMENT_PATH` (`API_CV_ATTACHMENT_SRV/AttachmentContentSet`) as a URL on the ZFBL5N SAP host. The attachment object-key mapping from a ZFBL5N DG document is not verified, so the endpoint is not queried with guessed keys. The CN request configuration uses multipart `record` and singular PDF field `file`, as confirmed by the supplied Postman request. However, the ZFBL5N-to-CN payload mapping, matching PDF lookup, and actual acceptance/rejection response are not verified. No DZ Postman collection, endpoint, payload, or response contract is present in this workspace. Sending and retry remain blocked; HTTP 200 alone is never treated as success. The manual start endpoint returns HTTP 503 with the blocker details while processing is disabled; the dashboard disables Confirm Push in that state rather than issuing a failing request.

The pause is an explicit safety lock, not a SAP sync error: `isProcessingEnabled()` currently returns `false`, `processDueItems()` immediately returns the integration blockers without processing, and manual-start/retry/process routes return HTTP 503. `GET /api/credit-collection/status` exposes `sendingGate` verification flags and request configuration without exposing token values. A read-only check for DG `1626001627` returned HTTP 200 and a single ZFBL5N row (`CompanyCode=1000`, `FiscalYear=2026`, `AccountingDocumentType=DG`). Attachment metadata confirms the `AttachmentContentSet` key includes `LinkedSAPObjectKey` and `BusinessObjectTypeName`, but exact and substring searches for the SAP document number and its returned reference candidates found zero rows. No PDF was retrieved or validated. The endpoint, multipart field names, timeout, and configured IFM token variable exist in `.env`; `creditNote.js` has no multipart sender and no verified response handling, so no live INEBURA POST was made. Do not treat the configured token as accepted/verified until a safe controlled request is authorized and its actual response is examined.

`applyCreditCollectionPayloadRules()` applies only to a copy of an already-mapped outgoing DG/DZ payload: it maps DG to `CN` for the outgoing `Document Type`, defaults an empty DZ `City` to `Bangalore, KA`, and falls back from an empty `Invoice Date` to SAP `PostingDate` using the existing stored payload format (`DD-MM-YYYY`). The SAP/internal document type is not changed. This does not verify the live INEBURA contract or enable sending.

The DG/DZ routes include `GET /api/credit-collection/status`, `POST /api/credit-collection/sync`, manual date-range preview, daily history, and guarded manual-start/retry/process operations. Manual preview applies the selected range to SAP using the verified `PostingDate` field and runs independently of the unfiltered automatic read, so it does not wait for full pagination. It also refuses to proceed if returned records lack a usable `PostingDate`. Status refresh is read-only and reports when automatic sync is running. The legacy `credit-note-state.json` file is never overwritten; its history is surfaced as legacy status but is not merged because those entries lack `FiscalYear`, required for the SAP document key.

The shared invoice SAP credentials previously returned HTTP 403 for ZFBL5N. The dedicated ZFBL5N credentials now configured in `.env` succeeded for a bounded exact-document read (HTTP 200); a complete paginated sync has not been live-verified. Run focused routing and persistence tests with `node --test creditNote.test.js`. INEBURA contracts and DG PDF lookup still require verification before sending can safely be enabled.

## DZ Invoice Integration

`DZinvoice.js` is the separate DZ invoice workflow. `server.js` imports and starts it with the existing Express app before the existing listener; it does not create another server or port. RV/DR invoice processing and the separate DG/DZ credit-collection workflow are not changed by this module.

DZ reads up to 5000 records from the `SAP_DZ_API_PATH` ZFBL5N entity using `SAP_BASE_URL` and the separate `SAP_DZ_USERNAME` / `SAP_DZ_PASSWORD` credentials. It filters `AccountingDocumentType === "DZ"` and stores its queue, retries, and sent-document keys in `data/dz-invoice-state.json`. Queue status is available at `GET /api/dz/status`.

DZ uses the existing profit-center-to-client mapping and matching `INEBURA_TOKEN_*` token. It sends a JSON invoice array to the existing INEBURA invoice endpoint, checks the response result before marking an item sent, and makes no SAP attachment/PDF requests. The SAP amount is copied without changing its sign; `SpecialGLCode === "A"` maps to `Special GL: Advance`, and all other values map to `Special GL: On Account`. Blank City/State values default to `Bangalore` / `KA`.

The SAP DZ path, page limit, and dedicated credentials are already present in `.env`. Configure `DZ_AUTO_SYNC_ENABLED`, `DZ_AUTO_SYNC_MINUTES`, `DZ_DELAY_MINUTES`, `DZ_PREPARATION_DELAY_MINUTES`, `DZ_PROCESS_CHECK_SECONDS`, and `DZ_PROCESS_CONCURRENCY` there to control automatic sync and queue timing.

The DZ dashboard uses these routes on the existing Express app: `GET /api/dz/status`, `POST /api/dz/sync`, `POST /api/dz/process-now`, `POST /api/dz/retry-failed` (optionally with `{ "keys": ["company|year|document"] }`), `GET /api/dz/failed`, `GET /api/dz/history?date=YYYY-MM-DD`, and `DELETE /api/dz/queue/:key`. Manual processing honors the configured queue delay; retry re-queues with the configured preparation and send delays.
