import { useEffect, useMemo, useRef } from 'react';
import { type ThreeEvent, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { BookItem } from '../data/catalog';
import { getBookTextures } from './textures/coverTextureGenerator';

export type InspectAnglePreset = 'front' | 'spine' | 'back';

interface Book3DProps {
  book: BookItem;
  shelfPosition: [number, number, number];
  isHovered: boolean;
  isSelected: boolean;
  isAnySelected: boolean;
  isHighlighted: boolean;
  isDimmed: boolean;
  progressPercent: number;
  inspectAngle: { preset: InspectAnglePreset; nonce: number } | null;
  onHoverChange: (book: BookItem | null) => void;
  onSelect: (book: BookItem) => void;
}

export function getBookThickness(totalPages: number): number {
  return 0.13 + Math.min(totalPages, 560) * 0.00046;
}

const BOOK_HEIGHT = 1.02;
const BOOK_DEPTH = 0.68;

export function Book3D({
  book,
  shelfPosition,
  isHovered,
  isSelected,
  isAnySelected,
  isHighlighted,
  isDimmed,
  progressPercent,
  inspectAngle,
  onHoverChange,
  onSelect,
}: Book3DProps) {
  const groupRef = useRef<THREE.Group>(null);
  const draggingRef = useRef(false);
  const dragDistanceRef = useRef(0);
  const lastPointerRef = useRef({ x: 0, y: 0 });
  const targetInspectRotRef = useRef({ x: 0.06, y: -Math.PI / 2 + 0.32 });

  const thickness = useMemo(() => getBookThickness(book.totalPages), [book.totalPages]);
  const textures = useMemo(() => getBookTextures(book), [book]);

  // Reage a presets rápidos de inspeção (Capa / Lombada / Contracapa)
  useEffect(() => {
    if (!isSelected) return;
    if (!inspectAngle) {
      targetInspectRotRef.current = { x: 0.06, y: -Math.PI / 2 + 0.32 };
      return;
    }
    if (inspectAngle.preset === 'front') {
      targetInspectRotRef.current = { x: 0.06, y: -Math.PI / 2 + 0.18 };
    } else if (inspectAngle.preset === 'spine') {
      targetInspectRotRef.current = { x: 0.04, y: 0.08 };
    } else {
      targetInspectRotRef.current = { x: 0.06, y: Math.PI / 2 - 0.18 };
    }
  }, [isSelected, inspectAngle]);

  useEffect(() => {
    if (!isSelected) {
      draggingRef.current = false;
    }
  }, [isSelected]);

  useFrame((_, delta) => {
    const grp = groupRef.current;
    if (!grp) return;

    const speed = Math.min(1, delta * 7.5);

    if (isSelected) {
      // Traz o livro para o primeiro plano (à esquerda do painel de inspeção)
      grp.position.x = THREE.MathUtils.lerp(grp.position.x, -0.78, speed);
      grp.position.y = THREE.MathUtils.lerp(grp.position.y, 0.25, speed);
      grp.position.z = THREE.MathUtils.lerp(grp.position.z, 3.65, speed);

      const targetScale = 1.48;
      grp.scale.setScalar(THREE.MathUtils.lerp(grp.scale.x, targetScale, speed));

      if (!draggingRef.current) {
        grp.rotation.x = THREE.MathUtils.lerp(
          grp.rotation.x,
          targetInspectRotRef.current.x,
          speed
        );
        grp.rotation.y = THREE.MathUtils.lerp(
          grp.rotation.y,
          targetInspectRotRef.current.y,
          speed
        );
        grp.rotation.z = THREE.MathUtils.lerp(grp.rotation.z, 0, speed);
      }
      return;
    }

    // Na estante: desliza para fora se hovered ou destacado na busca
    const zPull = isHovered ? 0.34 : isHighlighted ? 0.16 : isDimmed ? -0.09 : 0;
    const yLift = isHovered ? 0.04 : 0;
    const tiltX = isHovered ? 0.06 : 0;

    grp.position.x = THREE.MathUtils.lerp(grp.position.x, shelfPosition[0], speed);
    grp.position.y = THREE.MathUtils.lerp(grp.position.y, shelfPosition[1] + yLift, speed);
    grp.position.z = THREE.MathUtils.lerp(grp.position.z, shelfPosition[2] + zPull, speed);

    const restScale = isAnySelected ? 0.96 : 1;
    grp.scale.setScalar(THREE.MathUtils.lerp(grp.scale.x, restScale, speed));

    grp.rotation.x = THREE.MathUtils.lerp(grp.rotation.x, tiltX, speed);
    grp.rotation.y = THREE.MathUtils.lerp(grp.rotation.y, 0, speed);
    grp.rotation.z = THREE.MathUtils.lerp(grp.rotation.z, 0, speed);
  });

  const handlePointerOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    document.body.style.cursor = isSelected ? 'grab' : 'pointer';
    if (!isAnySelected) {
      onHoverChange(book);
    }
  };

  const handlePointerOut = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    if (!draggingRef.current) {
      document.body.style.cursor = 'auto';
    }
    onHoverChange(null);
  };

  const handlePointerDown = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    dragDistanceRef.current = 0;
    if (isSelected) {
      draggingRef.current = true;
      lastPointerRef.current = { x: e.clientX, y: e.clientY };
      document.body.style.cursor = 'grabbing';
      (e.target as HTMLElement | null)?.setPointerCapture?.(e.pointerId);
    }
  };

  const handlePointerMove = (e: ThreeEvent<PointerEvent>) => {
    if (!isSelected || !draggingRef.current || !groupRef.current) return;
    e.stopPropagation();
    const dx = e.clientX - lastPointerRef.current.x;
    const dy = e.clientY - lastPointerRef.current.y;
    dragDistanceRef.current += Math.abs(dx) + Math.abs(dy);
    lastPointerRef.current = { x: e.clientX, y: e.clientY };

    const nextY = groupRef.current.rotation.y + dx * 0.011;
    const nextX = THREE.MathUtils.clamp(
      groupRef.current.rotation.x + dy * 0.008,
      -0.7,
      0.7
    );
    groupRef.current.rotation.y = nextY;
    groupRef.current.rotation.x = nextX;
    targetInspectRotRef.current = { x: nextX, y: nextY };
  };

  const handlePointerUp = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    if (draggingRef.current) {
      draggingRef.current = false;
      document.body.style.cursor = isSelected ? 'grab' : 'pointer';
    }
  };

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (dragDistanceRef.current > 8) return;
    if (!isSelected) {
      onSelect(book);
    }
  };

  const boardThick = 0.014;
  const innerWidth = thickness - boardThick * 2;
  const innerHeight = BOOK_HEIGHT - 0.028;
  const innerDepth = BOOK_DEPTH - 0.022;

  return (
    <group
      ref={groupRef}
      position={shelfPosition}
      onPointerOver={handlePointerOver}
      onPointerOut={handlePointerOut}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onClick={handleClick}
    >
      {/* Miolo de páginas (levemente recuado dentro das capas rígidas) */}
      <mesh position={[0, 0, -0.006]} castShadow receiveShadow>
        <boxGeometry args={[innerWidth, innerHeight, innerDepth]} />
        <meshStandardMaterial
          map={textures.edges}
          roughness={0.86}
          metalness={0.01}
          color={isDimmed ? '#BDB4A6' : '#FFFDF8'}
        />
      </mesh>

      {/* Lombada frontal (voltada para +Z quando o livro está na estante) */}
      <mesh position={[0, 0, BOOK_DEPTH / 2 - boardThick / 2]} castShadow receiveShadow>
        <boxGeometry args={[thickness, BOOK_HEIGHT, boardThick]} />
        <meshStandardMaterial
          map={textures.spine}
          roughness={0.55}
          metalness={0.08}
          color={isDimmed ? '#999999' : '#FFFFFF'}
        />
      </mesh>

      {/* Capa frontal (face direita do livro na estante, +X) */}
      <mesh position={[thickness / 2 - boardThick / 2, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[boardThick, BOOK_HEIGHT, BOOK_DEPTH]} />
        <meshStandardMaterial
          map={textures.front}
          roughness={0.52}
          metalness={0.06}
          color={isDimmed ? '#999999' : '#FFFFFF'}
        />
      </mesh>

      {/* Contracapa (face esquerda do livro na estante, -X) */}
      <mesh position={[-thickness / 2 + boardThick / 2, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[boardThick, BOOK_HEIGHT, BOOK_DEPTH]} />
        <meshStandardMaterial
          map={textures.back}
          roughness={0.56}
          metalness={0.05}
          color={isDimmed ? '#999999' : '#FFFFFF'}
        />
      </mesh>

      {/* Fita marcadora sutil quando já há leitura iniciada */}
      {progressPercent > 0 && (
        <mesh position={[0, -BOOK_HEIGHT / 2 - 0.018, 0.08]} castShadow>
          <boxGeometry args={[0.022, 0.055, 0.012]} />
          <meshStandardMaterial color={book.palette.accent} roughness={0.45} />
        </mesh>
      )}
    </group>
  );
}
