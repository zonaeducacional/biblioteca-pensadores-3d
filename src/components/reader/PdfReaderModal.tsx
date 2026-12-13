import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import type { PDFDocumentProxy } from 'pdfjs-dist';
import type { BookItem } from '../../data/catalog';
import type { BookNote, Bookmark } from '../../db/libraryDb';
import { resolveAssetUrl } from '../../utils/assets';
import { NotebookSidebar } from './NotebookSidebar';
import { type FitMode, PdfPageCanvas, type VisualFilterMode } from './PdfPageCanvas';
import { PdfSearchPanel } from './PdfSearchPanel';
import { ReaderToolbar } from './ReaderToolbar';
import { ThumbnailSidebar } from './ThumbnailSidebar';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

interface PdfReaderModalProps {
  book: BookItem;
  initialPage: number;
  notes: BookNote[];
  bookmarks: Bookmark[];
  onSaveProgress: (bookId: string, page: number, totalPages: number) => Promise<void>;
  onToggleBookmark: (bookId: string, page: number, label?: string) => Promise<void>;
  onUpsertNote: (
    note: Omit<BookNote, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }
  ) => Promise<void>;
  onDeleteNote: (id: string) => Promise<void>;
  onClose: () => void;
}

export function PdfReaderModal({
  book,
  initialPage,
  notes,
  bookmarks,
  onSaveProgress,
  onToggleBookmark,
  onUpsertNote,
  onDeleteNote,
  onClose,
}: PdfReaderModalProps) {
  const modalRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  const [pdfDoc, setPdfDoc] = useState<PDFDocumentProxy | null>(null);
  const [loadPercent, setLoadPercent] = useState(0);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [totalPages, setTotalPages] = useState(book.totalPages);
  const [currentPage, setCurrentPage] = useState(Math.max(1, initialPage));
  const [viewMode, setViewMode] = useState<'single' | 'double'>(() =>
    typeof window !== 'undefined' && window.innerWidth >= 1024 && !book.isSpreadScan
      ? 'double'
      : 'single'
  );
  const [fitMode, setFitMode] = useState<FitMode>('fit-page');
  const [zoom, setZoom] = useState(1.1);
  const [visualFilter, setVisualFilter] = useState<VisualFilterMode>('original');
  const [isFullscreen, setIsFullscreen] = useState(false);

  const [showThumbnails, setShowThumbnails] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [showNotebook, setShowNotebook] = useState(false);

  const [stageSize, setStageSize] = useState({ width: 960, height: 680 });
  const [currentPageIsLandscape, setCurrentPageIsLandscape] = useState(book.isSpreadScan);

  const bookmarkedPages = useMemo(
    () => new Set(bookmarks.map((b) => b.page)),
    [bookmarks]
  );

  // Carregamento progressivo do PDF
  useEffect(() => {
    let cancelled = false;
    setPdfDoc(null);
    setLoadPercent(0);
    setLoadError(null);

    const url = resolveAssetUrl(book.pdfPath);
    const loadingTask = pdfjsLib.getDocument({
      url,
      disableAutoFetch: false,
      disableStream: false,
    });

    loadingTask.onProgress = (progressData: { loaded: number; total?: number }) => {
      if (!cancelled && progressData.total) {
        setLoadPercent(Math.min(100, Math.round((progressData.loaded / progressData.total) * 100)));
      }
    };

    loadingTask.promise
      .then((doc) => {
        if (cancelled) {
          void doc.destroy();
          return;
        }
        setPdfDoc(doc);
        setTotalPages(doc.numPages);
        setCurrentPage((prev) => Math.min(doc.numPages, Math.max(1, prev)));
      })
      .catch((err) => {
        if (!cancelled) {
          setLoadError(
            err instanceof Error
              ? err.message
              : 'Não foi possível carregar este volume em PDF.'
          );
        }
      });

    return () => {
      cancelled = true;
      void loadingTask.destroy();
    };
  }, [book]);

  // Medição responsiva da área de leitura
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    const update = () => {
      setStageSize({ width: el.clientWidth, height: el.clientHeight });
    };
    update();

    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [showThumbnails, showSearch, showNotebook]);

  // Salvamento automático de progresso com debounce
  useEffect(() => {
    if (!pdfDoc) return;
    const timer = window.setTimeout(() => {
      void onSaveProgress(book.id, currentPage, totalPages);
    }, 350);
    return () => window.clearTimeout(timer);
  }, [pdfDoc, book.id, currentPage, totalPages, onSaveProgress]);

  const effectiveDoubleSpread =
    viewMode === 'double' &&
    !book.isSpreadScan &&
    !currentPageIsLandscape &&
    stageSize.width >= 760;

  const displayedPages = useMemo(() => {
    if (!effectiveDoubleSpread || currentPage === 1) {
      return [currentPage];
    }
    const left = currentPage % 2 === 0 ? currentPage : currentPage - 1;
    const right = left + 1;
    return right <= totalPages ? [left, right] : [left];
  }, [effectiveDoubleSpread, currentPage, totalPages]);

  const goToPage = useCallback(
    (target: number) => {
      setCurrentPage(Math.min(totalPages, Math.max(1, target)));
    },
    [totalPages]
  );

  const handleNextPage = useCallback(() => {
    if (effectiveDoubleSpread) {
      if (currentPage === 1) {
        goToPage(Math.min(totalPages, 2));
      } else {
        const left = currentPage % 2 === 0 ? currentPage : currentPage - 1;
        goToPage(left + 2);
      }
    } else {
      goToPage(currentPage + 1);
    }
  }, [effectiveDoubleSpread, currentPage, totalPages, goToPage]);

  const handlePrevPage = useCallback(() => {
    if (effectiveDoubleSpread) {
      if (currentPage <= 2) {
        goToPage(1);
      } else {
        const left = currentPage % 2 === 0 ? currentPage : currentPage - 1;
        goToPage(Math.max(1, left - 2));
      }
    } else {
      goToPage(currentPage - 1);
    }
  }, [effectiveDoubleSpread, currentPage, goToPage]);

  const toggleFullscreen = useCallback(async () => {
    try {
      if (!document.fullscreenElement) {
        await modalRef.current?.requestFullscreen();
        setIsFullscreen(true);
      } else {
        await document.exitFullscreen();
        setIsFullscreen(false);
      }
    } catch {
      // Ignora se o navegador bloquear fullscreen
    }
  }, []);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  // Atalhos de teclado
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      if (e.key === 'ArrowRight' || e.key === 'PageDown') {
        e.preventDefault();
        handleNextPage();
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        handlePrevPage();
      } else if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        void toggleFullscreen();
      } else if (e.key === 'Escape') {
        if (showSearch) {
          setShowSearch(false);
        } else if (showNotebook) {
          setShowNotebook(false);
        } else if (!document.fullscreenElement) {
          onClose();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleNextPage, handlePrevPage, toggleFullscreen, showSearch, showNotebook, onClose]);

  const handleZoomStep = (delta: number) => {
    setFitMode('manual');
    setZoom((prev) => Math.max(0.5, Math.min(2.6, Number((prev + delta).toFixed(2)))));
  };

  const handlePageMetrics = useCallback((pageNum: number, isLandscape: boolean) => {
    if (pageNum === currentPage) {
      setCurrentPageIsLandscape(isLandscape);
    }
  }, [currentPage]);

  return (
    <div
      ref={modalRef}
      role="dialog"
      aria-modal="true"
      aria-label={`Leitor de PDF: ${book.title}`}
      className="fixed inset-0 z-50 flex flex-col bg-[#E8DFD1] text-charcoalWarm dark:bg-[#14100D] dark:text-ivorySoft"
    >
      <ReaderToolbar
        book={book}
        currentPage={currentPage}
        totalPages={totalPages}
        viewMode={viewMode}
        fitMode={fitMode}
        zoom={zoom}
        visualFilter={visualFilter}
        isBookmarked={bookmarkedPages.has(currentPage)}
        isFullscreen={isFullscreen}
        showThumbnails={showThumbnails}
        showSearch={showSearch}
        showNotebook={showNotebook}
        notesCount={notes.length}
        onClose={onClose}
        onPrevPage={handlePrevPage}
        onNextPage={handleNextPage}
        onGoToPage={goToPage}
        onToggleViewMode={() =>
          setViewMode((prev) => (prev === 'double' ? 'single' : 'double'))
        }
        onSetFitMode={(mode) => setFitMode(mode)}
        onZoomStep={handleZoomStep}
        onSetVisualFilter={setVisualFilter}
        onToggleBookmark={() =>
          void onToggleBookmark(book.id, currentPage, `Página ${currentPage}`)
        }
        onToggleFullscreen={() => void toggleFullscreen()}
        onToggleThumbnails={() => setShowThumbnails((v) => !v)}
        onToggleSearch={() => {
          setShowSearch((v) => !v);
          if (!showSearch) setShowNotebook(false);
        }}
        onToggleNotebook={() => {
          setShowNotebook((v) => !v);
          if (!showNotebook) setShowSearch(false);
        }}
      />

      <div className="flex min-h-0 flex-1 overflow-hidden">
        {pdfDoc && showThumbnails && (
          <ThumbnailSidebar
            pdfDoc={pdfDoc}
            totalPages={totalPages}
            currentPage={currentPage}
            bookmarkedPages={bookmarkedPages}
            onSelectPage={goToPage}
          />
        )}

        {/* Palco central de leitura */}
        <div
          ref={stageRef}
          className="relative flex min-w-0 flex-1 items-center justify-center overflow-auto p-3 sm:p-6"
        >
          {loadError ? (
            <div className="max-w-md rounded-3xl p-6 text-center shadow-xl glass-panel">
              <h3 className="font-serif text-xl font-bold">
                Falha ao abrir o volume
              </h3>
              <p className="mt-2 text-sm text-charcoalWarm/75 dark:text-ivorySoft/75">
                {loadError}
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-4 rounded-xl bg-amberWarm-day px-4 py-2 text-xs font-bold text-white dark:bg-amberWarm-night dark:text-nocturne"
              >
                Voltar à estante
              </button>
            </div>
          ) : !pdfDoc ? (
            <div className="flex w-72 flex-col items-center rounded-3xl p-6 text-center shadow-xl glass-panel">
              <div className="h-9 w-9 animate-spin rounded-full border-2 border-amberWarm-day border-t-transparent dark:border-amberWarm-night" />
              <p className="mt-3 font-serif text-lg font-bold">Abrindo volume…</p>
              <p className="mt-1 font-mono text-xs text-charcoalWarm/70 dark:text-ivorySoft/70">
                {loadPercent > 0 ? `${loadPercent}% carregado` : 'Preparando páginas'}
              </p>
              <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-oak/15 dark:bg-amberWarm-night/15">
                <div
                  className="h-full bg-amberWarm-day transition-all dark:bg-amberWarm-night"
                  style={{ width: `${Math.max(10, loadPercent)}%` }}
                />
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center gap-1 sm:gap-2">
              {displayedPages.map((pg, idx) => (
                <div key={pg} className="relative flex items-center">
                  <PdfPageCanvas
                    pdfDoc={pdfDoc}
                    pageNumber={pg}
                    fitMode={fitMode}
                    zoom={zoom}
                    containerWidth={stageSize.width}
                    containerHeight={stageSize.height}
                    isDoubleSpreadSlot={displayedPages.length === 2}
                    visualFilter={visualFilter}
                    onPageMetrics={handlePageMetrics}
                  />
                  {/* Sombra central simulando a dobra do livro em página dupla */}
                  {displayedPages.length === 2 && idx === 0 && (
                    <div className="pointer-events-none absolute inset-y-0 right-0 w-6 bg-gradient-to-l from-black/20 to-transparent" />
                  )}
                  {displayedPages.length === 2 && idx === 1 && (
                    <div className="pointer-events-none absolute inset-y-0 left-0 w-6 bg-gradient-to-r from-black/20 to-transparent" />
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {pdfDoc && showSearch && (
          <PdfSearchPanel
            bookId={book.id}
            pdfDoc={pdfDoc}
            totalPages={totalPages}
            onGoToPage={goToPage}
            onClose={() => setShowSearch(false)}
          />
        )}

        {showNotebook && (
          <NotebookSidebar
            book={book}
            currentPage={currentPage}
            notes={notes}
            bookmarks={bookmarks}
            onGoToPage={goToPage}
            onUpsertNote={onUpsertNote}
            onDeleteNote={onDeleteNote}
            onToggleBookmark={(page) =>
              onToggleBookmark(book.id, page, `Página ${page}`)
            }
            onClose={() => setShowNotebook(false)}
          />
        )}
      </div>
    </div>
  );
}
