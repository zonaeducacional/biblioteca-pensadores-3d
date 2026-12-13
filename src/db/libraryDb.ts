import * as duckdb from '@duckdb/duckdb-wasm';
import duckdb_wasm_mvp from '@duckdb/duckdb-wasm/dist/duckdb-mvp.wasm?url';
import mvp_worker from '@duckdb/duckdb-wasm/dist/duckdb-browser-mvp.worker.js?url';
import duckdb_wasm_eh from '@duckdb/duckdb-wasm/dist/duckdb-eh.wasm?url';
import eh_worker from '@duckdb/duckdb-wasm/dist/duckdb-browser-eh.worker.js?url';
import type { BookItem } from '../data/catalog';
import { CATALOG } from '../data/catalog';

export interface ReadingProgress {
  bookId: string;
  currentPage: number;
  totalPages: number;
  percent: number;
  lastReadAt: string;
}

export interface Bookmark {
  id: string;
  bookId: string;
  page: number;
  label: string;
  createdAt: string;
}

export interface BookNote {
  id: string;
  bookId: string;
  page: number;
  quote: string;
  content: string;
  tags: string;
  createdAt: string;
  updatedAt: string;
}

export interface CollectionStats {
  startedBooks: number;
  completedBooks: number;
  averagePercent: number;
  totalNotes: number;
  totalBookmarks: number;
}

export type StorageBackendMode = 'opfs' | 'memory-localstorage';

interface SnapshotPayload {
  version: number;
  exportedAt: string;
  progress: ReadingProgress[];
  bookmarks: Bookmark[];
  notes: BookNote[];
}

const SNAPSHOT_STORAGE_KEY = 'biblioteca_pensadores_3d_v1';

const MANUAL_BUNDLES: duckdb.DuckDBBundles = {
  mvp: {
    mainModule: duckdb_wasm_mvp,
    mainWorker: mvp_worker,
  },
  eh: {
    mainModule: duckdb_wasm_eh,
    mainWorker: eh_worker,
  },
};

let dbPromise: Promise<void> | null = null;
let dbInstance: duckdb.AsyncDuckDB | null = null;
let dbConn: duckdb.AsyncDuckDBConnection | null = null;
let dbWorker: Worker | null = null;
let storageBackend: StorageBackendMode = 'memory-localstorage';

function esc(value: string): string {
  return `'${value.replace(/'/g, "''")}'`;
}

function nowIso(): string {
  return new Date().toISOString();
}

function createId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

async function createSchema(conn: duckdb.AsyncDuckDBConnection): Promise<void> {
  await conn.query(`
    CREATE TABLE IF NOT EXISTS reading_progress (
      book_id VARCHAR PRIMARY KEY,
      current_page INTEGER NOT NULL,
      total_pages INTEGER NOT NULL,
      percent DOUBLE NOT NULL,
      last_read_at VARCHAR NOT NULL
    );
  `);
  await conn.query(`
    CREATE TABLE IF NOT EXISTS bookmarks (
      id VARCHAR PRIMARY KEY,
      book_id VARCHAR NOT NULL,
      page INTEGER NOT NULL,
      label VARCHAR NOT NULL,
      created_at VARCHAR NOT NULL
    );
  `);
  await conn.query(`
    CREATE TABLE IF NOT EXISTS notes (
      id VARCHAR PRIMARY KEY,
      book_id VARCHAR NOT NULL,
      page INTEGER NOT NULL,
      quote VARCHAR NOT NULL,
      content VARCHAR NOT NULL,
      tags VARCHAR NOT NULL,
      created_at VARCHAR NOT NULL,
      updated_at VARCHAR NOT NULL
    );
  `);
}

