import { useEffect, useRef, useState } from 'react';
import type { PDFDocumentProxy, RenderTask } from 'pdfjs-dist';

export type VisualFilterMode = 'original' | 'sepia' | 'night';
export type FitMode = 'fit-page' | 'fit-width' | 'manual';

interface PdfPageCanvasProps {
  pdfDoc: PDFDocumentProxy;
  pageNumber: number;
  fitMode: FitMode;
  zoom: number;
  containerWidth: number;
  containerHeight: number;
  isDoubleSpreadSlot?: boolean;
  visualFilter: VisualFilterMode;
  onPageMetrics?: (pageNumber: number, isLandscape: boolean) => void;
}

export function PdfPageCanvas({
  pdfDoc,
  pageNumber,
  fitMode,
  zoom,
  containerWidth,
  containerHeight,
  isDoubleSpreadSlot = false,
  visualFilter,
  onPageMetrics,
}: PdfPageCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [rendering, setRendering] = useState(true);

  useEffect(() => {
    let cancelled = false;
    let renderTask: RenderTask | null = null;

    async function render() {
      const canvas = canvasRef.current;
      if (!canvas) return;
      setRendering(true);

      try {
        const page = await pdfDoc.getPage(pageNumber);
        if (cancelled) return;

        const baseViewport = page.getViewport({ scale: 1 });
        const isLandscape = baseViewport.width > baseViewport.height;
        onPageMetrics?.(pageNumber, isLandscape);

        const availW = Math.max(240, isDoubleSpreadSlot ? containerWidth * 0.47 : containerWidth - 36);
        const availH = Math.max(240, containerHeight - 36);

        let scale = zoom;
        if (fitMode === 'fit-page') {
          scale = Math.min(availW / baseViewport.width, availH / baseViewport.height);
        } else if (fitMode === 'fit-width') {
          scale = availW / baseViewport.width;
        }
        scale = Math.max(0.35, Math.min(3.2, scale));

        const viewport = page.getViewport({ scale });
        const outputScale = Math.min(window.devicePixelRatio || 1, 2);

        canvas.width = Math.floor(viewport.width * outputScale);
        canvas.height = Math.floor(viewport.height * outputScale);
        canvas.style.width = `${Math.floor(viewport.width)}px`;
        canvas.style.height = `${Math.floor(viewport.height)}px`;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        ctx.setTransform(outputScale, 0, 0, outputScale, 0, 0);
        renderTask = page.render({
          canvasContext: ctx,
          viewport,
        });

        await renderTask.promise;
        if (!cancelled) {
          setRendering(false);
        }
      } catch (err) {
        if (!cancelled) {
          const name = (err as { name?: string })?.name;
          if (name !== 'RenderingCancelledException') {
            setRendering(false);
          }
        }
      }
    }

    void render();

    return () => {
      cancelled = true;
      renderTask?.cancel();
    };
  }, [
    pdfDoc,
    pageNumber,
    fitMode,
    zoom,
    containerWidth,
    containerHeight,
    isDoubleSpreadSlot,
    onPageMetrics,
  ]);

  const filterClass =
    visualFilter === 'sepia'
      ? 'pdf-filter-sepia'
      : visualFilter === 'night'
      ? 'pdf-filter-night'
      : 'pdf-filter-original';

  return (
    <div className="relative flex items-center justify-center overflow-hidden rounded-lg bg-white shadow-2xl ring-1 ring-black/15">
      <canvas ref={canvasRef} className={`block transition-[filter] duration-200 ${filterClass}`} />
      {rendering && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/5">
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-amberWarm-day border-t-transparent dark:border-amberWarm-night" />
        </div>
      )}
    </div>
  );
}
