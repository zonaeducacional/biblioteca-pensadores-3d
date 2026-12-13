import * as THREE from 'three';
import type { BookItem, CoverPattern } from '../../data/catalog';

interface BookTextureSet {
  front: THREE.CanvasTexture;
  spine: THREE.CanvasTexture;
  back: THREE.CanvasTexture;
  edges: THREE.CanvasTexture;
  previewUrl: string;
}

const bookTextureCache = new Map<string, BookTextureSet>();
const previewUrlCache = new Map<string, string>();
let sharedEdgesTexture: THREE.CanvasTexture | null = null;

function drawPaperGrain(ctx: CanvasRenderingContext2D, width: number, height: number, alpha = 0.045): void {
  ctx.save();
  for (let i = 0; i < 4200; i++) {
    const x = (Math.sin(i * 12.9898) * 43758.5453) % 1;
    const y = (Math.sin(i * 78.233) * 24634.6345) % 1;
    const px = Math.abs(x) * width;
    const py = Math.abs(y) * height;
    ctx.fillStyle = i % 2 === 0 ? `rgba(255,255,255,${alpha})` : `rgba(0,0,0,${alpha * 0.85})`;
    ctx.fillRect(px, py, 2, 2);
  }
  // Sutis linhas de linho horizontal/vertical
  ctx.strokeStyle = `rgba(255,255,255,${alpha * 0.45})`;
  ctx.lineWidth = 1;
  for (let y = 0; y < height; y += 6) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }
  ctx.restore();
}

