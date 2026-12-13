import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sparkles } from '@react-three/drei';
import * as THREE from 'three';

interface LibraryEnvironmentProps {
  theme: 'day' | 'night';
}

const DAY_BG = new THREE.Color('#EFE5D6');
const NIGHT_BG = new THREE.Color('#120E0B');

const DAY_AMBIENT = new THREE.Color('#FFF8EE');
const NIGHT_AMBIENT = new THREE.Color('#5E4431');

const DAY_KEY = new THREE.Color('#FFF2DF');
const NIGHT_KEY = new THREE.Color('#FFBA6B');

const DAY_WALL = new THREE.Color('#E6D8C5');
const NIGHT_WALL = new THREE.Color('#1C1510');

const DAY_FLOOR = new THREE.Color('#D5C1A8');
const NIGHT_FLOOR = new THREE.Color('#17110D');

export function LibraryEnvironment({ theme }: LibraryEnvironmentProps) {
  const ambientRef = useRef<THREE.AmbientLight>(null);
  const keyLightRef = useRef<THREE.DirectionalLight>(null);
  const warmLampRef = useRef<THREE.PointLight>(null);
  const fillLightRef = useRef<THREE.PointLight>(null);
  const wallMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const floorMatRef = useRef<THREE.MeshStandardMaterial>(null);

  const targets = useMemo(() => {
    const isDay = theme === 'day';
    return {
      bg: isDay ? DAY_BG : NIGHT_BG,
      ambientColor: isDay ? DAY_AMBIENT : NIGHT_AMBIENT,
      ambientIntensity: isDay ? 1.05 : 0.48,
      keyColor: isDay ? DAY_KEY : NIGHT_KEY,
      keyIntensity: isDay ? 1.65 : 1.05,
      lampIntensity: isDay ? 1.2 : 4.2,
      fillIntensity: isDay ? 0.85 : 1.15,
      wallColor: isDay ? DAY_WALL : NIGHT_WALL,
      floorColor: isDay ? DAY_FLOOR : NIGHT_FLOOR,
    };
  }, [theme]);

  useFrame((state, delta) => {
    const t = Math.min(1, delta * 4.5);
    if (state.scene.background instanceof THREE.Color) {
      state.scene.background.lerp(targets.bg, t);
    } else {
      state.scene.background = targets.bg.clone();
    }
    if (state.scene.fog instanceof THREE.Fog) {
      state.scene.fog.color.lerp(targets.bg, t);
    }
    if (ambientRef.current) {
      ambientRef.current.color.lerp(targets.ambientColor, t);
      ambientRef.current.intensity = THREE.MathUtils.lerp(
        ambientRef.current.intensity,
        targets.ambientIntensity,
        t
      );
    }
    if (keyLightRef.current) {
      keyLightRef.current.color.lerp(targets.keyColor, t);
      keyLightRef.current.intensity = THREE.MathUtils.lerp(
        keyLightRef.current.intensity,
        targets.keyIntensity,
        t
      );
    }
    if (warmLampRef.current) {
      warmLampRef.current.intensity = THREE.MathUtils.lerp(
        warmLampRef.current.intensity,
        targets.lampIntensity,
        t
      );
    }
    if (fillLightRef.current) {
      fillLightRef.current.intensity = THREE.MathUtils.lerp(
        fillLightRef.current.intensity,
        targets.fillIntensity,
        t
      );
    }
    if (wallMatRef.current) {
      wallMatRef.current.color.lerp(targets.wallColor, t);
    }
    if (floorMatRef.current) {
      floorMatRef.current.color.lerp(targets.floorColor, t);
    }
  });

  return (
    <>
      <fog attach="fog" args={[theme === 'day' ? '#EFE5D6' : '#120E0B', 9, 21]} />

      <ambientLight ref={ambientRef} intensity={theme === 'day' ? 1.05 : 0.48} />

      <hemisphereLight
        args={[
          theme === 'day' ? '#FFF8EE' : '#F4B972',
          theme === 'day' ? '#B99978' : '#1B120C',
          theme === 'day' ? 0.55 : 0.32,
        ]}
      />

      <directionalLight
        ref={keyLightRef}
        position={[3.6, 5.2, 5.4]}
        intensity={theme === 'day' ? 1.65 : 1.05}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={1}
        shadow-camera-far={16}
        shadow-camera-left={-4.5}
        shadow-camera-right={4.5}
        shadow-camera-top={3.5}
        shadow-camera-bottom={-3.5}
        shadow-bias={-0.0005}
      />

      {/* Luz quente da luminária lateral */}
      <pointLight
        ref={warmLampRef}
        position={[3.05, 0.45, 0.95]}
        color="#FFB866"
        intensity={theme === 'day' ? 1.2 : 4.2}
        distance={7.5}
        decay={2}
      />

      {/* Luz de preenchimento frontal suave para legibilidade das lombadas */}
      <pointLight
        ref={fillLightRef}
        position={[-1.4, 1.3, 4.2]}
        color={theme === 'day' ? '#FFF6E8' : '#E8AF6B'}
        intensity={theme === 'day' ? 0.85 : 1.15}
        distance={10}
        decay={2}
      />

      {/* Parede acolhedora atrás da estante */}
      <mesh position={[0, 0.5, -1.35]} receiveShadow>
        <planeGeometry args={[24, 14]} />
        <meshStandardMaterial
          ref={wallMatRef}
          color={theme === 'day' ? '#E6D8C5' : '#1C1510'}
          roughness={0.94}
          metalness={0.02}
        />
      </mesh>

      {/* Piso/bancada inferior */}
      <mesh position={[0, -1.9, 1.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[24, 16]} />
        <meshStandardMaterial
          ref={floorMatRef}
          color={theme === 'day' ? '#D5C1A8' : '#17110D'}
          roughness={0.85}
          metalness={0.04}
        />
      </mesh>

      {/* Poeira iluminada sutil no ambiente */}
      <Sparkles
        count={28}
        scale={[6.5, 3.8, 3.2]}
        position={[0, 0.3, 0.9]}
        size={theme === 'day' ? 1.2 : 1.6}
        speed={0.18}
        opacity={theme === 'day' ? 0.16 : 0.28}
        color={theme === 'day' ? '#F5D8A8' : '#F3BA6E'}
      />
    </>
  );
}
