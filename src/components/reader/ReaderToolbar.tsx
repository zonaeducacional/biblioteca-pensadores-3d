import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Columns2,
  Maximize2,
  Minimize2,
  NotebookPen,
  PanelLeft,
  Search,
  Square,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { BookItem } from '../../data/catalog';
import type { FitMode, VisualFilterMode } from './PdfPageCanvas';

interface ReaderToolbarProps {
  book: BookItem;
  currentPage: number;
  totalPages: number;
  viewMode: 'single' | 'double';
  fitMode: FitMode;
  zoom: number;
  visualFilter: VisualFilterMode;
  isBookmarked: boolean;
  isFullscreen: boolean;
  showThumbnails: boolean;
  showSearch: boolean;
  showNotebook: boolean;
  notesCount: number;
  onClose: () => void;
  onPrevPage: () => void;
  onNextPage: () => void;
  onGoToPage: (page: number) => void;
  onToggleViewMode: () => void;
  onSetFitMode: (mode: FitMode) => void;
  onZoomStep: (delta: number) => void;
  onSetVisualFilter: (filter: VisualFilterMode) => void;
  onToggleBookmark: () => void;
  onToggleFullscreen: () => void;
  onToggleThumbnails: () => void;
  onToggleSearch: () => void;
  onToggleNotebook: () => void;
}

