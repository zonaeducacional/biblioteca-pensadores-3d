import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';

const execFileAsync = promisify(execFile);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.resolve(__dirname, '..');
const SOURCE_DIR = path.resolve(PROJECT_ROOT, '..');
const BOOKS_OUT_DIR = path.join(PROJECT_ROOT, 'public', 'books');
const COVERS_OUT_DIR = path.join(PROJECT_ROOT, 'public', 'covers-original');
const MANIFEST_PATH = path.join(PROJECT_ROOT, 'src', 'data', 'assetsManifest.json');

const BOOKS_MAP = [
  { slug: 'marx-sociologia', sourceFile: 'MARX.pdf' },
  {
    slug: 'marx-engels-historia',
    sourceFile:
      'Marx Engels_História - Coleção Grandes Cientistas Sociais . Coleção Grandes Cientistas Sociais_',
  },
  { slug: 'engels-politica', sourceFile: 'Friedrich Engels .pdf' },
  { slug: 'lenin-politica', sourceFile: 'LENIM.pdf' },
  { slug: 'trotski-politica', sourceFile: 'Trotisk_Politica_organized_OCR.pdf' },
  { slug: 'lukacs-sociologia', sourceFile: 'György Lukács.pdf' },
  { slug: 'habermas-sociologia', sourceFile: '1- HABERMAS.pdf' },
  {
    slug: 'bourdieu-sociologia',
    sourceFile: 'ORTIZ, R. Bourdieu. Coleção Grandes Cientistas Sociais.pdf',
  },
  {
    slug: 'poulantzas-sociologia',
    sourceFile: '1 Nicos Poulantzas - Coleção grandes cientistas sociais.pdf',
  },
  {
    slug: 'che-guevara-politica',
    sourceFile: 'CHE-GUEVARA-Colecao-Grandes-Cientistas-Sociais.pdf',
  },
  { slug: 'ho-chi-minh-politica', sourceFile: 'HOCHI MINH.pdf' },
];

async function getPdfPageCount(filePath) {
  const { stdout } = await execFileAsync('pdfinfo', [filePath], { maxBuffer: 2 * 1024 * 1024 });
  for (const line of stdout.split('\n')) {
    if (line.startsWith('Pages:')) {
      return Number.parseInt(line.split(':')[1].trim(), 10);
    }
  }
  throw new Error(`Não foi possível ler o número de páginas de ${filePath}`);
}

async function getSampleOcrLength(filePath) {
  const { stdout } = await execFileAsync(
    'pdftotext',
    ['-f', '1', '-l', '15', filePath, '-'],
    { maxBuffer: 8 * 1024 * 1024 }
  );
  return stdout.replace(/\s+/g, ' ').trim().length;
}

async function generateCoverPreview(sourcePath, slug) {
  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), `cover-${slug}-`));
  try {
    const tmpPrefix = path.join(tmpDir, 'page');
    await execFileAsync('pdftoppm', [
      '-jpeg',
      '-jpegopt',
      'quality=82',
      '-f',
      '1',
      '-l',
      '1',
      '-r',
      '110',
      sourcePath,
      tmpPrefix,
    ]);
    const files = await fs.readdir(tmpDir);
    const jpgFile = files.find((f) => f.endsWith('.jpg'));
    if (!jpgFile) {
      throw new Error(`Nenhuma imagem JPG gerada para capa de ${slug}`);
    }
    const destCover = path.join(COVERS_OUT_DIR, `${slug}.jpg`);
    await fs.copyFile(path.join(tmpDir, jpgFile), destCover);
    return destCover;
  } finally {
    await fs.rm(tmpDir, { recursive: true, force: true });
  }
}

