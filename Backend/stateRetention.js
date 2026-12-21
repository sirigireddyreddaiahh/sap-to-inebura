function isExpired(record, expirationTime, getTimestamp) {
  const timestamp = getTimestamp(record);
  return Number.isFinite(timestamp) && timestamp <= expirationTime;
}

export function pruneInvoiceState(
  state,
  { expirationTime, todayKey, getTimestamp }
) {
  let deletedRecords = 0;

  state.queue = state.queue.filter((item) => {
    if (["QUEUED", "PROCESSING"].includes(item.status)) {
      return true;
    }
    if (!isExpired(item, expirationTime, getTimestamp)) {
      return true;
    }
    deletedRecords += 1;
    return false;
  });

  for (const records of [state.sent, state.failed, state.duplicates]) {
    for (const [key, record] of Object.entries(records)) {
      if (isExpired(record, expirationTime, getTimestamp)) {
        delete records[key];
        deletedRecords += 1;
      }
    }
  }

  for (const snapshotDate of Object.keys(state.sapReceiptSnapshots)) {
    if (snapshotDate < todayKey) {
      delete state.sapReceiptSnapshots[snapshotDate];
      deletedRecords += 1;
    }
  }

  return deletedRecords;
}

export function pruneManualReconciliationState(
  state,
  { expirationTime, getTimestamp }
) {
  const previousLength = state.queue.length;
  state.queue = state.queue.filter((item) => {
    if (["QUEUED", "PROCESSING"].includes(item.status)) {
      return true;
    }
    return !isExpired(item, expirationTime, getTimestamp);
  });

  let progressExpired = false;
  if (state.progress && state.progress.status !== "RUNNING") {
    const progressRecord = {
      completedAt: state.progress.completedAt,
      startedAt: state.progress.startedAt,
    };
    if (isExpired(progressRecord, expirationTime, getTimestamp)) {
      state.progress = null;
      progressExpired = true;
    }
  }

  return {
    removedQueueRecords: previousLength - state.queue.length,
    progressExpired,
  };
}
