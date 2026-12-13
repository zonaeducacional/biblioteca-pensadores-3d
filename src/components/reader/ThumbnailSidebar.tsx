import { useEffect, useRef, useState } from 'react';
import { Bookmark as BookmarkIcon } from 'lucide-react';
import type { PDFDocumentProxy, RenderTask } from 'pdfjs-dist';

interface ThumbnailItemProps {
  pdfDoc: PDFDocumentProxy;
  pageNumber: number;
  isActive: boolean;
  isBookmarked: boolean;
  onSelect: (page: number) => void;
}

function ThumbnailItem({
  pdfDoc,
  pageNumber,
  isActive,
  isBookmarked,
  onSelect,
}: ThumbnailItemProps) {
  const containerRef = useRef<HTMLButtonElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [rendered, setRendered] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    let cancelled = false;
    let renderTask: RenderTask | null = null;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.some((entry) => entry.isIntersecting);
        if (!visible || rendered) return;

        observer.disconnect();
        void (async () => {
          try {
            const page = await pdfDoc.getPage(pageNumber);
            if (cancelled) return;
            const vp0 = page.getViewport({ scale: 1 });
            const scale = 128 / vp0.width;
            const vp = page.getViewport({ scale });
            const canvas = canvasRef.current;
            if (!canvas) return;
            canvas.width = Math.floor(vp.width);
            canvas.height = Math.floor(vp.height);
            const ctx = canvas.getContext('2d');
            if (!ctx) return;
            renderTask = page.render({ canvasContext: ctx, viewport: vp });
            await renderTask.promise;
            if (!cancelled) setRendered(true);
          } catch {
            // Ignora cancelamentos
          }
        })();
      },
      { rootMargin: '220px' }
    );

    observer.observe(el);
    return () => {
      cancelled = true;
      observer.disconnect();
      renderTask?.cancel();
    };
  }, [pdfDoc, pageNumber, rendered]);

  return (
    <button
      ref={containerRef}
      type="button"
      onClick={() => onSelect(pageNumber)}
      className={`group relative flex w-full flex-col items-center rounded-xl p-2 transition ${
        isActive
          ? 'bg-amberWarm-day/20 ring-2 ring-amberWarm-day dark:bg-amberWarm-night/20 dark:ring-amberWarm-night'
          : 'hover:bg-oak/10 dark:hover:bg-amberWarm-night/10'
      }`}
    >
      <div className="relative flex min-h-[120px] w-full items-center justify-center overflow-hidden rounded-md bg-white shadow">
        <canvas ref={canvasRef} className="block max-w-full" />
        {!rendered && (
          <span className="font-mono text-[11px] text-charcoalWarm/40">
            {pageNumber}
          </span>
        )}
        {isBookmarked && (
          <span className="absolute right-1 top-1 rounded bg-amberWarm-day p-0.5 text-white shadow dark:bg-amberWarm-night dark:text-nocturne">
            <BookmarkIcon className="h-3 w-3 fill-current" />
          </span>
        )}
      </div>
      <span className="mt-1.5 font-mono text-[11px] font-medium text-charcoalWarm/80 dark:text-ivorySoft/80">
        Pág. {pageNumber}
      </span>
    </button>
  );
}

interface ThumbnailSidebarProps {
  pdfDoc: PDFDocumentProxy;
  totalPages: number;
  currentPage: number;
  bookmarkedPages: Set<number>;
  onSelectPage: (page: number) => void;
}

export function ThumbnailSidebar({
  pdfDoc,
  totalPages,
  currentPage,
  bookmarkedPages,
  onSelectPage,
}: ThumbnailSidebarProps) {
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <aside
      aria-label="Miniaturas das páginas"
      className="h-full w-44 shrink-0 overflow-y-auto border-r border-oak/20 bg-linen/80 p-2.5 dark:border-amberWarm-night/20 dark:bg-nocturne/85"
    >
      <div className="mb-2 px-1 text-[11px] font-bold uppercase tracking-wider text-charcoalWarm/65 dark:text-ivorySoft/65">
        Páginas ({totalPages})
      </div>
      <div className="space-y-2">
        {pages.map((p) => (
          <ThumbnailItem
            key={p}
            pdfDoc={pdfDoc}
            pageNumber={p}
            isActive={p === currentPage}
            isBookmarked={bookmarkedPages.has(p)}
            onSelect={onSelectPage}
          />
        ))}
      </div>
    </aside>
  );
}
