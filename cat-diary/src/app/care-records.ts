import { Subject } from 'rxjs';

export const deletedRecord = new Subject<string>();

export const categories = [
  {
    label: 'Food & Water',
    legacy: 'Feed your cat',
    options: ['Dry food', 'Wet food', 'Fresh water', 'Treats', 'Medication'],
    photo: 'assets/care/feeding.png',
  },
  {
    label: 'Play & Bonding',
    legacy: 'Play with your cat',
    options: ['Wand toy', 'Ball', 'Cardboard box', 'Cuddle time'],
    photo: 'assets/care/playtime.png',
  },
  {
    label: 'Cleaning & Grooming',
    legacy: 'Scoop the litter box',
    options: ['Scoop litter', 'Brush fur', 'Bath'],
    photo: 'assets/care/litter-box.png',
  },
];

export interface CareRecord {
  date: string;
  completedTasks: string[];
  details?: Record<string, string[]>;
  fact?: string;
  rewardUnlocked?: boolean;
}

interface DailyFact {
  date: string;
  fact: string;
}

const storeName = 'careRecords';

// open IndexedDB and set up its stores
function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('cat-diary', 3);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(storeName)) {
        db.createObjectStore(storeName, { keyPath: 'date' });
      }
      if (!db.objectStoreNames.contains('activities')) {
        db.createObjectStore('activities', { keyPath: ['category', 'key'] });
      }
      db.createObjectStore('apiFacts', { keyPath: 'date' });
    };
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
  });
}

// wait for the transaction before closing the database
async function runTransaction<T>(
  mode: IDBTransactionMode,
  operation: (store: IDBObjectStore) => IDBRequest<T>,
  name = storeName,
): Promise<T> {
  const database = await openDatabase();
  try {
    return await new Promise<T>((resolve, reject) => {
      const transaction = database.transaction(name, mode);
      const request = operation(transaction.objectStore(name));
      transaction.oncomplete = () => resolve(request.result);
      transaction.onabort = () => reject(transaction.error ?? new Error('The care record transaction was aborted.'));
    });
  } finally {
    database.close();
  }
}

export interface CustomActivity {
  category: string;
  label: string;
}

export function listCustomActivities(): Promise<CustomActivity[]> {
  return runTransaction('readonly', (store) => store.getAll(), 'activities');
}

export async function addCustomActivity(category: string, label: string): Promise<void> {
  await runTransaction('readwrite', (store) => store.put({ category, label, key: label.toLowerCase() }), 'activities');
}

export async function removeCustomActivity({ category, label }: CustomActivity): Promise<void> {
  const key = [category, label.toLowerCase()];
  await runTransaction('readwrite', (store) => store.delete(key), 'activities');
}

// update old task names and keep unlocked rewards
function normalize(record: CareRecord): CareRecord {
  const completedTasks = record.completedTasks.map(
    (label) => categories.find((c) => c.legacy === label)?.label ?? label,
  );
  return {
    ...record,
    completedTasks,
    rewardUnlocked: Boolean(record.rewardUnlocked || record.fact || completedTasks.length === categories.length),
    fact: undefined,
  };
}

export async function readCareRecord(date: string): Promise<CareRecord | undefined> {
  const record = await runTransaction<CareRecord | undefined>('readonly', (store) => store.get(date));
  return record && normalize(record);
}

export async function deleteCareRecord(date: string): Promise<void> {
  await runTransaction('readwrite', (store) => store.delete(date));
  deletedRecord.next(date);
}

// match saved facts to history by date
export async function listCareRecords(): Promise<CareRecord[]> {
  const [records, rewards] = await Promise.all([
    runTransaction<CareRecord[]>('readonly', (store) => store.getAll()),
    runTransaction<DailyFact[]>('readonly', (store) => store.getAll(), 'apiFacts'),
  ]);
  const byDate = new Map(rewards.map((reward) => [reward.date, reward.fact]));
  return records.reverse().map((record) => {
    const saved = normalize(record);
    if (saved.rewardUnlocked) saved.fact = byDate.get(saved.date);
    return saved;
  });
}

// use the saved fact or fetch one for this date
export async function loadDailyFact(date: string): Promise<string> {
  const read = () => runTransaction<DailyFact | undefined>('readonly', (store) => store.get(date), 'apiFacts');
  const cached = await read();
  if (cached) return cached.fact;
  const response = await fetch('https://catfact.ninja/fact', { cache: 'no-store', signal: AbortSignal.timeout(8000) });
  if (!response.ok) throw new Error('Cat Facts is unavailable.');
  const data = await response.json();
  const fact = typeof data?.fact === 'string' ? data.fact.trim() : '';
  if (!fact) throw new Error('Missing cat fact.');
  try {
    await runTransaction('readwrite', (store) => store.add({ date, fact }), 'apiFacts');
  } catch (error) {
    const existing = await read();
    if (existing) return existing.fact;
    throw error;
  }
  return fact;
}

// save the checklist before fetching its reward
export async function saveCareRecord(record: CareRecord): Promise<CareRecord> {
  const saved = normalize(record);
  await runTransaction('readwrite', (store) => store.put(saved));
  if (saved.rewardUnlocked) {
    saved.fact = await loadDailyFact(saved.date).catch(() => undefined);
  }
  return saved;
}