function readLocalSnapshot(): SnapshotPayload | null {
  try {
    const raw = window.localStorage.getItem(SNAPSHOT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SnapshotPayload;
    if (!parsed || typeof parsed !== 'object') return null;
    return {
      version: 1,
      exportedAt: parsed.exportedAt || nowIso(),
      progress: Array.isArray(parsed.progress) ? parsed.progress : [],
      bookmarks: Array.isArray(parsed.bookmarks) ? parsed.bookmarks : [],
      notes: Array.isArray(parsed.notes) ? parsed.notes : [],
    };
  } catch {
    return null;
  }
}

async function hydrateFromSnapshot(
  conn: duckdb.AsyncDuckDBConnection,
  snapshot: SnapshotPayload
): Promise<void> {
  for (const p of snapshot.progress) {
    await conn.query(`
      INSERT OR REPLACE INTO reading_progress (book_id, current_page, total_pages, percent, last_read_at)
      VALUES (${esc(p.bookId)}, ${Math.max(1, Number(p.currentPage) || 1)}, ${Math.max(
        1,
        Number(p.totalPages) || 1
      )}, ${Number(p.percent) || 0}, ${esc(p.lastReadAt || nowIso())});
    `);
  }
  for (const b of snapshot.bookmarks) {
    await conn.query(`
      INSERT OR REPLACE INTO bookmarks (id, book_id, page, label, created_at)
      VALUES (${esc(b.id)}, ${esc(b.bookId)}, ${Math.max(1, Number(b.page) || 1)}, ${esc(
        b.label || `Página ${b.page}`
      )}, ${esc(b.createdAt || nowIso())});
    `);
  }
  for (const n of snapshot.notes) {
    await conn.query(`
      INSERT OR REPLACE INTO notes (id, book_id, page, quote, content, tags, created_at, updated_at)
      VALUES (${esc(n.id)}, ${esc(n.bookId)}, ${Math.max(1, Number(n.page) || 1)}, ${esc(
        n.quote || ''
      )}, ${esc(n.content || '')}, ${esc(n.tags || '')}, ${esc(n.createdAt || nowIso())}, ${esc(
        n.updatedAt || nowIso()
      )});
    `);
  }
}

async function persistSnapshotMirror(): Promise<void> {
  if (!dbConn) return;
  try {
    const progressMap = await getAllProgress();
    const bookmarks = await getBookmarks();
    const notes = await getNotes();
    const payload: SnapshotPayload = {
      version: 1,
      exportedAt: nowIso(),
      progress: Object.values(progressMap),
      bookmarks,
      notes,
    };
    window.localStorage.setItem(SNAPSHOT_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignora caso localStorage esteja indisponível
  }
}

async function setupDuckDb(): Promise<void> {
  const bundle = await duckdb.selectBundle(MANUAL_BUNDLES);
  if (!bundle.mainWorker) {
    throw new Error('Worker do DuckDB-Wasm não encontrado.');
  }

  dbWorker = new Worker(bundle.mainWorker);
  const logger = new duckdb.VoidLogger();
  const db = new duckdb.AsyncDuckDB(logger, dbWorker);
  await db.instantiate(bundle.mainModule, bundle.pthreadWorker);

  let usedOpfs = false;
  if (typeof navigator !== 'undefined' && navigator.storage && 'getDirectory' in navigator.storage) {
    try {
      await db.open({
        path: 'opfs://biblioteca_pensadores.db',
        accessMode: duckdb.DuckDBAccessMode.READ_WRITE,
      });
      usedOpfs = true;
    } catch {
      await db.open({ path: ':memory:' });
    }
  } else {
    await db.open({ path: ':memory:' });
  }

  dbInstance = db;
  dbConn = await db.connect();
  storageBackend = usedOpfs ? 'opfs' : 'memory-localstorage';
  await createSchema(dbConn);

  const existingProgress = await getAllProgress();
  const hasAnyData =
    Object.keys(existingProgress).length > 0 ||
    (await getBookmarks()).length > 0 ||
    (await getNotes()).length > 0;

  if (!hasAnyData) {
    const snapshot = readLocalSnapshot();
    if (snapshot) {
      await hydrateFromSnapshot(dbConn, snapshot);
    }
  }
}

export async function initLibraryDb(): Promise<void> {
  if (!dbPromise) {
    dbPromise = setupDuckDb().catch((err) => {
      dbPromise = null;
      throw err;
    });
  }
  await dbPromise;
}

export function getStorageBackend(): StorageBackendMode {
  return storageBackend;
}

function getConn(): duckdb.AsyncDuckDBConnection {
  if (!dbConn) {
    throw new Error('Banco DuckDB ainda não inicializado.');
  }
  return dbConn;
}

export async function getAllProgress(): Promise<Record<string, ReadingProgress>> {
  await initLibraryDb();
  const result = await getConn().query(
    `SELECT book_id, current_page, total_pages, percent, last_read_at FROM reading_progress;`
  );
  const rows = result.toArray().map((r) => r.toJSON());
  const out: Record<string, ReadingProgress> = {};
  for (const row of rows) {
    out[String(row.book_id)] = {
      bookId: String(row.book_id),
      currentPage: Number(row.current_page),
      totalPages: Number(row.total_pages),
      percent: Number(row.percent),
      lastReadAt: String(row.last_read_at),
    };
  }
  return out;
}

export async function saveProgress(
  bookId: string,
  currentPage: number,
  totalPages: number
): Promise<ReadingProgress> {
  await initLibraryDb();
  const safeTotal = Math.max(1, Math.round(totalPages));
  const safePage = Math.min(safeTotal, Math.max(1, Math.round(currentPage)));
  const percent = Number(((safePage / safeTotal) * 100).toFixed(1));
  const timestamp = nowIso();

  await getConn().query(`
    INSERT OR REPLACE INTO reading_progress (book_id, current_page, total_pages, percent, last_read_at)
    VALUES (${esc(bookId)}, ${safePage}, ${safeTotal}, ${percent}, ${esc(timestamp)});
  `);

  await persistSnapshotMirror();
  return {
    bookId,
    currentPage: safePage,
    totalPages: safeTotal,
    percent,
    lastReadAt: timestamp,
  };
}

export async function getBookmarks(bookId?: string): Promise<Bookmark[]> {
  await initLibraryDb();
  const where = bookId ? `WHERE book_id = ${esc(bookId)}` : '';
  const result = await getConn().query(
    `SELECT id, book_id, page, label, created_at FROM bookmarks ${where} ORDER BY page ASC, created_at DESC;`
  );
  return result
    .toArray()
    .map((r) => r.toJSON())
    .map((row) => ({
      id: String(row.id),
      bookId: String(row.book_id),
      page: Number(row.page),
      label: String(row.label),
      createdAt: String(row.created_at),
    }));
}

export async function toggleBookmark(
  bookId: string,
  page: number,
  label?: string
): Promise<Bookmark[]> {
  await initLibraryDb();
  const safePage = Math.max(1, Math.round(page));
  const existing = await getConn().query(
    `SELECT id FROM bookmarks WHERE book_id = ${esc(bookId)} AND page = ${safePage} LIMIT 1;`
  );
  const existingRows = existing.toArray();
  if (existingRows.length > 0) {
    const id = String(existingRows[0].toJSON().id);
    await getConn().query(`DELETE FROM bookmarks WHERE id = ${esc(id)};`);
  } else {
    const id = createId('bm');
    const cleanLabel = (label || `Página ${safePage}`).trim();
    await getConn().query(`
      INSERT INTO bookmarks (id, book_id, page, label, created_at)
      VALUES (${esc(id)}, ${esc(bookId)}, ${safePage}, ${esc(cleanLabel)}, ${esc(nowIso())});
    `);
  }
  await persistSnapshotMirror();
  return getBookmarks();
}

export async function getNotes(bookId?: string): Promise<BookNote[]> {
  await initLibraryDb();
  const where = bookId ? `WHERE book_id = ${esc(bookId)}` : '';
  const result = await getConn().query(
    `SELECT id, book_id, page, quote, content, tags, created_at, updated_at FROM notes ${where} ORDER BY page ASC, updated_at DESC;`
  );
  return result
    .toArray()
    .map((r) => r.toJSON())
    .map((row) => ({
      id: String(row.id),
      bookId: String(row.book_id),
      page: Number(row.page),
      quote: String(row.quote),
      content: String(row.content),
      tags: String(row.tags),
      createdAt: String(row.created_at),
      updatedAt: String(row.updated_at),
    }));
}

export async function upsertNote(
  note: Omit<BookNote, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }
): Promise<BookNote> {
  await initLibraryDb();
  const timestamp = nowIso();
  const id = note.id || createId('note');
  let createdAt = timestamp;

  if (note.id) {
    const existing = await getConn().query(
      `SELECT created_at FROM notes WHERE id = ${esc(note.id)} LIMIT 1;`
    );
    const rows = existing.toArray();
    if (rows.length > 0) {
      createdAt = String(rows[0].toJSON().created_at);
    }
  }

  const safePage = Math.max(1, Math.round(note.page));
  const cleanQuote = note.quote.trim();
  const cleanContent = note.content.trim();
  const cleanTags = note.tags.trim();

  await getConn().query(`
    INSERT OR REPLACE INTO notes (id, book_id, page, quote, content, tags, created_at, updated_at)
    VALUES (${esc(id)}, ${esc(note.bookId)}, ${safePage}, ${esc(cleanQuote)}, ${esc(
      cleanContent
    )}, ${esc(cleanTags)}, ${esc(createdAt)}, ${esc(timestamp)});
  `);

  await persistSnapshotMirror();
  return {
    id,
    bookId: note.bookId,
    page: safePage,
    quote: cleanQuote,
    content: cleanContent,
    tags: cleanTags,
    createdAt,
    updatedAt: timestamp,
  };
}

export async function deleteNote(id: string): Promise<void> {
  await initLibraryDb();
  await getConn().query(`DELETE FROM notes WHERE id = ${esc(id)};`);
  await persistSnapshotMirror();
}

export async function getCollectionStats(): Promise<CollectionStats> {
  await initLibraryDb();
  const progressRes = await getConn().query(`
    SELECT
      COUNT(*) AS started_books,
      SUM(CASE WHEN percent >= 99.5 THEN 1 ELSE 0 END) AS completed_books,
      COALESCE(SUM(percent), 0) AS sum_percent
    FROM reading_progress;
  `);
  const notesRes = await getConn().query(`SELECT COUNT(*) AS total_notes FROM notes;`);
  const bmRes = await getConn().query(`SELECT COUNT(*) AS total_bookmarks FROM bookmarks;`);

  const pRow = progressRes.toArray()[0]?.toJSON() ?? {};
  const nRow = notesRes.toArray()[0]?.toJSON() ?? {};
  const bRow = bmRes.toArray()[0]?.toJSON() ?? {};

  const startedBooks = Number(pRow.started_books || 0);
  const completedBooks = Number(pRow.completed_books || 0);
  const sumPercent = Number(pRow.sum_percent || 0);
  const averagePercent = Number((sumPercent / CATALOG.length).toFixed(1));

  return {
    startedBooks,
    completedBooks,
    averagePercent,
    totalNotes: Number(nRow.total_notes || 0),
    totalBookmarks: Number(bRow.total_bookmarks || 0),
  };
}

export async function exportBookNotesMarkdown(book: BookItem): Promise<string> {
  const [notes, bookmarks, progressMap] = await Promise.all([
    getNotes(book.id),
    getBookmarks(book.id),
    getAllProgress(),
  ]);
  const progress = progressMap[book.id];

  const lines: string[] = [
    `# Fichamento — ${book.title}`,
    '',
    `- **Pensador**: ${book.author}`,
    `- **Disciplina**: ${book.discipline}`,
    `- **Organizador(es)**: ${book.organizer}`,
    `- **Coordenação Geral**: ${book.coordinator}`,
    `- **Total de páginas**: ${book.totalPages}`,
    progress
      ? `- **Progresso registrado**: Página ${progress.currentPage} de ${progress.totalPages} (${progress.percent}%)`
      : `- **Progresso registrado**: Não iniciado`,
    `- **Exportado em**: ${new Date().toLocaleString('pt-BR')}`,
    '',
  ];

  if (bookmarks.length > 0) {
    lines.push('## Marcadores de Página', '');
    for (const bm of bookmarks) {
      lines.push(`- Página **${bm.page}** — ${bm.label}`);
    }
    lines.push('');
  }

  lines.push('## Anotações e Citações', '');
  if (notes.length === 0) {
    lines.push('_Nenhuma anotação registrada para esta obra até o momento._');
  } else {
    for (const note of notes) {
      lines.push(`### Página ${note.page}`);
      if (note.tags) {
        lines.push(`_Palavras-chave: ${note.tags}_`);
      }
      if (note.quote) {
        lines.push('', `> ${note.quote.replace(/\n/g, '\n> ')}`);
      }
      if (note.content) {
        lines.push('', note.content);
      }
      lines.push('');
    }
  }

  return lines.join('\n');
}

export async function exportFullBackupJson(): Promise<string> {
  await initLibraryDb();
  const [progressMap, bookmarks, notes] = await Promise.all([
    getAllProgress(),
    getBookmarks(),
    getNotes(),
  ]);
  const payload: SnapshotPayload = {
    version: 1,
    exportedAt: nowIso(),
    progress: Object.values(progressMap),
    bookmarks,
    notes,
  };
  return JSON.stringify(payload, null, 2);
}

export async function importFullBackupJson(rawJson: string): Promise<void> {
  await initLibraryDb();
  const parsed = JSON.parse(rawJson) as SnapshotPayload;
  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Arquivo de backup inválido.');
  }
  const normalized: SnapshotPayload = {
    version: 1,
    exportedAt: parsed.exportedAt || nowIso(),
    progress: Array.isArray(parsed.progress) ? parsed.progress : [],
    bookmarks: Array.isArray(parsed.bookmarks) ? parsed.bookmarks : [],
    notes: Array.isArray(parsed.notes) ? parsed.notes : [],
  };
  await hydrateFromSnapshot(getConn(), normalized);
  await persistSnapshotMirror();
}

export async function disposeLibraryDb(): Promise<void> {
  if (dbConn) {
    await dbConn.close();
    dbConn = null;
  }
  if (dbInstance) {
    await dbInstance.terminate();
    dbInstance = null;
  }
  if (dbWorker) {
    dbWorker.terminate();
    dbWorker = null;
  }
  dbPromise = null;
}
