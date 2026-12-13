import { useCallback, useEffect, useMemo, useState } from 'react';
import { Catalog2DView } from './components/catalog/Catalog2DView';
import { BookInspectDrawer } from './components/hud/BookInspectDrawer';
import { GlobalNotesModal } from './components/hud/GlobalNotesModal';
import { HoverCard } from './components/hud/HoverCard';
import { type DisciplineFilter, TopBar } from './components/hud/TopBar';
import { PdfReaderModal } from './components/reader/PdfReaderModal';
import { CATALOG, type BookItem } from './data/catalog';
import { useLibraryStore } from './hooks/useLibraryStore';
import type { InspectAnglePreset } from './scene/Book3D';
import type { CameraPreset } from './scene/CameraRig';
import { LibraryScene } from './scene/LibraryScene';

const THEME_KEY = 'biblioteca_pensadores_theme_v1';

export function App() {
  const store = useLibraryStore();

  const [theme, setTheme] = useState<'day' | 'night'>(() => {
    try {
      const saved = window.localStorage.getItem(THEME_KEY);
      if (saved === 'day' || saved === 'night') return saved;
    } catch {
      // Ignora
    }
    return 'night';
  });

  const [webglSupported, setWebglSupported] = useState(true);
  const [viewMode, setViewMode] = useState<'3d' | '2d'>('3d');
  const [searchQuery, setSearchQuery] = useState('');
  const [disciplineFilter, setDisciplineFilter] = useState<DisciplineFilter>('Todos');
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('overview');

  const [hoveredBook, setHoveredBook] = useState<BookItem | null>(null);
  const [selectedBook, setSelectedBook] = useState<BookItem | null>(null);
  const [inspectAngle, setInspectAngle] = useState<{
    preset: InspectAnglePreset;
    nonce: number;
  } | null>(null);

  const [readingState, setReadingState] = useState<{
    book: BookItem;
    initialPage: number;
  } | null>(null);

  const [globalNotesOpen, setGlobalNotesOpen] = useState(false);

  // Sincroniza classe .dark no root
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'night') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem(THEME_KEY, theme);
    } catch {
      // Ignora
    }
  }, [theme]);

  // Filtro unificado por texto + disciplina
  const filteredBooks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return CATALOG.filter((b) => {
      if (disciplineFilter !== 'Todos' && b.discipline !== disciplineFilter) {
        return false;
      }
      if (!q) return true;
      const hay = `${b.title} ${b.author} ${b.organizer} ${b.discipline}`.toLowerCase();
      return hay.includes(q);
    });
  }, [searchQuery, disciplineFilter]);

  const matchingBookIds = useMemo(
    () => new Set(filteredBooks.map((b) => b.id)),
    [filteredBooks]
  );

  const hasActiveFilter =
    searchQuery.trim().length > 0 || disciplineFilter !== 'Todos';

  const notesCountByBook = useMemo(() => {
    const map: Record<string, number> = {};
    for (const n of store.notes) {
      map[n.bookId] = (map[n.bookId] ?? 0) + 1;
    }
    return map;
  }, [store.notes]);

  const bookmarksCountByBook = useMemo(() => {
    const map: Record<string, number> = {};
    for (const bm of store.bookmarks) {
      map[bm.bookId] = (map[bm.bookId] ?? 0) + 1;
    }
    return map;
  }, [store.bookmarks]);

  const handleFilterChange = (next: DisciplineFilter) => {
    setDisciplineFilter(next);
    if (next === 'Todos') {
      setCameraPreset('overview');
    } else {
      setCameraPreset(next);
    }
  };

  const handleOpenReader = useCallback(
    (book: BookItem, explicitPage?: number) => {
      const savedPage = store.progressByBook[book.id]?.currentPage ?? 1;
      setHoveredBook(null);
      setReadingState({
        book,
        initialPage: explicitPage ?? savedPage,
      });
    },
    [store.progressByBook]
  );

  const handleWebglUnsupported = useCallback(() => {
    setWebglSupported(false);
    setViewMode('2d');
  }, []);

  const readerOpen = readingState !== null;

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-linen text-charcoalWarm dark:bg-nocturne dark:text-ivorySoft">
      <TopBar
        theme={theme}
        viewMode={viewMode}
        webglSupported={webglSupported}
        searchQuery={searchQuery}
        disciplineFilter={disciplineFilter}
        cameraPreset={cameraPreset}
        notesCount={store.notes.length}
        isInspecting={selectedBook !== null}
        onToggleTheme={() => setTheme((t) => (t === 'day' ? 'night' : 'day'))}
        onToggleViewMode={() =>
          setViewMode((m) => (m === '3d' ? '2d' : '3d'))
        }
        onSearchChange={setSearchQuery}
        onFilterChange={handleFilterChange}
        onCameraPresetChange={setCameraPreset}
        onOpenGlobalNotes={() => setGlobalNotesOpen(true)}
      />

      {viewMode === '3d' && webglSupported ? (
        <LibraryScene
          theme={theme}
          isPaused={readerOpen || globalNotesOpen}
          cameraPreset={cameraPreset}
          selectedBook={selectedBook}
          hoveredBook={hoveredBook}
          matchingBookIds={matchingBookIds}
          hasActiveFilter={hasActiveFilter}
          progressByBook={store.progressByBook}
          inspectAngle={inspectAngle}
          onHoverBook={setHoveredBook}
          onSelectBook={(b) => {
            setHoveredBook(null);
            setInspectAngle(null);
            setSelectedBook(b);
          }}
          onWebglUnsupported={handleWebglUnsupported}
        />
      ) : (
        <Catalog2DView
          books={filteredBooks}
          progressByBook={store.progressByBook}
          notesCountByBook={notesCountByBook}
          webglSupported={webglSupported}
          onInspectBook={(b) => setSelectedBook(b)}
          onOpenReader={(b) => handleOpenReader(b)}
        />
      )}

      {/* Card flutuante de hover na estante 3D */}
      {viewMode === '3d' && !selectedBook && !readerOpen && (
        <HoverCard
          book={hoveredBook}
          progress={hoveredBook ? store.progressByBook[hoveredBook.id] : undefined}
          notesCount={hoveredBook ? notesCountByBook[hoveredBook.id] ?? 0 : 0}
        />
      )}

      {/* Drawer de inspeção 3D */}
      {!readerOpen && (
        <BookInspectDrawer
          book={selectedBook}
          progress={selectedBook ? store.progressByBook[selectedBook.id] : undefined}
          notesCount={selectedBook ? notesCountByBook[selectedBook.id] ?? 0 : 0}
          bookmarksCount={
            selectedBook ? bookmarksCountByBook[selectedBook.id] ?? 0 : 0
          }
          onRotatePreset={(preset) =>
            setInspectAngle((prev) => ({
              preset,
              nonce: (prev?.nonce ?? 0) + 1,
            }))
          }
          onOpenReader={(b) => handleOpenReader(b)}
          onClose={() => setSelectedBook(null)}
        />
      )}

      {/* Visão consolidada de fichamento & backup */}
      <GlobalNotesModal
        open={globalNotesOpen}
        notes={store.notes}
        progressByBook={store.progressByBook}
        stats={store.stats}
        backend={store.backend}
        onClose={() => setGlobalNotesOpen(false)}
        onOpenBookAtPage={(b, page) => handleOpenReader(b, page)}
        onDeleteNote={store.deleteNote}
        onExportBackup={store.exportBackup}
        onImportBackup={store.importBackup}
      />

      {/* Leitor de PDF Imersivo */}
      {readingState && (
        <PdfReaderModal
          book={readingState.book}
          initialPage={readingState.initialPage}
          notes={store.notes.filter((n) => n.bookId === readingState.book.id)}
          bookmarks={store.bookmarks.filter(
            (bm) => bm.bookId === readingState.book.id
          )}
          onSaveProgress={store.saveProgress}
          onToggleBookmark={store.toggleBookmark}
          onUpsertNote={store.upsertNote}
          onDeleteNote={store.deleteNote}
          onClose={() => setReadingState(null)}
        />
      )}
    </div>
  );
}

export default App;
