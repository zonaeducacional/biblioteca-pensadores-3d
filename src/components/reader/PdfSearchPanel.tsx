import { useRef, useState } from 'react';
import { Loader2, Search, StopCircle, X } from 'lucide-react';
import type { PDFDocumentProxy } from 'pdfjs-dist';

export interface SearchHit {
  page: number;
  snippet: string;
  count: number;
}

interface PdfSearchPanelProps {
  bookId: string;
  pdfDoc: PDFDocumentProxy;
  totalPages: number;
  onGoToPage: (page: number) => void;
  onClose: () => void;
}

const textCacheByBook = new Map<string, Map<number, string>>();

function normalizeForSearch(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

export function PdfSearchPanel({
  bookId,
  pdfDoc,
  totalPages,
  onGoToPage,
  onClose,
}: PdfSearchPanelProps) {
  const [query, setQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [scannedPages, setScannedPages] = useState(0);
  const [hits, setHits] = useState<SearchHit[]>([]);
  const [hasSearched, setHasSearched] = useState(false);
  const cancelRef = useRef(false);

  const runSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (trimmed.length < 2) return;

    cancelRef.current = false;
    setSearching(true);
    setHasSearched(true);
    setHits([]);
    setScannedPages(0);

    let bookCache = textCacheByBook.get(bookId);
    if (!bookCache) {
      bookCache = new Map<number, string>();
      textCacheByBook.set(bookId, bookCache);
    }

    const normQuery = normalizeForSearch(trimmed);
    const collected: SearchHit[] = [];

    for (let p = 1; p <= totalPages; p++) {
      if (cancelRef.current) break;

      let rawText = bookCache.get(p);
      if (rawText === undefined) {
        try {
          const page = await pdfDoc.getPage(p);
          const textContent = await page.getTextContent();
          rawText = textContent.items
            .map((item) => ('str' in item ? item.str : ''))
            .join(' ')
            .replace(/\s+/g, ' ')
            .trim();
          bookCache.set(p, rawText);
        } catch {
          rawText = '';
        }
      }

      const normText = normalizeForSearch(rawText);
      const firstIdx = normText.indexOf(normQuery);
      if (firstIdx !== -1) {
        let count = 0;
        let pos = firstIdx;
        while (pos !== -1) {
          count += 1;
          pos = normText.indexOf(normQuery, pos + normQuery.length);
        }

        const start = Math.max(0, firstIdx - 42);
        const end = Math.min(rawText.length, firstIdx + trimmed.length + 78);
        const snippet = `${start > 0 ? '…' : ''}${rawText.slice(start, end)}${
          end < rawText.length ? '…' : ''
        }`;

        collected.push({ page: p, snippet, count });
        setHits([...collected]);
      }

      if (p % 6 === 0 || p === totalPages) {
        setScannedPages(p);
        await new Promise((r) => setTimeout(r, 0));
      }
    }

    setSearching(false);
  };

  return (
    <aside
      aria-label="Busca no texto OCR"
      className="flex h-full w-80 shrink-0 flex-col border-l border-oak/20 bg-linen/90 dark:border-amberWarm-night/20 dark:bg-nocturne/90"
    >
      <div className="flex items-center justify-between border-b border-oak/15 px-4 py-3 dark:border-amberWarm-night/15">
        <div className="flex items-center gap-2">
          <Search className="h-4 w-4 text-amberWarm-day dark:text-amberWarm-night" />
          <h3 className="font-serif text-lg font-bold">Buscar no Livro (OCR)</h3>
        </div>
        <button
          type="button"
          onClick={() => {
            cancelRef.current = true;
            onClose();
          }}
          aria-label="Fechar busca no livro"
          className="rounded-lg p-1 hover:bg-oak/10 dark:hover:bg-amberWarm-night/15"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <form onSubmit={runSearch} className="border-b border-oak/15 p-3 dark:border-amberWarm-night/15">
        <div className="flex gap-1.5">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Termo ou conceito..."
            className="min-w-0 flex-1 rounded-xl border border-oak/25 bg-white/70 px-3 py-1.5 text-sm outline-none focus:border-amberWarm-day dark:border-amberWarm-night/25 dark:bg-black/30 dark:focus:border-amberWarm-night"
          />
          {searching ? (
            <button
              type="button"
              onClick={() => {
                cancelRef.current = true;
              }}
              className="flex items-center gap-1 rounded-xl bg-red-600 px-3 py-1.5 text-xs font-semibold text-white"
            >
              <StopCircle className="h-3.5 w-3.5" />
              <span>Parar</span>
            </button>
          ) : (
            <button
              type="submit"
              disabled={query.trim().length < 2}
              className="rounded-xl bg-amberWarm-day px-3 py-1.5 text-xs font-bold text-white transition hover:brightness-110 disabled:opacity-40 dark:bg-amberWarm-night dark:text-nocturne"
            >
              Buscar
            </button>
          )}
        </div>

        {searching && (
          <div className="mt-2.5 space-y-1">
            <div className="flex items-center justify-between text-[11px] text-charcoalWarm/70 dark:text-ivorySoft/70">
              <span className="flex items-center gap-1.5">
                <Loader2 className="h-3 w-3 animate-spin" />
                Lendo camada OCR...
              </span>
              <span className="font-mono">
                {scannedPages}/{totalPages}
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-oak/15 dark:bg-amberWarm-night/15">
              <div
                className="h-full bg-amberWarm-day transition-all dark:bg-amberWarm-night"
                style={{ width: `${Math.round((scannedPages / totalPages) * 100)}%` }}
              />
            </div>
          </div>
        )}
      </form>

      <div className="flex-1 space-y-2 overflow-y-auto p-3">
        {!hasSearched && (
          <p className="rounded-xl border border-dashed border-oak/20 p-4 text-xs leading-relaxed text-charcoalWarm/70 dark:border-amberWarm-night/20 dark:text-ivorySoft/70">
            Digite uma palavra ou expressão (mínimo 2 letras) para pesquisar diretamente na camada OCR deste volume.
          </p>
        )}

        {hasSearched && !searching && hits.length === 0 && (
          <p className="p-3 text-xs text-charcoalWarm/70 dark:text-ivorySoft/70">
            Nenhuma ocorrência encontrada para “{query}”.
          </p>
        )}

        {hits.length > 0 && (
          <p className="px-1 text-[11px] font-semibold uppercase tracking-wider text-charcoalWarm/65 dark:text-ivorySoft/65">
            {hits.length} {hits.length === 1 ? 'página encontrada' : 'páginas encontradas'}
          </p>
        )}

        {hits.map((hit) => (
          <button
            key={hit.page}
            type="button"
            onClick={() => onGoToPage(hit.page)}
            className="w-full rounded-2xl border border-oak/15 bg-white/55 p-3 text-left transition hover:border-amberWarm-day dark:border-amberWarm-night/15 dark:bg-black/25 dark:hover:border-amberWarm-night"
          >
            <div className="flex items-center justify-between">
              <span className="rounded-md bg-amberWarm-day/15 px-2 py-0.5 font-mono text-[11px] font-bold text-amberWarm-day dark:bg-amberWarm-night/20 dark:text-amberWarm-night">
                Página {hit.page}
              </span>
              <span className="font-mono text-[10px] text-charcoalWarm/60 dark:text-ivorySoft/60">
                {hit.count}x
              </span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-charcoalWarm/85 dark:text-ivorySoft/85">
              {hit.snippet}
            </p>
          </button>
        ))}
      </div>
    </aside>
  );
}
