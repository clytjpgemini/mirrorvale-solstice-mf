// MIRRORVALE: THE SOLSTICE ENGINE — make.fun entry hand-in program.
// Runs offline on Node 22+ (stdlib only): copies static game/ and screenshots/
// into $MAKEFUN_OUTPUT_DIR (or /output) and emits deterministic dossier.json
// via the unmodified kit helper vendor/makefun-game.ts.

import {
  closeSync,
  cpSync,
  existsSync,
  lstatSync,
  mkdirSync,
  openSync,
  readdirSync,
  readSync,
  writeFileSync,
} from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildDossier,
  DOSSIER_MAX_BYTES,
  DOSSIER_MAX_IMAGES,
  DossierError,
  GAME_PATH_MAX_BYTES,
  INDEX_HTML_MAX_BYTES,
  type DossierCaps,
} from './vendor/makefun-game.ts';

const projectRoot = fileURLToPath(new URL('.', import.meta.url));
const targetDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(targetDir, { recursive: true });
cpSync(join(projectRoot, 'game'), join(targetDir, 'game'), { recursive: true });
mkdirSync(join(targetDir, 'screenshots'), { recursive: true });
const shotsSource = join(projectRoot, 'screenshots');
if (existsSync(shotsSource)) {
  cpSync(shotsSource, join(targetDir, 'screenshots'), { recursive: true });
}

const DOSSIER_CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  const dossierJson = buildDossier(targetDir, DOSSIER_CAPS);
  writeFileSync(join(targetDir, 'dossier.json'), dossierJson);
} catch (error) {
  if (!(error instanceof DossierError)) throw error;
  console.error(formatRefusalReport(targetDir, DOSSIER_CAPS, error));
  process.exitCode = 1;
}

function collectRefusals(outDir: string, caps: DossierCaps): string[] {
  const issues: string[] = [];
  const fmt = (n: number): string => n.toLocaleString('en-US');
  const readDir = (dir: string, label: string) => {
    try {
      return readdirSync(dir, { withFileTypes: true });
    } catch {
      issues.push(`dossier: ${label} cannot be read`);
      return [];
    }
  };

  const gameDir = join(outDir, 'game');
  let isGameDir = false;
  try {
    isGameDir = lstatSync(gameDir).isDirectory();
  } catch {
    isGameDir = false;
  }

  if (!isGameDir) {
    issues.push('dossier: game/ is missing or not a directory');
  } else {
    const files: { path: string; bytes: number }[] = [];
    const dirs: string[] = [];
    const maxPath = caps.game_path_max_bytes ?? GAME_PATH_MAX_BYTES;
    let totalEntries = 0;
    const queue = [''];
    while (queue.length > 0) {
      const rel = queue.pop()!;
      const abs = rel === '' ? gameDir : join(gameDir, rel);
      for (const entry of readDir(abs, rel === '' ? 'game/' : `game/${rel}/`)) {
        const relPath = rel === '' ? entry.name : `${rel}/${entry.name}`;
        if (Buffer.byteLength(relPath) > maxPath) {
          issues.push(`dossier cap: game/${relPath} exceeds ${fmt(maxPath)} path bytes`);
        }
        totalEntries += 1;
        const st = lstatSync(join(gameDir, relPath));
        if (st.isDirectory()) {
          dirs.push(relPath);
          queue.push(relPath);
        } else if (st.isFile()) {
          files.push({ path: relPath, bytes: st.size });
        } else {
          issues.push(`dossier: game/${relPath} is not a regular file or directory`);
        }
      }
    }
    if (caps.game_max_files !== undefined && totalEntries > caps.game_max_files) {
      issues.push(`dossier cap: game/ has ${fmt(totalEntries)} entries (max ${fmt(caps.game_max_files)})`);
    }
    const sumBytes = files.reduce((acc, f) => acc + f.bytes, 0);
    if (caps.game_max_bytes !== undefined && sumBytes > caps.game_max_bytes) {
      issues.push(`dossier cap: game/ totals ${fmt(sumBytes)} bytes (max ${fmt(caps.game_max_bytes)})`);
    }
    const indexEntry = files.find((f) => f.path === 'index.html');
    if (dirs.includes('index.html') || !indexEntry) {
      issues.push('dossier: game/index.html is missing or a directory');
    } else if (indexEntry.bytes > INDEX_HTML_MAX_BYTES) {
      issues.push(`dossier cap: game/index.html is ${fmt(indexEntry.bytes)} bytes (max ${fmt(INDEX_HTML_MAX_BYTES)})`);
    }
  }

  const shotsDir = join(outDir, 'screenshots');
  const maxShots = Math.min(caps.screenshots?.max ?? DOSSIER_MAX_IMAGES, DOSSIER_MAX_IMAGES);
  const maxShotBytes = Math.min(caps.screenshots?.max_bytes ?? DOSSIER_MAX_BYTES, DOSSIER_MAX_BYTES);
  const pngMagic = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const shotNames = readDir(shotsDir, 'screenshots/')
    .filter((e) => e.isFile() && !e.name.startsWith('.'))
    .map((e) => e.name)
    .sort();
  if (shotNames.length === 0) issues.push('dossier: screenshots/ contains no images');
  if (shotNames.length > maxShots) issues.push(`dossier cap: screenshots/ has ${fmt(shotNames.length)} files (max ${fmt(maxShots)})`);
  for (const name of shotNames) {
    const full = join(shotsDir, name);
    const bytes = lstatSync(full).size;
    if (bytes > maxShotBytes) {
      issues.push(`dossier cap: screenshots/${name} is ${fmt(bytes)} bytes (max ${fmt(maxShotBytes)})`);
    }
    const magic = Buffer.alloc(8);
    const fd = openSync(full, 'r');
    try {
      readSync(fd, magic, 0, 8, 0);
    } finally {
      closeSync(fd);
    }
    const isJpeg = magic[0] === 0xff && magic[1] === 0xd8 && magic[2] === 0xff;
    if (!magic.equals(pngMagic) && !isJpeg) {
      issues.push(`dossier: screenshots/${name} is not a PNG or JPEG image`);
    }
  }
  return issues;
}

function formatRefusalReport(outDir: string, caps: DossierCaps, err: Error): string {
  const issues = collectRefusals(outDir, caps);
  if (issues.length === 0) return `main.ts: dossier refused: ${err.message}`;
  return [
    `main.ts: dossier refused (${issues.length}):`,
    ...issues.map((line) => `  - ${line}`),
    `(first error: ${err.message})`,
  ].join('\n');
}
