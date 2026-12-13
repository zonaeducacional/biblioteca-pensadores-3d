import { useMemo } from 'react';
import { BookMarked, FileText } from 'lucide-react';
import type { BookItem } from '../../data/catalog';
import type { ReadingProgress } from '../../db/libraryDb';
import { getBookCoverPreviewUrl } from '../../scene/textures/coverTextureGenerator';

interface HoverCardProps {
  book: BookItem | null;
  progress?: ReadingProgress;
  notesCount: number;
}

export function HoverCard({ book, progress, notesCount }: HoverCardProps) {
  const coverUrl = useMemo(() => (book ? getBookCoverPreviewUrl(book) : ''), [book]);

  if (!book) return null;

  return (
    <div className="pointer-events-none fixed bottom-24 left-4 z-20 hidden w-80 animate-in fade-in slide-in-from-bottom-2 duration-200 rounded-2xl p-3.5 shadow-2xl glass-panel sm:block sm:left-6">
      <div className="flex gap-3">
        <img
          src={coverUrl}
          alt={book.title}
          className="h-24 w-16 shrink-0 rounded-lg object-cover shadow-md ring-1 ring-black/15"
        />
        <div className="min-w-0 flex-1">
          <span className="inline-block rounded-md bg-amberWarm-day/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amberWarm-day dark:bg-amberWarm-night/20 dark:text-amberWarm-night">
            {book.discipline} • {book.volumeNumber}
          </span>
          <h2 className="mt-1 truncate font-serif text-lg font-bold leading-tight">
            {book.author}
          </h2>
          <p className="truncate text-xs text-charcoalWarm/75 dark:text-ivorySoft/75">
            Org.: {book.organizer}
          </p>
          <div className="mt-2 flex items-center gap-3 font-mono text-[11px] text-charcoalWarm/70 dark:text-ivorySoft/70">
            <span className="flex items-center gap-1">
              <FileText className="h-3 w-3" />
              {book.totalPages} págs.
            </span>
            {notesCount > 0 && (
              <span className="flex items-center gap-1">
                <BookMarked className="h-3 w-3 text-amberWarm-day dark:text-amberWarm-night" />
                {notesCount} {notesCount === 1 ? 'nota' : 'notas'}
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="mt-3">
        <div className="flex items-center justify-between text-[11px] text-charcoalWarm/70 dark:text-ivorySoft/70">
          <span>{progress ? `Página ${progress.currentPage} de ${progress.totalPages}` : 'Ainda não iniciado'}</span>
          <span className="font-mono font-semibold">{progress ? `${progress.percent}%` : '0%'}</span>
        </div>
        <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-oak/15 dark:bg-amberWarm-night/15">
          <div
            className="h-full rounded-full bg-amberWarm-day transition-all dark:bg-amberWarm-night"
            style={{ width: `${progress?.percent ?? 0}%` }}
          />
        </div>
      </div>
    </div>
  );
}
