import { useRef, useState } from 'react';
import {
  BookOpen,
  Database,
  Download,
  NotebookPen,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { CATALOG, type BookItem } from '../../data/catalog';
import type { BookNote, CollectionStats, ReadingProgress, StorageBackendMode } from '../../db/libraryDb';

interface GlobalNotesModalProps {
  open: boolean;
  notes: BookNote[];
  progressByBook: Record<string, ReadingProgress>;
  stats: CollectionStats;
  backend: StorageBackendMode;
  onClose: () => void;
  onOpenBookAtPage: (book: BookItem, page: number) => void;
  onDeleteNote: (id: string) => Promise<void>;
  onExportBackup: () => Promise<string>;
  onImportBackup: (rawJson: string) => Promise<void>;
}

export function GlobalNotesModal({
  open,
  notes,
  progressByBook,
  stats,
  backend,
  onClose,
  onOpenBookAtPage,
  onDeleteNote,
  onExportBackup,
  onImportBackup,
}: GlobalNotesModalProps) {
  const [filterQuery, setFilterQuery] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!open) return null;

  const bookMap = new Map(CATALOG.map((b) => [b.id, b]));
  const normalizedQuery = filterQuery.trim().toLowerCase();
  const filteredNotes = notes.filter((n) => {
    if (!normalizedQuery) return true;
    const book = bookMap.get(n.bookId);
    const haystack = `${book?.title ?? ''} ${n.content} ${n.quote} ${n.tags}`.toLowerCase();
    return haystack.includes(normalizedQuery);
  });

  const handleExport = async () => {
    const json = await onExportBackup();
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fichamento-pensadores-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setFeedback('Backup JSON exportado com sucesso.');
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      await onImportBackup(text);
      setFeedback('Backup restaurado no banco local.');
    } catch (err) {
      setFeedback(
        err instanceof Error ? err.message : 'Não foi possível importar este backup.'
      );
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Meu Fichamento e Progresso da Coleção"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-3 backdrop-blur-sm sm:p-6"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl shadow-2xl glass-panel"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-oak/15 px-6 py-4 dark:border-amberWarm-night/15">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amberWarm-day/15 text-amberWarm-day dark:bg-amberWarm-night/15 dark:text-amberWarm-night">
              <NotebookPen className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-serif text-2xl font-bold">Meu Caderno de Fichamento</h2>
              <p className="flex items-center gap-1.5 text-xs text-charcoalWarm/70 dark:text-ivorySoft/70">
                <Database className="h-3.5 w-3.5" />
                Armazenamento Local-First:{' '}
                {backend === 'opfs'
                  ? 'DuckDB-Wasm (OPFS nativo)'
                  : 'DuckDB-Wasm (Local persistente)'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar Meu Fichamento"
            className="rounded-xl p-2 hover:bg-oak/10 dark:hover:bg-amberWarm-night/15"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Estatísticas */}
        <div className="grid grid-cols-2 gap-3 border-b border-oak/15 px-6 py-4 sm:grid-cols-4 dark:border-amberWarm-night/15">
          <div className="rounded-2xl border border-oak/15 p-3 dark:border-amberWarm-night/15">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-charcoalWarm/60 dark:text-ivorySoft/60">
              Volumes Iniciados
            </span>
            <p className="mt-1 font-mono text-xl font-bold">
              {stats.startedBooks} / {CATALOG.length}
            </p>
          </div>
          <div className="rounded-2xl border border-oak/15 p-3 dark:border-amberWarm-night/15">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-charcoalWarm/60 dark:text-ivorySoft/60">
              Média da Coleção
            </span>
            <p className="mt-1 font-mono text-xl font-bold text-amberWarm-day dark:text-amberWarm-night">
              {stats.averagePercent}%
            </p>
          </div>
          <div className="rounded-2xl border border-oak/15 p-3 dark:border-amberWarm-night/15">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-charcoalWarm/60 dark:text-ivorySoft/60">
              Anotações
            </span>
            <p className="mt-1 font-mono text-xl font-bold">{stats.totalNotes}</p>
          </div>
          <div className="rounded-2xl border border-oak/15 p-3 dark:border-amberWarm-night/15">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-charcoalWarm/60 dark:text-ivorySoft/60">
              Marcadores
            </span>
            <p className="mt-1 font-mono text-xl font-bold">{stats.totalBookmarks}</p>
          </div>
        </div>

        {/* Ferramentas de busca e backup */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-oak/15 px-6 py-3 dark:border-amberWarm-night/15">
          <div className="relative min-w-[220px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoalWarm/55 dark:text-ivorySoft/55" />
            <input
              type="search"
              value={filterQuery}
              onChange={(e) => setFilterQuery(e.target.value)}
              placeholder="Filtrar anotações, citações ou tags..."
              className="w-full rounded-xl border border-oak/20 bg-white/50 py-1.5 pl-9 pr-3 text-sm outline-none focus:border-amberWarm-day dark:border-amberWarm-night/20 dark:bg-black/25 dark:focus:border-amberWarm-night"
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleExport}
              className="flex items-center gap-1.5 rounded-xl border border-oak/25 px-3 py-1.5 text-xs font-semibold transition hover:bg-oak/10 dark:border-amberWarm-night/25 dark:hover:bg-amberWarm-night/15"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Backup JSON</span>
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-1.5 rounded-xl border border-oak/25 px-3 py-1.5 text-xs font-semibold transition hover:bg-oak/10 dark:border-amberWarm-night/25 dark:hover:bg-amberWarm-night/15"
            >
              <Upload className="h-3.5 w-3.5" />
              <span>Restaurar JSON</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportFile}
              className="hidden"
            />
          </div>
        </div>

        {feedback && (
          <div className="bg-amberWarm-day/15 px-6 py-2 text-xs font-medium text-amberWarm-day dark:bg-amberWarm-night/15 dark:text-amberWarm-night">
            {feedback}
          </div>
        )}

        {/* Lista de anotações e progresso */}
        <div className="flex-1 space-y-4 overflow-y-auto px-6 py-4">
          {filteredNotes.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-oak/25 p-8 text-center dark:border-amberWarm-night/25">
              <p className="font-serif text-xl font-semibold">
                Nenhuma anotação encontrada
              </p>
              <p className="mt-1 text-sm text-charcoalWarm/70 dark:text-ivorySoft/70">
                Abra qualquer volume da estante e use o painel lateral de Fichamento para registrar sínteses e citações vinculadas às páginas.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredNotes.map((note) => {
                const book = bookMap.get(note.bookId);
                if (!book) return null;
                const progress = progressByBook[book.id];
                return (
                  <article
                    key={note.id}
                    className="rounded-2xl border border-oak/15 bg-white/45 p-4 dark:border-amberWarm-night/15 dark:bg-black/25"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-serif text-base font-bold">{book.title}</span>
                        <span className="rounded-lg bg-amberWarm-day/15 px-2 py-0.5 font-mono text-xs font-semibold text-amberWarm-day dark:bg-amberWarm-night/20 dark:text-amberWarm-night">
                          Pág. {note.page}
                        </span>
                        {progress && (
                          <span className="text-[11px] text-charcoalWarm/60 dark:text-ivorySoft/60">
                            ({progress.percent}% lido)
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            onOpenBookAtPage(book, note.page);
                            onClose();
                          }}
                          className="flex items-center gap-1 rounded-xl bg-amberWarm-day px-2.5 py-1 text-xs font-semibold text-white transition hover:brightness-110 dark:bg-amberWarm-night dark:text-nocturne"
                        >
                          <BookOpen className="h-3.5 w-3.5" />
                          <span>Ir para página</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => void onDeleteNote(note.id)}
                          aria-label="Excluir anotação"
                          className="rounded-xl p-1.5 text-red-600/80 transition hover:bg-red-500/10 dark:text-red-400"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    {note.quote && (
                      <blockquote className="mt-2.5 border-l-2 border-amberWarm-day/60 pl-3 font-serif text-sm italic text-charcoalWarm/85 dark:border-amberWarm-night/60 dark:text-ivorySoft/85">
                        “{note.quote}”
                      </blockquote>
                    )}
                    {note.content && (
                      <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed">
                        {note.content}
                      </p>
                    )}
                    {note.tags && (
                      <p className="mt-2 font-mono text-[11px] text-charcoalWarm/60 dark:text-ivorySoft/60">
                        Tags: {note.tags}
                      </p>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