export function ReaderToolbar({
  book,
  currentPage,
  totalPages,
  viewMode,
  fitMode,
  zoom,
  visualFilter,
  isBookmarked,
  isFullscreen,
  showThumbnails,
  showSearch,
  showNotebook,
  notesCount,
  onClose,
  onPrevPage,
  onNextPage,
  onGoToPage,
  onToggleViewMode,
  onSetFitMode,
  onZoomStep,
  onSetVisualFilter,
  onToggleBookmark,
  onToggleFullscreen,
  onToggleThumbnails,
  onToggleSearch,
  onToggleNotebook,
}: ReaderToolbarProps) {
  const [pageInput, setPageInput] = useState(String(currentPage));

  useEffect(() => {
    setPageInput(String(currentPage));
  }, [currentPage]);

  const handlePageSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = Number.parseInt(pageInput, 10);
    if (!Number.isNaN(parsed)) {
      onGoToPage(Math.min(totalPages, Math.max(1, parsed)));
    } else {
      setPageInput(String(currentPage));
    }
  };

  return (
    <header className="flex flex-wrap items-center justify-between gap-2 border-b border-oak/20 bg-linen/95 px-3 py-2.5 backdrop-blur-md dark:border-amberWarm-night/20 dark:bg-nocturne/95 sm:px-5">
      {/* Voltar + Título */}
      <div className="flex min-w-0 items-center gap-2.5">
        <button
          type="button"
          onClick={onClose}
          className="flex items-center gap-1.5 rounded-xl border border-oak/25 px-3 py-1.5 text-xs font-semibold transition hover:bg-oak/10 dark:border-amberWarm-night/25 dark:hover:bg-amberWarm-night/15"
        >
          <ArrowLeft className="h-4 w-4" />
          <span className="hidden sm:inline">Estante</span>
        </button>

        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <BookOpen className="hidden h-4 w-4 shrink-0 text-amberWarm-day dark:text-amberWarm-night sm:block" />
            <h2 className="truncate font-serif text-base font-bold sm:text-lg">
              {book.title}
            </h2>
            {book.isSpreadScan && (
              <span
                title="Este volume foi digitalizado em folha dupla paisagem no arquivo original"
                className="hidden rounded-md bg-amberWarm-day/15 px-1.5 py-0.5 text-[10px] font-semibold text-amberWarm-day dark:bg-amberWarm-night/20 dark:text-amberWarm-night lg:inline"
              >
                Folha dupla original
              </span>
            )}
          </div>
          <p className="hidden truncate text-[11px] text-charcoalWarm/65 dark:text-ivorySoft/65 sm:block">
            Org.: {book.organizer} • {book.discipline}
          </p>
        </div>
      </div>

      {/* Navegação de páginas */}
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={onToggleThumbnails}
          title="Miniaturas das páginas"
          aria-pressed={showThumbnails}
          className={`rounded-xl p-2 transition ${
            showThumbnails
              ? 'bg-amberWarm-day text-white dark:bg-amberWarm-night dark:text-nocturne'
              : 'hover:bg-oak/10 dark:hover:bg-amberWarm-night/15'
          }`}
        >
          <PanelLeft className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={onPrevPage}
          disabled={currentPage <= 1}
          aria-label="Página anterior"
          className="rounded-xl p-1.5 transition hover:bg-oak/10 disabled:opacity-35 dark:hover:bg-amberWarm-night/15"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        <form onSubmit={handlePageSubmit} className="flex items-center gap-1 font-mono text-xs">
          <input
            type="text"
            inputMode="numeric"
            value={pageInput}
            onChange={(e) => setPageInput(e.target.value)}
            onBlur={handlePageSubmit}
            aria-label="Número da página atual"
            className="w-12 rounded-lg border border-oak/25 bg-white/65 py-1 text-center font-mono text-xs outline-none focus:border-amberWarm-day dark:border-amberWarm-night/25 dark:bg-black/30 dark:focus:border-amberWarm-night"
          />
          <span className="text-charcoalWarm/65 dark:text-ivorySoft/65">/ {totalPages}</span>
        </form>

        <button
          type="button"
          onClick={onNextPage}
          disabled={currentPage >= totalPages}
          aria-label="Próxima página"
          className="rounded-xl p-1.5 transition hover:bg-oak/10 disabled:opacity-35 dark:hover:bg-amberWarm-night/15"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      {/* Controles de leitura, conforto visual e painéis */}
      <div className="flex flex-wrap items-center gap-1.5">
        {/* Zoom */}
        <div className="hidden items-center gap-0.5 rounded-xl border border-oak/20 px-1 py-0.5 dark:border-amberWarm-night/20 lg:flex">
          <button
            type="button"
            onClick={() => onZoomStep(-0.15)}
            aria-label="Reduzir zoom"
            className="rounded-lg p-1 hover:bg-oak/10 dark:hover:bg-amberWarm-night/15"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onSetFitMode(fitMode === 'fit-page' ? 'fit-width' : 'fit-page')}
            className="rounded-lg px-2 py-0.5 font-mono text-[11px] font-medium hover:bg-oak/10 dark:hover:bg-amberWarm-night/15"
            title="Alternar entre ajustar à página e ajustar à largura"
          >
            {fitMode === 'fit-page'
              ? 'Página'
              : fitMode === 'fit-width'
              ? 'Largura'
              : `${Math.round(zoom * 100)}%`}
          </button>
          <button
            type="button"
            onClick={() => onZoomStep(0.15)}
            aria-label="Aumentar zoom"
            className="rounded-lg p-1 hover:bg-oak/10 dark:hover:bg-amberWarm-night/15"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Página dupla / simples */}
        {!book.isSpreadScan && (
          <button
            type="button"
            onClick={onToggleViewMode}
            title={
              viewMode === 'double'
                ? 'Mudar para Página Simples'
                : 'Mudar para Página Dupla'
            }
            className="hidden items-center gap-1 rounded-xl border border-oak/20 px-2.5 py-1.5 text-xs font-medium transition hover:bg-oak/10 sm:flex dark:border-amberWarm-night/20 dark:hover:bg-amberWarm-night/15"
          >
            {viewMode === 'double' ? (
              <>
                <Columns2 className="h-3.5 w-3.5" />
                <span className="hidden xl:inline">Dupla</span>
              </>
            ) : (
              <>
                <Square className="h-3.5 w-3.5" />
                <span className="hidden xl:inline">Simples</span>
              </>
            )}
          </button>
        )}

        {/* Filtros de conforto visual */}
        <div
          className="flex items-center rounded-xl border border-oak/20 p-0.5 text-[11px] font-semibold dark:border-amberWarm-night/20"
          role="group"
          aria-label="Filtro visual de leitura"
        >
          {(
            [
              { id: 'original', label: 'Original' },
              { id: 'sepia', label: 'Sépia' },
              { id: 'night', label: 'Noturno' },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => onSetVisualFilter(f.id)}
              className={`rounded-lg px-2 py-1 transition ${
                visualFilter === f.id
                  ? 'bg-amberWarm-day text-white dark:bg-amberWarm-night dark:text-nocturne'
                  : 'text-charcoalWarm/75 hover:bg-oak/10 dark:text-ivorySoft/75 dark:hover:bg-amberWarm-night/15'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Marcador */}
        <button
          type="button"
          onClick={onToggleBookmark}
          title={isBookmarked ? 'Remover marcador desta página' : 'Marcar esta página'}
          aria-pressed={isBookmarked}
          className={`rounded-xl border border-oak/20 p-2 transition dark:border-amberWarm-night/20 ${
            isBookmarked
              ? 'bg-amberWarm-day text-white dark:bg-amberWarm-night dark:text-nocturne'
              : 'hover:bg-oak/10 dark:hover:bg-amberWarm-night/15'
          }`}
        >
          <Bookmark className={`h-4 w-4 ${isBookmarked ? 'fill-current' : ''}`} />
        </button>

        {/* Buscar no OCR */}
        <button
          type="button"
          onClick={onToggleSearch}
          title="Buscar texto dentro do livro (OCR)"
          aria-pressed={showSearch}
          className={`flex items-center gap-1 rounded-xl border border-oak/20 px-2.5 py-1.5 text-xs font-semibold transition dark:border-amberWarm-night/20 ${
            showSearch
              ? 'bg-amberWarm-day text-white dark:bg-amberWarm-night dark:text-nocturne'
              : 'hover:bg-oak/10 dark:hover:bg-amberWarm-night/15'
          }`}
        >
          <Search className="h-3.5 w-3.5" />
          <span className="hidden md:inline">Buscar</span>
        </button>

        {/* Caderno de Fichamento */}
        <button
          type="button"
          onClick={onToggleNotebook}
          title="Abrir Caderno de Fichamento"
          aria-pressed={showNotebook}
          className={`flex items-center gap-1 rounded-xl border border-oak/20 px-2.5 py-1.5 text-xs font-semibold transition dark:border-amberWarm-night/20 ${
            showNotebook
              ? 'bg-amberWarm-day text-white dark:bg-amberWarm-night dark:text-nocturne'
              : 'hover:bg-oak/10 dark:hover:bg-amberWarm-night/15'
          }`}
        >
          <NotebookPen className="h-3.5 w-3.5" />
          <span className="hidden md:inline">Fichamento</span>
          {notesCount > 0 && (
            <span className="rounded-full bg-black/15 px-1.5 font-mono text-[10px]">
              {notesCount}
            </span>
          )}
        </button>

        {/* Tela cheia */}
        <button
          type="button"
          onClick={onToggleFullscreen}
          title={isFullscreen ? 'Sair da tela cheia (F)' : 'Tela cheia (F)'}
          className="hidden rounded-xl border border-oak/20 p-2 transition hover:bg-oak/10 sm:block dark:border-amberWarm-night/20 dark:hover:bg-amberWarm-night/15"
        >
          {isFullscreen ? (
            <Minimize2 className="h-4 w-4" />
          ) : (
            <Maximize2 className="h-4 w-4" />
          )}
        </button>
      </div>
    </header>
  );
}
