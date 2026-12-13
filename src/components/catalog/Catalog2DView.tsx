import { useMemo } from 'react';
import { BookOpen, Eye, FileText, NotebookPen } from 'lucide-react';
import type { BookItem } from '../../data/catalog';
import type { ReadingProgress } from '../../db/libraryDb';
import { getBookCoverPreviewUrl } from '../../scene/textures/coverTextureGenerator';

interface Catalog2DViewProps {
  books: BookItem[];
  progressByBook: Record<string, ReadingProgress>;
  notesCountByBook: Record<string, number>;
  webglSupported: boolean;
  onInspectBook: (book: BookItem) => void;
  onOpenReader: (book: BookItem) => void;
}

export function Catalog2DView({
  books,
  progressByBook,
  notesCountByBook,
  webglSupported,
  onInspectBook,
  onOpenReader,
}: Catalog2DViewProps) {
  const coverMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const book of books) {
      map.set(book.id, getBookCoverPreviewUrl(book));
    }
    return map;
  }, [books]);

  return (
    <main
      aria-label="Catálogo editorial dos 11 volumes"
      className="h-full w-full overflow-y-auto px-4 pb-16 pt-32 sm:px-8 sm:pt-28"
    >
      <div className="mx-auto max-w-7xl">
        {!webglSupported && (
          <div className="mb-6 rounded-2xl border border-amberWarm-day/30 bg-amberWarm-day/10 px-4 py-3 text-sm dark:border-amberWarm-night/30 dark:bg-amberWarm-night/10">
            Modo Catálogo Editorial ativado automaticamente porque o navegador atual não oferece suporte a WebGL 3D. Todos os 11 volumes podem ser lidos integralmente aqui.
          </div>
        )}

        {books.length === 0 ? (
          <div className="rounded-3xl p-10 text-center glass-panel">
            <h2 className="font-serif text-2xl font-bold">Nenhum volume encontrado</h2>
            <p className="mt-1 text-sm text-charcoalWarm/70 dark:text-ivorySoft/70">
              Ajuste o termo de busca ou o filtro de disciplina na barra superior.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {books.map((book) => {
              const progress = progressByBook[book.id];
              const notesCount = notesCountByBook[book.id] ?? 0;
              const coverUrl = coverMap.get(book.id) || '';

              return (
                <article
                  key={book.id}
                  className="group flex flex-col overflow-hidden rounded-3xl p-4 shadow-lg transition hover:-translate-y-1 hover:shadow-2xl glass-panel"
                >
                  <button
                    type="button"
                    onClick={() => onOpenReader(book)}
                    className="relative mx-auto w-44 overflow-hidden rounded-xl shadow-md ring-1 ring-black/15 transition group-hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amberWarm-day"
                    aria-label={`Abrir leitor de ${book.title}`}
                  >
                    <img
                      src={coverUrl}
                      alt={`Capa editorial de ${book.title}`}
                      className="aspect-[2/3] w-full object-cover"
                    />
                  </button>

                  <div className="mt-4 flex flex-1 flex-col">
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-lg bg-amberWarm-day/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amberWarm-day dark:bg-amberWarm-night/20 dark:text-amberWarm-night">
                        {book.discipline} • {book.volumeNumber}
                      </span>
                      <span className="flex items-center gap-1 font-mono text-[11px] text-charcoalWarm/70 dark:text-ivorySoft/70">
                        <FileText className="h-3 w-3" />
                        {book.totalPages}p
                      </span>
                    </div>

                    <h2 className="mt-2 font-serif text-xl font-bold leading-snug">
                      {book.title}
                    </h2>
                    <p className="mt-0.5 text-xs text-charcoalWarm/75 dark:text-ivorySoft/75">
                      Org.: {book.organizer}
                    </p>
                    <p className="mt-2 line-clamp-3 flex-1 text-xs leading-relaxed text-charcoalWarm/80 dark:text-ivorySoft/80">
                      {book.synopsis}
                    </p>

                    {/* Progresso */}
                    <div className="mt-3">
                      <div className="flex items-center justify-between text-[11px] text-charcoalWarm/70 dark:text-ivorySoft/70">
                        <span>
                          {progress
                            ? `Pág. ${progress.currentPage}/${book.totalPages}`
                            : 'Não iniciado'}
                        </span>
                        <span className="flex items-center gap-2 font-mono font-semibold">
                          {notesCount > 0 && (
                            <span className="flex items-center gap-0.5 text-amberWarm-day dark:text-amberWarm-night">
                              <NotebookPen className="h-3 w-3" />
                              {notesCount}
                            </span>
                          )}
                          {progress ? `${progress.percent}%` : '0%'}
                        </span>
                      </div>
                      <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-oak/15 dark:bg-amberWarm-night/15">
                        <div
                          className="h-full rounded-full bg-amberWarm-day dark:bg-amberWarm-night"
                          style={{ width: `${progress?.percent ?? 0}%` }}
                        />
                      </div>
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenReader(book)}
                        className="flex items-center justify-center gap-1.5 rounded-xl bg-amberWarm-day px-3 py-2 text-xs font-bold text-white transition hover:brightness-110 dark:bg-amberWarm-night dark:text-nocturne"
                      >
                        <BookOpen className="h-3.5 w-3.5" />
                        <span>{progress && progress.currentPage > 1 ? 'Continuar' : 'Ler'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onInspectBook(book)}
                        className="flex items-center justify-center gap-1.5 rounded-xl border border-oak/25 px-3 py-2 text-xs font-semibold transition hover:bg-oak/10 dark:border-amberWarm-night/25 dark:hover:bg-amberWarm-night/15"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span>Detalhes</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
