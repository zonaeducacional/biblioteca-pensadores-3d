import { useState } from 'react';
import {
  Bookmark as BookmarkIcon,
  Download,
  Edit3,
  NotebookPen,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import type { BookItem } from '../../data/catalog';
import {
  type BookNote,
  type Bookmark,
  exportBookNotesMarkdown,
} from '../../db/libraryDb';

interface NotebookSidebarProps {
  book: BookItem;
  currentPage: number;
  notes: BookNote[];
  bookmarks: Bookmark[];
  onGoToPage: (page: number) => void;
  onUpsertNote: (
    note: Omit<BookNote, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }
  ) => Promise<void>;
  onDeleteNote: (id: string) => Promise<void>;
  onToggleBookmark: (page: number) => Promise<void>;
  onClose: () => void;
}

export function NotebookSidebar({
  book,
  currentPage,
  notes,
  bookmarks,
  onGoToPage,
  onUpsertNote,
  onDeleteNote,
  onToggleBookmark,
  onClose,
}: NotebookSidebarProps) {
  const [tab, setTab] = useState<'notes' | 'bookmarks'>('notes');
  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [notePage, setNotePage] = useState(currentPage);
  const [quote, setQuote] = useState('');
  const [content, setContent] = useState('');
  const [tags, setTags] = useState('');
  const [saving, setSaving] = useState(false);

  const resetForm = () => {
    setEditingId(undefined);
    setNotePage(currentPage);
    setQuote('');
    setContent('');
    setTags('');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() && !quote.trim()) return;
    setSaving(true);
    try {
      await onUpsertNote({
        id: editingId,
        bookId: book.id,
        page: notePage,
        quote,
        content,
        tags,
      });
      resetForm();
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (note: BookNote) => {
    setEditingId(note.id);
    setNotePage(note.page);
    setQuote(note.quote);
    setContent(note.content);
    setTags(note.tags);
    setTab('notes');
  };

  const handleExportMd = async () => {
    const md = await exportBookNotesMarkdown(book);
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fichamento-${book.slug}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <aside
      aria-label="Caderno de Fichamento da obra"
      className="flex h-full w-80 shrink-0 flex-col border-l border-oak/20 bg-linen/95 sm:w-96 dark:border-amberWarm-night/20 dark:bg-nocturne/95"
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-oak/15 px-4 py-3 dark:border-amberWarm-night/15">
        <div className="flex items-center gap-2">
          <NotebookPen className="h-4 w-4 text-amberWarm-day dark:text-amberWarm-night" />
          <h3 className="font-serif text-lg font-bold">Caderno de Fichamento</h3>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => void handleExportMd()}
            title="Exportar fichamento desta obra em Markdown (.md)"
            className="flex items-center gap-1 rounded-lg border border-oak/25 px-2 py-1 text-[11px] font-semibold transition hover:bg-oak/10 dark:border-amberWarm-night/25 dark:hover:bg-amberWarm-night/15"
          >
            <Download className="h-3 w-3" />
            <span>.MD</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar caderno de fichamento"
            className="rounded-lg p-1 hover:bg-oak/10 dark:hover:bg-amberWarm-night/15"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Abas */}
      <div className="grid grid-cols-2 gap-1 border-b border-oak/15 p-2 dark:border-amberWarm-night/15">
        <button
          type="button"
          onClick={() => setTab('notes')}
          className={`rounded-xl py-1.5 text-xs font-semibold transition ${
            tab === 'notes'
              ? 'bg-amberWarm-day text-white dark:bg-amberWarm-night dark:text-nocturne'
              : 'hover:bg-oak/10 dark:hover:bg-amberWarm-night/10'
          }`}
        >
          Anotações ({notes.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('bookmarks')}
          className={`rounded-xl py-1.5 text-xs font-semibold transition ${
            tab === 'bookmarks'
              ? 'bg-amberWarm-day text-white dark:bg-amberWarm-night dark:text-nocturne'
              : 'hover:bg-oak/10 dark:hover:bg-amberWarm-night/10'
          }`}
        >
          Marcadores ({bookmarks.length})
        </button>
      </div>

      {tab === 'notes' ? (
        <div className="flex flex-1 flex-col overflow-hidden">
          {/* Formulário */}
          <form
            onSubmit={handleSave}
            className="space-y-2 border-b border-oak/15 p-3 dark:border-amberWarm-night/15"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold">
                {editingId ? 'Editando anotação' : 'Nova nota / síntese'}
              </span>
              <label className="flex items-center gap-1.5 text-xs">
                <span className="text-charcoalWarm/65 dark:text-ivorySoft/65">Pág.</span>
                <input
                  type="number"
                  min={1}
                  max={book.totalPages}
                  value={notePage}
                  onChange={(e) =>
                    setNotePage(Math.max(1, Number.parseInt(e.target.value, 10) || currentPage))
                  }
                  className="w-16 rounded-lg border border-oak/25 bg-white/70 px-2 py-0.5 text-center font-mono text-xs outline-none dark:border-amberWarm-night/25 dark:bg-black/30"
                />
                {notePage !== currentPage && (
                  <button
                    type="button"
                    onClick={() => setNotePage(currentPage)}
                    className="text-[11px] font-medium text-amberWarm-day underline dark:text-amberWarm-night"
                  >
                    atual ({currentPage})
                  </button>
                )}
              </label>
            </div>

            <textarea
              value={quote}
              onChange={(e) => setQuote(e.target.value)}
              rows={2}
              placeholder="Citação ou trecho do texto (opcional)..."
              className="w-full resize-none rounded-xl border border-oak/20 bg-white/60 px-3 py-1.5 text-xs outline-none focus:border-amberWarm-day dark:border-amberWarm-night/20 dark:bg-black/25 dark:focus:border-amberWarm-night"
            />

            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={3}
              placeholder="Sua síntese, comentário crítico ou questão de aula..."
              className="w-full resize-none rounded-xl border border-oak/20 bg-white/60 px-3 py-2 text-xs outline-none focus:border-amberWarm-day dark:border-amberWarm-night/20 dark:bg-black/25 dark:focus:border-amberWarm-night"
            />

            <div className="flex items-center gap-2">
              <input
                type="text"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                placeholder="Tags (ex.: método, Estado)"
                className="min-w-0 flex-1 rounded-xl border border-oak/20 bg-white/60 px-3 py-1.5 text-xs outline-none focus:border-amberWarm-day dark:border-amberWarm-night/20 dark:bg-black/25 dark:focus:border-amberWarm-night"
              />
              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="rounded-xl border border-oak/25 px-2.5 py-1.5 text-xs font-medium"
                >
                  Cancelar
                </button>
              )}
              <button
                type="submit"
                disabled={saving || (!content.trim() && !quote.trim())}
                className="flex items-center gap-1 rounded-xl bg-amberWarm-day px-3 py-1.5 text-xs font-bold text-white transition hover:brightness-110 disabled:opacity-40 dark:bg-amberWarm-night dark:text-nocturne"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>{editingId ? 'Atualizar' : 'Salvar'}</span>
              </button>
            </div>
          </form>

          {/* Lista de notas */}
          <div className="flex-1 space-y-2.5 overflow-y-auto p-3">
            {notes.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-oak/20 p-4 text-center text-xs text-charcoalWarm/70 dark:border-amberWarm-night/20 dark:text-ivorySoft/70">
                Nenhuma nota registrada neste volume ainda. Suas reflexões ficam salvas localmente no navegador.
              </p>
            ) : (
              notes.map((note) => (
                <article
                  key={note.id}
                  className="rounded-2xl border border-oak/15 bg-white/55 p-3 dark:border-amberWarm-night/15 dark:bg-black/25"
                >
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onGoToPage(note.page)}
                      className="rounded-lg bg-amberWarm-day/15 px-2 py-0.5 font-mono text-[11px] font-bold text-amberWarm-day transition hover:bg-amberWarm-day/25 dark:bg-amberWarm-night/20 dark:text-amberWarm-night"
                    >
                      Pág. {note.page}
                    </button>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => startEdit(note)}
                        aria-label="Editar anotação"
                        className="rounded-lg p-1 hover:bg-oak/10 dark:hover:bg-amberWarm-night/15"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void onDeleteNote(note.id)}
                        aria-label="Excluir anotação"
                        className="rounded-lg p-1 text-red-600/80 hover:bg-red-500/10 dark:text-red-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                  {note.quote && (
                    <blockquote className="mt-2 border-l-2 border-amberWarm-day/60 pl-2.5 font-serif text-xs italic text-charcoalWarm/85 dark:border-amberWarm-night/60 dark:text-ivorySoft/85">
                      “{note.quote}”
                    </blockquote>
                  )}
                  {note.content && (
                    <p className="mt-1.5 whitespace-pre-wrap text-xs leading-relaxed">
                      {note.content}
                    </p>
                  )}
                  {note.tags && (
                    <p className="mt-1.5 font-mono text-[10px] text-charcoalWarm/60 dark:text-ivorySoft/60">
                      #{note.tags}
                    </p>
                  )}
                </article>
              ))
            )}
          </div>
        </div>
      ) : (
        <div className="flex-1 space-y-2 overflow-y-auto p-3">
          {bookmarks.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-oak/20 p-4 text-center text-xs text-charcoalWarm/70 dark:border-amberWarm-night/20 dark:text-ivorySoft/70">
              Use o ícone de marcador na barra superior para salvar páginas importantes.
            </p>
          ) : (
            bookmarks.map((bm) => (
              <div
                key={bm.id}
                className="flex items-center justify-between rounded-2xl border border-oak/15 bg-white/55 px-3 py-2.5 dark:border-amberWarm-night/15 dark:bg-black/25"
              >
                <button
                  type="button"
                  onClick={() => onGoToPage(bm.page)}
                  className="flex items-center gap-2 text-left text-xs font-semibold hover:text-amberWarm-day dark:hover:text-amberWarm-night"
                >
                  <BookmarkIcon className="h-3.5 w-3.5 fill-current text-amberWarm-day dark:text-amberWarm-night" />
                  <span>{bm.label}</span>
                </button>
                <button
                  type="button"
                  onClick={() => void onToggleBookmark(bm.page)}
                  aria-label="Remover marcador"
                  className="rounded-lg p-1 text-red-600/80 hover:bg-red-500/10 dark:text-red-400"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))
          )}
        </div>
      )}
    </aside>
  );
}