function drawPatternMotif(
  ctx: CanvasRenderingContext2D,
  pattern: CoverPattern,
  accent: string,
  secondary: string,
  w: number,
  h: number
): void {
  ctx.save();
  if (pattern === 'sociology-arcs') {
    ctx.strokeStyle = accent;
    ctx.globalAlpha = 0.22;
    ctx.lineWidth = 3;
    for (let r = 90; r <= 340; r += 44) {
      ctx.beginPath();
      ctx.arc(w * 0.82, h * 0.64, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = secondary;
    ctx.globalAlpha = 0.35;
    ctx.beginPath();
    ctx.arc(w * 0.82, h * 0.64, 72, 0, Math.PI * 2);
    ctx.fill();
  } else if (pattern === 'politics-construct') {
    ctx.fillStyle = accent;
    ctx.globalAlpha = 0.16;
    ctx.beginPath();
    ctx.moveTo(w * 0.45, h * 0.38);
    ctx.lineTo(w, h * 0.24);
    ctx.lineTo(w, h * 0.82);
    ctx.lineTo(w * 0.28, h * 0.72);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = accent;
    ctx.globalAlpha = 0.36;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(w * 0.08, h * 0.69);
    ctx.lineTo(w * 0.92, h * 0.56);
    ctx.stroke();
  } else {
    // history-strata
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2.5;
    for (let i = 0; i < 8; i++) {
      ctx.globalAlpha = 0.14 + i * 0.025;
      const y = h * 0.52 + i * 32;
      ctx.beginPath();
      ctx.moveTo(w * 0.09, y);
      ctx.lineTo(w * (0.91 - i * 0.03), y - 24);
      ctx.stroke();
    }
    ctx.fillStyle = accent;
    ctx.globalAlpha = 0.16;
    ctx.fillRect(w * 0.68, h * 0.42, 160, 160);
  }
  ctx.restore();
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function createFrontCoverCanvas(book: BookItem): HTMLCanvasElement {
  const w = 768;
  const h = 1152;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, book.palette.primary);
  grad.addColorStop(1, book.palette.secondary);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  drawPatternMotif(ctx, book.palette.pattern, book.palette.accent, book.palette.secondary, w, h);
  drawPaperGrain(ctx, w, h, 0.04);

  // Vinco sutil junto à lombada (lado esquerdo)
  const hingeGrad = ctx.createLinearGradient(0, 0, 38, 0);
  hingeGrad.addColorStop(0, 'rgba(0,0,0,0.34)');
  hingeGrad.addColorStop(0.5, 'rgba(255,255,255,0.08)');
  hingeGrad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = hingeGrad;
  ctx.fillRect(0, 0, 38, h);

  // Moldura editorial clássica
  ctx.strokeStyle = book.palette.accent;
  ctx.globalAlpha = 0.55;
  ctx.lineWidth = 3;
  ctx.strokeRect(48, 48, w - 96, h - 96);
  ctx.globalAlpha = 0.25;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(60, 60, w - 120, h - 120);
  ctx.globalAlpha = 1;

  // Cabeçalho da Coleção
  ctx.fillStyle = book.palette.accent;
  ctx.font = '600 22px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('COLEÇÃO GRANDES CIENTISTAS SOCIAIS', 84, 118);

  // Selo da disciplina + volume
  ctx.fillStyle = book.palette.accent;
  ctx.fillRect(84, 144, 214, 42);
  ctx.fillStyle = book.palette.secondary;
  ctx.font = '700 21px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(`${book.discipline.toUpperCase()}  •  ${book.volumeNumber.toUpperCase()}`, 98, 172);

  // Nome principal do pensador
  ctx.fillStyle = book.palette.spineText;
  const authorLines = wrapTextLines(ctx, book.author, w - 168);
  let cursorY = 300;
  ctx.font = '700 84px "Cormorant Garamond", Georgia, serif';
  const measured = wrapTextLines(ctx, book.author, w - 172);
  const useSmaller = measured.length > 2 || book.author.length > 18;
  ctx.font = useSmaller
    ? '700 68px "Cormorant Garamond", Georgia, serif'
    : '700 84px "Cormorant Garamond", Georgia, serif';
  const finalAuthorLines = useSmaller ? wrapTextLines(ctx, book.author, w - 172) : authorLines;

  for (const line of finalAuthorLines) {
    ctx.fillText(line, 84, cursorY);
    cursorY += useSmaller ? 76 : 90;
  }

  // Linha divisória
  ctx.fillStyle = book.palette.accent;
  ctx.fillRect(84, cursorY + 10, 140, 5);

  // Subtítulo editorial
  ctx.fillStyle = book.palette.spineText;
  ctx.globalAlpha = 0.9;
  ctx.font = '500 28px "Plus Jakarta Sans", system-ui, sans-serif';
  const subLines = wrapTextLines(ctx, book.subtitle, w - 176);
  let subY = cursorY + 64;
  for (const line of subLines.slice(0, 4)) {
    ctx.fillText(line, 84, subY);
    subY += 38;
  }
  ctx.globalAlpha = 1;

  // Bloco inferior com organizador e coordenação
  ctx.fillStyle = 'rgba(0, 0, 0, 0.24)';
  ctx.fillRect(60, h - 255, w - 120, 195);

  ctx.fillStyle = book.palette.accent;
  ctx.font = '600 20px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('ORGANIZAÇÃO', 88, h - 202);

  ctx.fillStyle = book.palette.spineText;
  ctx.font = '600 32px "Cormorant Garamond", Georgia, serif';
  const orgLines = wrapTextLines(ctx, book.organizer, w - 180);
  ctx.fillText(orgLines[0] || book.organizer, 88, h - 160);
  if (orgLines[1]) {
    ctx.fillText(orgLines[1], 88, h - 124);
  }

  ctx.fillStyle = book.palette.accent;
  ctx.globalAlpha = 0.85;
  ctx.font = '500 19px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(
    `Coord. Geral: ${book.coordinator}  •  ${book.totalPages} págs.`,
    88,
    h - 82
  );
  ctx.globalAlpha = 1;

  return canvas;
}

function createSpineTexture(book: BookItem): THREE.CanvasTexture {
  const w = 256;
  const h = 1152;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, w, 0);
  grad.addColorStop(0, book.palette.secondary);
  grad.addColorStop(0.5, book.palette.primary);
  grad.addColorStop(1, book.palette.secondary);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  drawPaperGrain(ctx, w, h, 0.035);

  // Faixas decorativas no topo e base da lombada
  ctx.fillStyle = book.palette.accent;
  ctx.fillRect(22, 68, w - 44, 10);
  ctx.fillRect(22, h - 118, w - 44, 10);

  // Número do volume no topo
  ctx.fillStyle = book.palette.accent;
  ctx.textAlign = 'center';
  ctx.font = '700 24px "JetBrains Mono", monospace';
  ctx.fillText(book.volumeNumber.replace('Vol. ', 'V.'), w / 2, 124);

  // Título vertical na lombada
  ctx.save();
  ctx.translate(w / 2, h / 2 + 12);
  ctx.rotate(-Math.PI / 2);
  ctx.fillStyle = book.palette.spineText;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const label = `${book.shortAuthor}  —  ${book.discipline.toUpperCase()}`;
  ctx.font = label.length > 26
    ? '700 42px "Cormorant Garamond", Georgia, serif'
    : '700 48px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(label, 0, 0);
  ctx.restore();

  // Selo na base
  ctx.fillStyle = book.palette.accent;
  ctx.textAlign = 'center';
  ctx.font = '600 18px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('ÁTICΛ • GCS', w / 2, h - 64);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function createBackCoverTexture(book: BookItem): THREE.CanvasTexture {
  const w = 768;
  const h = 1152;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, book.palette.secondary);
  grad.addColorStop(1, book.palette.primary);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  drawPaperGrain(ctx, w, h, 0.04);

  ctx.strokeStyle = book.palette.accent;
  ctx.globalAlpha = 0.4;
  ctx.lineWidth = 2.5;
  ctx.strokeRect(52, 52, w - 104, h - 104);
  ctx.globalAlpha = 1;

  // Cabeçalho
  ctx.fillStyle = book.palette.accent;
  ctx.font = '700 24px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(book.title.toUpperCase(), 88, 128);

  ctx.fillStyle = book.palette.accent;
  ctx.fillRect(88, 148, 120, 4);

  // Sinopse
  ctx.fillStyle = book.palette.spineText;
  ctx.font = '400 28px "Plus Jakarta Sans", system-ui, sans-serif';
  const synLines = wrapTextLines(ctx, book.synopsis, w - 176);
  let y = 225;
  for (const line of synLines) {
    ctx.fillText(line, 88, y);
    y += 42;
  }

  // Citação em destaque
  const quoteTop = Math.max(y + 44, 620);
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.fillRect(88, quoteTop, w - 176, 220);
  ctx.fillStyle = book.palette.accent;
  ctx.fillRect(88, quoteTop, 8, 220);

  ctx.fillStyle = book.palette.spineText;
  ctx.font = 'italic 600 30px "Cormorant Garamond", Georgia, serif';
  const qLines = wrapTextLines(ctx, book.openingQuote, w - 230);
  let qy = quoteTop + 56;
  for (const line of qLines.slice(0, 4)) {
    ctx.fillText(line, 120, qy);
    qy += 40;
  }

  // Ficha técnica no rodapé
  ctx.fillStyle = book.palette.accent;
  ctx.font = '600 20px "JetBrains Mono", monospace';
  ctx.fillText(
    `${book.discipline.toUpperCase()}  |  ${book.totalPages} PÁGINAS  |  ${book.year.toUpperCase()}`,
    88,
    h - 110
  );
  ctx.fillStyle = book.palette.spineText;
  ctx.globalAlpha = 0.78;
  ctx.font = '500 20px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(`Org.: ${book.organizer}  •  Coord.: ${book.coordinator}`, 88, h - 76);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