async function optimizePdf(sourcePath, slug) {
  const destPdf = path.join(BOOKS_OUT_DIR, `${slug}.pdf`);
  const tmpPdf = path.join(os.tmpdir(), `opt-${slug}-${Date.now()}.pdf`);

  try {
    await execFileAsync(
      'gs',
      [
        '-sDEVICE=pdfwrite',
        '-dCompatibilityLevel=1.5',
        '-dNOPAUSE',
        '-dQUIET',
        '-dBATCH',
        '-dDownsampleColorImages=true',
        '-dColorImageDownsampleThreshold=1.0',
        '-dColorImageResolution=110',
        '-dColorImageDownsampleType=/Bicubic',
        '-dDownsampleGrayImages=true',
        '-dGrayImageDownsampleThreshold=1.0',
        '-dGrayImageResolution=110',
        '-dGrayImageDownsampleType=/Bicubic',
        '-dDownsampleMonoImages=true',
        '-dMonoImageDownsampleThreshold=1.0',
        '-dMonoImageResolution=200',
        '-dAutoFilterColorImages=false',
        '-dColorImageFilter=/DCTEncode',
        '-dAutoFilterGrayImages=false',
        '-dGrayImageFilter=/DCTEncode',
        '-dJPEGQ=58',
        '-dDetectDuplicateImages=true',
        `-sOutputFile=${tmpPdf}`,
        sourcePath,
      ],
      { maxBuffer: 8 * 1024 * 1024 }
    );

    const origStat = await fs.stat(sourcePath);
    const optStat = await fs.stat(tmpPdf);

    if (optStat.size < origStat.size && optStat.size > 100_000) {
      await fs.copyFile(tmpPdf, destPdf);
    } else {
      await fs.copyFile(sourcePath, destPdf);
    }

    const finalStat = await fs.stat(destPdf);
    const origPages = await getPdfPageCount(sourcePath);
    const finalPages = await getPdfPageCount(destPdf);
    if (origPages !== finalPages) {
      throw new Error(
        `Divergência de páginas em ${slug}: original=${origPages}, otimizado=${finalPages}`
      );
    }

    const ocrChars = await getSampleOcrLength(destPdf);
    if (ocrChars <= 300) {
      throw new Error(`Texto OCR insuficiente após otimização em ${slug}: ${ocrChars} chars`);
    }

    return {
      slug,
      pages: finalPages,
      originalBytes: origStat.size,
      optimizedBytes: finalStat.size,
      ocrSampleChars: ocrChars,
    };
  } finally {
    await fs.rm(tmpPdf, { force: true });
  }
}

async function processInPool(items, concurrency, worker) {
  const results = [];
  let cursor = 0;

  async function runNext() {
    while (cursor < items.length) {
      const idx = cursor++;
      results[idx] = await worker(items[idx], idx);
    }
  }

  const runners = Array.from({ length: Math.min(concurrency, items.length) }, () => runNext());
  await Promise.all(runners);
  return results;
}

async function main() {
  await fs.mkdir(BOOKS_OUT_DIR, { recursive: true });
  await fs.mkdir(COVERS_OUT_DIR, { recursive: true });
  await fs.mkdir(path.dirname(MANIFEST_PATH), { recursive: true });

  console.log('Preparando cópias web otimizadas e capas originais dos 11 volumes...\n');

  const results = await processInPool(BOOKS_MAP, 4, async (entry) => {
    const sourcePath = path.join(SOURCE_DIR, entry.sourceFile);
    await fs.access(sourcePath);
    await generateCoverPreview(sourcePath, entry.slug);
    const stats = await optimizePdf(sourcePath, entry.slug);
    const origMb = (stats.originalBytes / (1024 * 1024)).toFixed(2);
    const optMb = (stats.optimizedBytes / (1024 * 1024)).toFixed(2);
    const pct = (((stats.originalBytes - stats.optimizedBytes) / stats.originalBytes) * 100).toFixed(1);
    console.log(
      `[OK] ${stats.slug.padEnd(22)} | ${String(stats.pages).padStart(3)} pgs | ${origMb.padStart(6)} MB -> ${optMb.padStart(6)} MB (-${pct}%) | OCR ${stats.ocrSampleChars} chars`
    );
    return stats;
  });

  const totalOrig = results.reduce((acc, r) => acc + r.originalBytes, 0);
  const totalOpt = results.reduce((acc, r) => acc + r.optimizedBytes, 0);
  const totalPages = results.reduce((acc, r) => acc + r.pages, 0);

  const manifest = {
    generatedAt: new Date().toISOString(),
    totalBooks: results.length,
    totalPages,
    totalOriginalBytes: totalOrig,
    totalOptimizedBytes: totalOpt,
    books: results,
  };

  await fs.writeFile(MANIFEST_PATH, JSON.stringify(manifest, null, 2) + '\n', 'utf8');

  console.log('\nResumo:');
  console.log(
    `Total: ${results.length} volumes | ${totalPages} páginas | ${(totalOrig / (1024 * 1024)).toFixed(1)} MB -> ${(totalOpt / (1024 * 1024)).toFixed(1)} MB`
  );
  console.log(`Manifesto gravado em: ${MANIFEST_PATH}`);
}

main().catch((err) => {
  console.error('Erro no pipeline de preparação:', err);
  process.exit(1);
});
