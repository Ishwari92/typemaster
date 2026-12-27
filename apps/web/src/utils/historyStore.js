import {
  loadLegacyHistory, removeLegacyHistory, sanitizeHistory, saveLegacyHistory,
} from './storage.js';

/*
 * Test history in IndexedDB.
 *   results: one summary per test, loaded in full for the statistics
 *   details: keystroke analysis per test, read only when needed
 * Without IndexedDB, summaries stay in LocalStorage as in version 1 and are
 * migrated the next time it is available.
 */
const DB_NAME = 'typemaster';
const DB_VERSION = 1;

let connection = null;

function openDatabase() {
  connection ??= new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      request.result.createObjectStore('results', { keyPath: 'id' });
      request.result.createObjectStore('details', { keyPath: 'id' });
    };
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const db = request.result;
      const release = () => {
        connection = null;
      };
      db.onclose = release;
      db.onversionchange = () => {
        db.close(); // let a newer version in another tab upgrade
        release();
      };
      resolve(db);
    };
  }).catch((error) => {
    connection = null;
    throw error;
  });
  return connection;
}

/** Runs `work` in one transaction and resolves once it is safely committed. */
async function transact(stores, mode, work) {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(stores, mode);
    const request = work(tx);
    tx.oncomplete = () => resolve(request?.result);
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });
}

async function readResults() {
  const rows = await transact('results', 'readonly', (tx) => tx.objectStore('results').getAll());
  return sanitizeHistory(rows).sort((a, b) => a.completedAt - b.completedAt);
}

/** Moves version 1 results over, deleting the old copy only once all are readable. */
async function migrateLegacyHistory() {
  const legacy = loadLegacyHistory();
  if (legacy.length === 0) return;
  await transact('results', 'readwrite', (tx) => {
    for (const result of legacy) tx.objectStore('results').put(result);
  });
  const saved = new Set((await readResults()).map((r) => r.id));
  if (legacy.every((r) => saved.has(r.id))) removeLegacyHistory();
}

/** All results, oldest first. */
export async function loadHistory() {
  try {
    await migrateLegacyHistory();
    return await readResults();
  } catch {
    return loadLegacyHistory();
  }
}

/** Saves a result and returns the full history, including other tabs' results. */
export async function addResult(result, details) {
  try {
    await transact(['results', 'details'], 'readwrite', (tx) => {
      tx.objectStore('results').put(result);
      if (details) tx.objectStore('details').put({ id: result.id, ...details });
    });
    return await readResults();
  } catch {
    const history = loadLegacyHistory();
    if (!history.some((r) => r.id === result.id)) history.push(result);
    saveLegacyHistory(history);
    return history;
  }
}

/** Keystroke analysis for these results. Those saved without any are left out. */
export async function loadDetails(ids) {
  try {
    const requests = [];
    await transact('details', 'readonly', (tx) => {
      for (const id of ids) requests.push(tx.objectStore('details').get(id));
    });
    return requests.map((request) => request.result).filter((d) => d?.chars && d.words);
  } catch {
    return []; // details are only kept in IndexedDB
  }
}

export async function clearHistory() {
  removeLegacyHistory();
  try {
    await transact(['results', 'details'], 'readwrite', (tx) => {
      tx.objectStore('results').clear();
      tx.objectStore('details').clear();
    });
  } catch {
    // No IndexedDB: the LocalStorage copy above was the only one.
  }
}
