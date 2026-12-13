import * as THREE from 'three';

export interface WoodMaterialTextures {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
}

const woodCache = new Map<'day' | 'night', WoodMaterialTextures>();
let brassPlaqueCache: THREE.CanvasTexture | null = null;
const labelCache = new Map<string, THREE.CanvasTexture>();

export function getWoodTextures(theme: 'day' | 'night'): WoodMaterialTextures {
  const cached = woodCache.get(theme);
  if (cached) return cached;

  const w = 512;
  const h = 512;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = w;
  colorCanvas.height = h;
  const cCtx = colorCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = w;
  bumpCanvas.height = h;
  const bCtx = bumpCanvas.getContext('2d')!;

  const base =
    theme === 'day'
      ? { r: 174, g: 122, b: 76 }
      : { r: 86, g: 53, b: 32 };

  cCtx.fillStyle = `rgb(${base.r}, ${base.g}, ${base.b})`;
  cCtx.fillRect(0, 0, w, h);

  bCtx.fillStyle = 'rgb(128,128,128)';
  bCtx.fillRect(0, 0, w, h);

  // Veios orgânicos de madeira
  for (let y = 0; y < h; y += 2) {
    const wave = Math.sin(y * 0.045) * 8 + Math.cos(y * 0.13) * 4;
    const delta = Math.sin(y * 0.19 + wave * 0.1) * 14;
    const r = Math.min(255, Math.max(0, Math.round(base.r + delta)));
    const g = Math.min(255, Math.max(0, Math.round(base.g + delta * 0.78)));
    const b = Math.min(255, Math.max(0, Math.round(base.b + delta * 0.55)));
    cCtx.fillStyle = `rgb(${r},${g},${b})`;
    cCtx.fillRect(0, y, w, 2);

    const bVal = Math.min(255, Math.max(0, Math.round(128 + delta * 2.2)));
    bCtx.fillStyle = `rgb(${bVal},${bVal},${bVal})`;
    bCtx.fillRect(0, y, w, 2);
  }

  // Fibra longitudinal e poros sutis
  for (let i = 0; i < 650; i++) {
    const px = Math.abs((Math.sin(i * 19.31) * 9831.2) % 1) * w;
    const py = Math.abs((Math.cos(i * 43.17) * 5127.7) % 1) * h;
    const len = 36 + (i % 60);
    cCtx.fillStyle =
      i % 2 === 0 ? 'rgba(30, 14, 4, 0.09)' : 'rgba(255, 224, 185, 0.06)';
    cCtx.fillRect(px, py, len, 1.5);
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(2, 1);
  map.colorSpace = THREE.SRGBColorSpace;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(2, 1);

  const entry = { map, bumpMap };
  woodCache.set(theme, entry);
  return entry;
}

export function getBrassPlaqueTexture(): THREE.CanvasTexture {
  if (brassPlaqueCache) return brassPlaqueCache;

  const w = 1024;
  const h = 160;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, '#9B6F35');
  grad.addColorStop(0.5, '#D7AD68');
  grad.addColorStop(1, '#8D612B');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = '#3E2712';
  ctx.lineWidth = 6;
  ctx.strokeRect(12, 12, w - 24, h - 24);

  ctx.fillStyle = '#2B190A';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 44px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('COLEÇÃO GRANDES CIENTISTAS SOCIAIS', w / 2, h / 2 + 2);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  brassPlaqueCache = tex;
  return tex;
}

export function getShelfLabelTexture(label: string): THREE.CanvasTexture {
  const cached = labelCache.get(label);
  if (cached) return cached;

  const w = 512;
  const h = 80;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#332011';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#C99A55';
  ctx.lineWidth = 4;
  ctx.strokeRect(6, 6, w - 12, h - 12);

  ctx.fillStyle = '#F2DCB3';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '600 28px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(label.toUpperCase(), w / 2, h / 2 + 1);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  labelCache.set(label, tex);
  return tex;
}
