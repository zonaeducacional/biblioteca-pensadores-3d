import { useEffect, useMemo, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { CATALOG, type BookItem } from '../data/catalog';
import type { ReadingProgress } from '../db/libraryDb';
import { Book3D, type InspectAnglePreset, getBookThickness } from './Book3D';
import { BookshelfMesh, SHELF_LAYOUT } from './BookshelfMesh';
import { CameraRig, type CameraPreset } from './CameraRig';
import { LibraryEnvironment } from './LibraryEnvironment';

interface LibrarySceneProps {
  theme: 'day' | 'night';
  isPaused: boolean;
  cameraPreset: CameraPreset;
  selectedBook: BookItem | null;
  hoveredBook: BookItem | null;
  matchingBookIds: Set<string>;
  hasActiveFilter: boolean;
  progressByBook: Record<string, ReadingProgress>;
  inspectAngle: { preset: InspectAnglePreset; nonce: number } | null;
  onHoverBook: (book: BookItem | null) => void;
  onSelectBook: (book: BookItem | null) => void;
  onWebglUnsupported: () => void;
}

function checkWebGLAvailable(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl2') ||
        canvas.getContext('webgl') ||
        canvas.getContext('experimental-webgl'))
    );
  } catch {
    return false;
  }
}

function computeShelfPositions(): Record<string, [number, number, number]> {
  const positions: Record<string, [number, number, number]> = {};
  const gap = 0.14;
  const bookHeight = 1.02;

  for (const row of [0, 1] as const) {
    const rowBooks = CATALOG.filter((b) => b.shelf.row === row).sort(
      (a, b) => a.shelf.index - b.shelf.index
    );
    const totalWidth =
      rowBooks.reduce((acc, b) => acc + getBookThickness(b.totalPages), 0) +
      Math.max(0, rowBooks.length - 1) * gap;

    let cursorX = -totalWidth / 2;
    const baseShelfY =
      row === 0 ? SHELF_LAYOUT.topShelfY : SHELF_LAYOUT.bottomShelfY;
    const centerY = baseShelfY + SHELF_LAYOUT.boardThickness / 2 + bookHeight / 2;

    for (const book of rowBooks) {
      const thick = getBookThickness(book.totalPages);
      const centerX = cursorX + thick / 2;
      positions[book.id] = [centerX, centerY, 0.04];
      cursorX += thick + gap;
    }
  }

  return positions;
}

export function LibraryScene({
  theme,
  isPaused,
  cameraPreset,
  selectedBook,
  hoveredBook,
  matchingBookIds,
  hasActiveFilter,
  progressByBook,
  inspectAngle,
  onHoverBook,
  onSelectBook,
  onWebglUnsupported,
}: LibrarySceneProps) {
  const [webglOk] = useState(() => checkWebGLAvailable());
  const shelfPositions = useMemo(() => computeShelfPositions(), []);

  useEffect(() => {
    if (!webglOk) {
      onWebglUnsupported();
    }
  }, [webglOk, onWebglUnsupported]);

  if (!webglOk) {
    return null;
  }

  return (
    <div className="relative h-full w-full">
      <Canvas
        shadows
        dpr={[1, 1.75]}
        frameloop={isPaused ? 'never' : 'always'}
        camera={{ position: [0, 0.25, 6.25], fov: 38, near: 0.1, far: 45 }}
        onPointerMissed={() => {
          if (selectedBook) {
            onSelectBook(null);
          }
        }}
      >
        <LibraryEnvironment theme={theme} />
        <BookshelfMesh theme={theme} />
        <CameraRig preset={cameraPreset} isInspecting={selectedBook !== null} />

        {CATALOG.map((book) => {
          const isSelected = selectedBook?.id === book.id;
          const isHovered = hoveredBook?.id === book.id && !selectedBook;
          const matches = matchingBookIds.has(book.id);
          const isHighlighted = hasActiveFilter && matches;
          const isDimmed = hasActiveFilter && !matches;
          const progressPercent = progressByBook[book.id]?.percent ?? 0;

          return (
            <Book3D
              key={book.id}
              book={book}
              shelfPosition={shelfPositions[book.id]}
              isHovered={isHovered}
              isSelected={isSelected}
              isAnySelected={selectedBook !== null}
              isHighlighted={isHighlighted}
              isDimmed={isDimmed}
              progressPercent={progressPercent}
              inspectAngle={isSelected ? inspectAngle : null}
              onHoverChange={onHoverBook}
              onSelect={(b) => onSelectBook(b)}
            />
          );
        })}
      </Canvas>
    </div>
  );
}
