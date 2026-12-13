import { useMemo } from 'react';
import {
  getBrassPlaqueTexture,
  getShelfLabelTexture,
  getWoodTextures,
} from './textures/woodTextureGenerator';

interface BookshelfMeshProps {
  theme: 'day' | 'night';
}

export const SHELF_LAYOUT = {
  width: 4.5,
  depth: 0.95,
  topShelfY: 0.45,
  bottomShelfY: -0.92,
  boardThickness: 0.09,
  backZ: -0.44,
};

export function BookshelfMesh({ theme }: BookshelfMeshProps) {
  const wood = useMemo(() => getWoodTextures(theme), [theme]);
  const plaqueTex = useMemo(() => getBrassPlaqueTexture(), []);
  const topLabelTex = useMemo(() => getShelfLabelTexture('Sociologia'), []);
  const bottomLabelTex = useMemo(() => getShelfLabelTexture('História & Política'), []);

  const stripColor = theme === 'day' ? '#FFE4B8' : '#FFBA66';
  const stripEmissiveIntensity = theme === 'day' ? 0.55 : 1.45;
  const shelfLightIntensity = theme === 'day' ? 0.45 : 1.55;

  return (
    <group position={[0, 0, 0]}>
      {/* Painel traseiro */}
      <mesh position={[0, 0.05, SHELF_LAYOUT.backZ]} receiveShadow castShadow>
        <boxGeometry args={[SHELF_LAYOUT.width, 3.3, 0.07]} />
        <meshStandardMaterial
          map={wood.map}
          bumpMap={wood.bumpMap}
          bumpScale={0.012}
          color={theme === 'day' ? '#BD8B5F' : '#6A442A'}
          roughness={0.82}
          metalness={0.04}
        />
      </mesh>

      {/* Lateral esquerda */}
      <mesh position={[-SHELF_LAYOUT.width / 2 + 0.06, 0.05, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.12, 3.3, SHELF_LAYOUT.depth]} />
        <meshStandardMaterial
          map={wood.map}
          bumpMap={wood.bumpMap}
          bumpScale={0.014}
          roughness={0.72}
          metalness={0.05}
        />
      </mesh>

      {/* Lateral direita */}
      <mesh position={[SHELF_LAYOUT.width / 2 - 0.06, 0.05, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.12, 3.3, SHELF_LAYOUT.depth]} />
        <meshStandardMaterial
          map={wood.map}
          bumpMap={wood.bumpMap}
          bumpScale={0.014}
          roughness={0.72}
          metalness={0.05}
        />
      </mesh>

      {/* Cornija superior */}
      <mesh position={[0, 1.72, 0.03]} castShadow receiveShadow>
        <boxGeometry args={[SHELF_LAYOUT.width + 0.22, 0.14, SHELF_LAYOUT.depth + 0.14]} />
        <meshStandardMaterial
          map={wood.map}
          bumpMap={wood.bumpMap}
          bumpScale={0.015}
          roughness={0.68}
          metalness={0.06}
        />
      </mesh>

      {/* Placa metálica da coleção na cornija */}
      <mesh position={[0, 1.72, SHELF_LAYOUT.depth / 2 + 0.105]}>
        <planeGeometry args={[1.95, 0.11]} />
        <meshStandardMaterial map={plaqueTex} roughness={0.35} metalness={0.65} />
      </mesh>

      {/* Prateleira superior (Sociologia) */}
      <mesh position={[0, SHELF_LAYOUT.topShelfY, 0]} castShadow receiveShadow>
        <boxGeometry
          args={[SHELF_LAYOUT.width - 0.12, SHELF_LAYOUT.boardThickness, SHELF_LAYOUT.depth]}
        />
        <meshStandardMaterial
          map={wood.map}
          bumpMap={wood.bumpMap}
          bumpScale={0.014}
          roughness={0.7}
          metalness={0.05}
        />
      </mesh>

      {/* Etiqueta prateleira superior */}
      <mesh position={[0, SHELF_LAYOUT.topShelfY, SHELF_LAYOUT.depth / 2 + 0.004]}>
        <planeGeometry args={[0.72, 0.072]} />
        <meshStandardMaterial map={topLabelTex} roughness={0.45} metalness={0.35} />
      </mesh>

      {/* Prateleira inferior (História & Política) */}
      <mesh position={[0, SHELF_LAYOUT.bottomShelfY, 0]} castShadow receiveShadow>
        <boxGeometry
          args={[SHELF_LAYOUT.width - 0.12, SHELF_LAYOUT.boardThickness, SHELF_LAYOUT.depth]}
        />
        <meshStandardMaterial
          map={wood.map}
          bumpMap={wood.bumpMap}
          bumpScale={0.014}
          roughness={0.7}
          metalness={0.05}
        />
      </mesh>

      {/* Etiqueta prateleira inferior */}
      <mesh position={[0, SHELF_LAYOUT.bottomShelfY, SHELF_LAYOUT.depth / 2 + 0.004]}>
        <planeGeometry args={[0.92, 0.072]} />
        <meshStandardMaterial map={bottomLabelTex} roughness={0.45} metalness={0.35} />
      </mesh>

      {/* Rodapé / aparador inferior */}
      <mesh position={[0, -1.68, 0.04]} castShadow receiveShadow>
        <boxGeometry args={[SHELF_LAYOUT.width + 0.14, 0.26, SHELF_LAYOUT.depth + 0.12]} />
        <meshStandardMaterial
          map={wood.map}
          bumpMap={wood.bumpMap}
          bumpScale={0.014}
          roughness={0.76}
          metalness={0.05}
        />
      </mesh>

      {/* Fitas LED âmbar embutidas */}
      <mesh position={[0, 1.63, 0.24]}>
        <boxGeometry args={[SHELF_LAYOUT.width - 0.45, 0.018, 0.04]} />
        <meshStandardMaterial
          color={stripColor}
          emissive={stripColor}
          emissiveIntensity={stripEmissiveIntensity}
          toneMapped={false}
        />
      </mesh>
      <pointLight
        position={[0, 1.48, 0.25]}
        color="#FFBE6B"
        intensity={shelfLightIntensity}
        distance={3.8}
        decay={2}
      />

      <mesh position={[0, SHELF_LAYOUT.topShelfY - 0.055, 0.24]}>
        <boxGeometry args={[SHELF_LAYOUT.width - 0.45, 0.018, 0.04]} />
        <meshStandardMaterial
          color={stripColor}
          emissive={stripColor}
          emissiveIntensity={stripEmissiveIntensity}
          toneMapped={false}
        />
      </mesh>
      <pointLight
        position={[0, SHELF_LAYOUT.topShelfY - 0.18, 0.25]}
        color="#FFBE6B"
        intensity={shelfLightIntensity}
        distance={3.8}
        decay={2}
      />

      {/* Aparadores de livro em latão fosco */}
      {[-1.58, 1.58].map((x, idx) => (
        <group key={`top-end-${idx}`} position={[x, SHELF_LAYOUT.topShelfY + 0.26, 0.02]}>
          <mesh castShadow>
            <boxGeometry args={[0.04, 0.42, 0.36]} />
            <meshStandardMaterial color="#B88E4A" roughness={0.38} metalness={0.78} />
          </mesh>
        </group>
      ))}
      {[-1.78, 1.78].map((x, idx) => (
        <group key={`bot-end-${idx}`} position={[x, SHELF_LAYOUT.bottomShelfY + 0.26, 0.02]}>
          <mesh castShadow>
            <boxGeometry args={[0.04, 0.42, 0.36]} />
            <meshStandardMaterial color="#B88E4A" roughness={0.38} metalness={0.78} />
          </mesh>
        </group>
      ))}

      {/* Mesa lateral + luminária acolhedora */}
      <group position={[3.05, -0.82, 0.55]}>
        {/* Tampo da mesinha */}
        <mesh position={[0, 0, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.48, 0.48, 0.06, 32]} />
          <meshStandardMaterial
            map={wood.map}
            bumpMap={wood.bumpMap}
            bumpScale={0.012}
            roughness={0.68}
          />
        </mesh>
        {/* Pé da mesinha */}
        <mesh position={[0, -0.54, 0]} castShadow>
          <cylinderGeometry args={[0.06, 0.12, 1.05, 16]} />
          <meshStandardMaterial color="#3A281A" roughness={0.65} metalness={0.25} />
        </mesh>
        {/* Base da luminária */}
        <mesh position={[0, 0.06, 0]} castShadow>
          <cylinderGeometry args={[0.14, 0.16, 0.06, 24]} />
          <meshStandardMaterial color="#B98D49" roughness={0.35} metalness={0.8} />
        </mesh>
        <mesh position={[0, 0.38, 0]} castShadow>
          <cylinderGeometry args={[0.022, 0.028, 0.62, 12]} />
          <meshStandardMaterial color="#B98D49" roughness={0.35} metalness={0.8} />
        </mesh>
        {/* Cúpula quente da luminária */}
        <mesh position={[0, 0.72, 0]} castShadow>
          <cylinderGeometry args={[0.16, 0.26, 0.28, 24, 1, false]} />
          <meshStandardMaterial
            color="#F5DFBA"
            emissive="#FFAD52"
            emissiveIntensity={theme === 'day' ? 0.25 : 0.95}
            roughness={0.65}
          />
        </mesh>
      </group>
    </group>
  );
}
