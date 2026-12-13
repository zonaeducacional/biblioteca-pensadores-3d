import { useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Eye,
  FileText,
  NotebookPen,
  RotateCw,
  X,
} from 'lucide-react';
import type { BookItem } from '../../data/catalog';
import type { ReadingProgress } from '../../db/libraryDb';
import type { InspectAnglePreset } from '../../scene/Book3D';
import { resolveAssetUrl } from '../../utils/assets';

interface BookInspectDrawerProps {
  book: BookItem | null;
  progress?: ReadingProgress;
  notesCount: number;
  bookmarksCount: number;
  onRotatePreset: (preset: InspectAnglePreset) => void;
  onOpenReader: (book: BookItem) => void;
  onClose: () => void;
}

export function BookInspectDrawer({
  book,
  progress,
  notesCount,
  bookmarksCount,
  onRotatePreset,
  onOpenReader,
  onClose,
}: BookInspectDrawerProps) {
  const [showOriginalCover, setShowOriginalCover] = useState(false);

  if (!book) return null;

  const hasStarted = Boolean(progress && progress.currentPage > 1);

  return (
    <>
      <aside
        aria-label={`Inspeção do volume ${book.title}`}
        className="fixed bottom-3 right-3 top-24 z-30 flex w-[calc(100%-1.5rem)] flex-col overflow-hidden rounded-3xl shadow-2xl glass-panel animate-in fade-in slide-in-from-right-4 duration-200 sm:w-[400px] sm:right-5 sm:bottom-5 sm:top-24"
      >
        {/* Cabeçalho */}
        <div className="flex items-start justify-between gap-3 border-b border-oak/15 px-5 py-4 dark:border-amberWarm-night/15">
          <div>
            <span className="inline-flex items-center rounded-lg bg-amberWarm-day/15 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-amberWarm-day dark:bg-amberWarm-night/20 dark:text-amberWarm-night">
              {book.discipline} • {book.volumeNumber}
            </span>
            <h2 className="mt-2 font-serif text-2xl font-bold leading-tight">
              {book.title}
            </h2>
            <p className="mt-0.5 text-xs text-charcoalWarm/75 dark:text-ivorySoft/75">
              {book.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Devolver à estante"
            className="rounded-xl p-1.5 text-charcoalWarm/70 transition hover:bg-oak/15 dark:text-ivorySoft/70 dark:hover:bg-amberWarm-night/15"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Corpo rolável */}
        <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
          {/* Controles rápidos de rotação 3D */}
          <div className="rounded-2xl border border-oak/15 bg-white/40 p-3 dark:border-amberWarm-night/15 dark:bg-black/25">
            <div className="flex items-center justify-between text-xs font-medium text-charcoalWarm/75 dark:text-ivorySoft/75">
              <span className="flex items-center gap-1.5">
                <RotateCw className="h-3.5 w-3.5 text-amberWarm-day dark:text-amberWarm-night" />
                Inspeção 3D (arraste o livro para girar 360°)
              </span>
            </div>
            <div className="mt-2 grid grid-cols-3 gap-1.5">
              <button
                type="button"
                onClick={() => onRotatePreset('front')}
                className="rounded-xl border border-oak/20 py-1.5 text-xs font-semibold transition hover:bg-oak/10 dark:border-amberWarm-night/20 dark:hover:bg-amberWarm-night/15"
              >
                Capa
              </button>
              <button
                type="button"
                onClick={() => onRotatePreset('spine')}
                className="rounded-xl border border-oak/20 py-1.5 text-xs font-semibold transition hover:bg-oak/10 dark:border-amberWarm-night/20 dark:hover:bg-amberWarm-night/15"
              >
                Lombada
              </button>
              <button
                type="button"
                onClick={() => onRotatePreset('back')}
                className="rounded-xl border border-oak/20 py-1.5 text-xs font-semibold transition hover:bg-oak/10 dark:border-amberWarm-night/20 dark:hover:bg-amberWarm-night/15"
              >
                Contracapa
              </button>
            </div>
          </div>

          {/* Ficha bibliográfica */}
          <div className="grid grid-cols-2 gap-2.5 text-xs">
            <div className="rounded-xl border border-oak/15 p-2.5 dark:border-amberWarm-night/15">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-charcoalWarm/60 dark:text-ivorySoft/60">
                Organização
              </span>
              <p className="mt-0.5 font-semibold">{book.organizer}</p>
            </div>
            <div className="rounded-xl border border-oak/15 p-2.5 dark:border-amberWarm-night/15">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-charcoalWarm/60 dark:text-ivorySoft/60">
                Coordenação Geral
              </span>
              <p className="mt-0.5 font-semibold">{book.coordinator}</p>
            </div>
            <div className="rounded-xl border border-oak/15 p-2.5 dark:border-amberWarm-night/15">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-charcoalWarm/60 dark:text-ivorySoft/60">
                Extensão
              </span>
              <p className="mt-0.5 flex items-center gap-1 font-mono font-semibold">
                <FileText className="h-3.5 w-3.5 text-amberWarm-day dark:text-amberWarm-night" />
                {book.totalPages} páginas
              </p>
            </div>
            <div className="rounded-xl border border-oak/15 p-2.5 dark:border-amberWarm-night/15">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-charcoalWarm/60 dark:text-ivorySoft/60">
                Seu Estudo
              </span>
              <p className="mt-0.5 flex items-center gap-1 font-mono font-semibold">
                <NotebookPen className="h-3.5 w-3.5 text-amberWarm-day dark:text-amberWarm-night" />
                {notesCount} notas • {bookmarksCount} marc.
              </p>
            </div>
          </div>

          {/* Progresso */}
          <div className="rounded-2xl border border-oak/15 p-3 dark:border-amberWarm-night/15">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium">
                {hasStarted
                  ? `Última leitura: página ${progress?.currentPage} de ${book.totalPages}`
                  : 'Pronto para iniciar a leitura'}
              </span>
              <span className="font-mono font-bold text-amberWarm-day dark:text-amberWarm-night">
                {progress ? `${progress.percent}%` : '0%'}
              </span>
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-oak/15 dark:bg-amberWarm-night/15">
              <div
                className="h-full rounded-full bg-amberWarm-day transition-all dark:bg-amberWarm-night"
                style={{ width: `${progress?.percent ?? 0}%` }}
              />
            </div>
          </div>

          {/* Sinopse */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-charcoalWarm/65 dark:text-ivorySoft/65">
              Apresentação do Volume
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-charcoalWarm/90 dark:text-ivorySoft/90">
              {book.synopsis}
            </p>
          </div>

          <blockquote className="rounded-2xl border-l-4 border-amberWarm-day bg-amberWarm-day/10 p-3.5 font-serif text-base italic leading-snug dark:border-amberWarm-night dark:bg-amberWarm-night/10">
            {book.openingQuote}
          </blockquote>
        </div>

        {/* Rodapé de ações */}
        <div className="space-y-2 border-t border-oak/15 px-5 py-4 dark:border-amberWarm-night/15">
          <button
            type="button"
            onClick={() => onOpenReader(book)}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-amberWarm-day px-4 py-3 text-sm font-bold text-white shadow-lg transition hover:brightness-110 active:scale-[0.99] dark:bg-amberWarm-night dark:text-nocturne"
          >
            <BookOpen className="h-4 w-4" />
            <span>
              {hasStarted ? `Continuar na pág. ${progress?.currentPage}` : 'Ler Agora'}
            </span>
          </button>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setShowOriginalCover(true)}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-oak/25 px-3 py-2 text-xs font-semibold transition hover:bg-oak/10 dark:border-amberWarm-night/25 dark:hover:bg-amberWarm-night/15"
            >
              <Eye className="h-3.5 w-3.5" />
              <span>Ver Capa Original</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-oak/25 px-3 py-2 text-xs font-semibold transition hover:bg-oak/10 dark:border-amberWarm-night/25 dark:hover:bg-amberWarm-night/15"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Devolver à Estante</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Lightbox da capa digitalizada original */}
      {showOriginalCover && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Capa original digitalizada de ${book.title}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setShowOriginalCover(false)}
        >
          <div
            className="relative max-h-[90vh] max-w-2xl overflow-hidden rounded-3xl p-4 shadow-2xl glass-panel"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between gap-4">
              <div>
                <h3 className="font-serif text-lg font-bold">{book.title}</h3>
                <p className="text-xs text-charcoalWarm/70 dark:text-ivorySoft/70">
                  Primeira página digitalizada do PDF original
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowOriginalCover(false)}
                aria-label="Fechar prévia da capa original"
                className="rounded-xl p-1.5 hover:bg-oak/15 dark:hover:bg-amberWarm-night/15"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <img
              src={resolveAssetUrl(book.originalCoverPath)}
              alt={`Capa original de ${book.title}`}
              className="mx-auto max-h-[74vh] w-auto rounded-xl object-contain shadow-lg"
            />
          </div>
        </div>
      )}
    </>
  );
}