export function createPageEdgesTexture(): THREE.CanvasTexture {
  if (sharedEdgesTexture) return sharedEdgesTexture;

  const w = 256;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#EAE0CE';
  ctx.fillRect(0, 0, w, h);

  // Linhas finas simulando centenas de páginas empilhadas
  for (let x = 0; x < w; x += 3) {
    const shade = 210 + Math.floor((Math.sin(x * 1.7) + 1) * 14);
    ctx.fillStyle = `rgb(${shade}, ${shade - 10}, ${shade - 28})`;
    ctx.fillRect(x, 0, 1.5, h);
  }

  const edgeShadow = ctx.createLinearGradient(0, 0, 0, h);
  edgeShadow.addColorStop(0, 'rgba(60, 40, 20, 0.22)');
  edgeShadow.addColorStop(0.08, 'rgba(60, 40, 20, 0)');
  edgeShadow.addColorStop(0.92, 'rgba(60, 40, 20, 0)');
  edgeShadow.addColorStop(1, 'rgba(60, 40, 20, 0.22)');
  ctx.fillStyle = edgeShadow;
  ctx.fillRect(0, 0, w, h);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  sharedEdgesTexture = tex;
  return tex;
}

export function getBookTextures(book: BookItem): BookTextureSet {
  const cached = bookTextureCache.get(book.id);
  if (cached) return cached;

  const frontCanvas = createFrontCoverCanvas(book);
  const front = new THREE.CanvasTexture(frontCanvas);
  front.colorSpace = THREE.SRGBColorSpace;
  front.anisotropy = 8;

  const previewUrl = frontCanvas.toDataURL('image/jpeg', 0.88);
  previewUrlCache.set(book.id, previewUrl);

  const set: BookTextureSet = {
    front,
    spine: createSpineTexture(book),
    back: createBackCoverTexture(book),
    edges: createPageEdgesTexture(),
    previewUrl,
  };
  bookTextureCache.set(book.id, set);
  return set;
}

export function getBookCoverPreviewUrl(book: BookItem): string {
  const cachedUrl = previewUrlCache.get(book.id);
  if (cachedUrl) return cachedUrl;
  const frontCanvas = createFrontCoverCanvas(book);
  const url = frontCanvas.toDataURL('image/jpeg', 0.88);
  previewUrlCache.set(book.id, url);
  return url;
}
