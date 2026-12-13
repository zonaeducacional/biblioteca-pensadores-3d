import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import type { BookDiscipline } from '../data/catalog';

export type CameraPreset = 'overview' | BookDiscipline;

interface CameraRigProps {
  preset: CameraPreset;
  isInspecting: boolean;
}

const PRESET_VIEWS: Record<
  CameraPreset,
  { pos: THREE.Vector3; target: THREE.Vector3 }
> = {
  overview: {
    pos: new THREE.Vector3(0, 0.25, 6.25),
    target: new THREE.Vector3(0, 0.12, 0),
  },
  Sociologia: {
    pos: new THREE.Vector3(0, 1.05, 4.35),
    target: new THREE.Vector3(0, 0.92, 0),
  },
  Política: {
    pos: new THREE.Vector3(0.45, -0.3, 4.4),
    target: new THREE.Vector3(0.35, -0.45, 0),
  },
  História: {
    pos: new THREE.Vector3(-0.9, -0.3, 4.1),
    target: new THREE.Vector3(-0.95, -0.45, 0),
  },
};

export function CameraRig({ preset, isInspecting }: CameraRigProps) {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { camera } = useThree();
  const transitioningRef = useRef(false);
  const desiredPosRef = useRef(PRESET_VIEWS.overview.pos.clone());
  const desiredTargetRef = useRef(PRESET_VIEWS.overview.target.clone());

  useEffect(() => {
    if (isInspecting) {
      desiredPosRef.current.set(0, 0.25, 6.1);
      desiredTargetRef.current.set(0, 0.2, 0);
    } else {
      const cfg = PRESET_VIEWS[preset];
      desiredPosRef.current.copy(cfg.pos);
      desiredTargetRef.current.copy(cfg.target);
    }
    transitioningRef.current = true;
  }, [preset, isInspecting]);

  useFrame((_, delta) => {
    if (!transitioningRef.current) return;
    const t = Math.min(1, delta * 4.5);
    camera.position.lerp(desiredPosRef.current, t);
    if (controlsRef.current) {
      controlsRef.current.target.lerp(desiredTargetRef.current, t);
      controlsRef.current.update();
    }
    if (
      camera.position.distanceTo(desiredPosRef.current) < 0.025 &&
      (!controlsRef.current ||
        controlsRef.current.target.distanceTo(desiredTargetRef.current) < 0.025)
    ) {
      transitioningRef.current = false;
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      enabled={!isInspecting}
      enableDamping
      dampingFactor={0.07}
      enablePan={false}
      minDistance={3.2}
      maxDistance={8.6}
      minAzimuthAngle={-0.65}
      maxAzimuthAngle={0.65}
      minPolarAngle={Math.PI * 0.28}
      maxPolarAngle={Math.PI * 0.62}
      onStart={() => {
        transitioningRef.current = false;
      }}
    />
  );
}
