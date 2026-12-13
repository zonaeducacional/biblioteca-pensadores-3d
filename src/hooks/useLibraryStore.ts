import { useCallback, useEffect, useState } from 'react';
import {
  type BookNote,
  type Bookmark,
  type CollectionStats,
  type ReadingProgress,
  type StorageBackendMode,
  deleteNote as dbDeleteNote,
  exportFullBackupJson,
  getAllProgress,
  getBookmarks,
  getCollectionStats,
  getNotes,
  getStorageBackend,
  importFullBackupJson,
  initLibraryDb,
  saveProgress as dbSaveProgress,
  toggleBookmark as dbToggleBookmark,
  upsertNote as dbUpsertNote,
} from '../db/libraryDb';

export interface LibraryStore {
  ready: boolean;
  backend: StorageBackendMode;
  error: string | null;
  progressByBook: Record<string, ReadingProgress>;
  bookmarks: Bookmark[];
  notes: BookNote[];
  stats: CollectionStats;
  saveProgress: (bookId: string, page: number, totalPages: number) => Promise<void>;
  toggleBookmark: (bookId: string, page: number, label?: string) => Promise<void>;
  upsertNote: (
    note: Omit<BookNote, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }
  ) => Promise<void>;
  deleteNote: (id: string) => Promise<void>;
  exportBackup: () => Promise<string>;
  importBackup: (rawJson: string) => Promise<void>;
  refresh: () => Promise<void>;
}

const EMPTY_STATS: CollectionStats = {
  startedBooks: 0,
  completedBooks: 0,
  averagePercent: 0,
  totalNotes: 0,
  totalBookmarks: 0,
};

export function useLibraryStore(): LibraryStore {
  const [ready, setReady] = useState(false);
  const [backend, setBackend] = useState<StorageBackendMode>('memory-localstorage');
  const [error, setError] = useState<string | null>(null);
  const [progressByBook, setProgressByBook] = useState<Record<string, ReadingProgress>>({});
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [notes, setNotes] = useState<BookNote[]>([]);
  const [stats, setStats] = useState<CollectionStats>(EMPTY_STATS);

  const refresh = useCallback(async () => {
    const [p, b, n, s] = await Promise.all([
      getAllProgress(),
      getBookmarks(),
      getNotes(),
      getCollectionStats(),
    ]);
    setProgressByBook(p);
    setBookmarks(b);
    setNotes(n);
    setStats(s);
    setBackend(getStorageBackend());
  }, []);

  useEffect(() => {
    let active = true;
    initLibraryDb()
      .then(() => {
        if (!active) return;
        return refresh();
      })
      .then(() => {
        if (active) setReady(true);
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : 'Erro ao iniciar banco local.');
          setReady(true);
        }
      });

    return () => {
      active = false;
    };
  }, [refresh]);

  const saveProgress = useCallback(
    async (bookId: string, page: number, totalPages: number) => {
      const updated = await dbSaveProgress(bookId, page, totalPages);
      setProgressByBook((prev) => ({ ...prev, [bookId]: updated }));
      const nextStats = await getCollectionStats();
      setStats(nextStats);
    },
    []
  );

  const toggleBookmark = useCallback(async (bookId: string, page: number, label?: string) => {
    const nextBookmarks = await dbToggleBookmark(bookId, page, label);
    setBookmarks(nextBookmarks);
    const nextStats = await getCollectionStats();
    setStats(nextStats);
  }, []);

  const upsertNote = useCallback(
    async (note: Omit<BookNote, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }) => {
      await dbUpsertNote(note);
      const [nextNotes, nextStats] = await Promise.all([getNotes(), getCollectionStats()]);
      setNotes(nextNotes);
      setStats(nextStats);
    },
    []
  );

  const deleteNote = useCallback(async (id: string) => {
    await dbDeleteNote(id);
    const [nextNotes, nextStats] = await Promise.all([getNotes(), getCollectionStats()]);
    setNotes(nextNotes);
    setStats(nextStats);
  }, []);

  const exportBackup = useCallback(async () => {
    return exportFullBackupJson();
  }, []);

  const importBackup = useCallback(
    async (rawJson: string) => {
      await importFullBackupJson(rawJson);
      await refresh();
    },
    [refresh]
  );

  return {
    ready,
    backend,
    error,
    progressByBook,
    bookmarks,
    notes,
    stats,
    saveProgress,
    toggleBookmark,
    upsertNote,
    deleteNote,
    exportBackup,
    importBackup,
    refresh,
  };
}
