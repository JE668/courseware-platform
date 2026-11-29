import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import crypto from 'crypto';
import { SimUnit, SimKernel, OfflineBundle, OfflineBundleManifest } from '@courseware/core';
import { listAllKernels } from '@courseware/sim-kernels';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const PACKAGES = path.join(ROOT, 'packages');
const CONTENT_DIR = path.join(PACKAGES, 'teaching-content', 'knowledge-points');
const KERNELS_DIR = path.join(PACKAGES, 'sim-kernels', 'src');
const OUTPUT_DIR = path.join(ROOT, 'offline-bundles');

function readJson<T>(p: string): T {
  return JSON.parse(fs.readFileSync(p, 'utf-8'));
}

function readDirs(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true })
    .filter(d => d.isDirectory())
    .map(d => d.name);
}

function sha256(content: string): string {
  return crypto.createHash('sha256').update(content).digest('hex');
}

async function main() {
  const bundleId = `bundle-${Date.now()}`;
  const version = '1.0.0';
  const exportedAt = new Date().toISOString();

  console.log('Building offline bundle...');

  // 1. Collect all SimUnits from teaching-content
  const simUnits: SimUnit[] = [];
  const teachingScripts: Record<string, any> = {};
  const questions: Record<string, any[]> = {};
  const textbookRefs: any[] = [];

  const contentIds = readDirs(CONTENT_DIR);
  console.log(`Found ${contentIds.length} knowledge points`);

  for (const id of contentIds) {
    const dir = path.join(CONTENT_DIR, id);
    try {
      const paramsSchema = readJson<any[]>(path.join(dir, 'params.schema.json'));
      const textbookRef = readJson<any>(path.join(dir, 'textbook-ref.json'));
      const teachingScript = readJson<any>(path.join(dir, 'teaching-script.json'));
      const qs = readJson<any[]>(path.join(dir, 'questions.json'));

      const subject = id.includes('chemistry') ? 'chemistry' :
                      id.includes('biology') ? 'biology' :
                      id.includes('geography') ? 'geography' : 'physics';

      const simUnit: SimUnit = {
        id,
        subject: subject as any,
        grade: 10,
        semester: subject === 'chemistry' ? 2 : 1,
        chapter: '',
        section: '',
        title: id.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase()),
        description: `Auto-generated from ${id}`,
        params: paramsSchema,
        observables: [{ key: 'main', label: '主观测量', unit: '', description: '主要观测输出' }],
        textbookRefs: [textbookRef],
        kernelId: id,
        threeSceneId: id,
        difficulty: 2,
        estimatedMinutes: 45,
        tags: [subject, id],
        learningObjectives: ['理解核心概念', '掌握参数影响', '能解释现象'],
        teachingScript,
        questions: qs,
        createdAt: exportedAt,
        updatedAt: exportedAt,
        version: 1,
      };

      simUnits.push(simUnit);
      teachingScripts[id] = teachingScript;
      questions[id] = qs;
      textbookRefs.push(textbookRef);
    } catch (e) {
      console.warn(`Skipping ${id}:`, e);
    }
  }

  // 2. Collect kernels
  const kernels: Record<string, string> = {};
  const allKernels = listAllKernels();
  console.log(`Found ${allKernels.length} kernels`);

  for (const kernel of allKernels) {
    const kernelPath = path.join(KERNELS_DIR, kernel.subject, kernel.id, `${kernel.id}.ts`);
    if (fs.existsSync(kernelPath)) {
      kernels[kernel.id] = fs.readFileSync(kernelPath, 'utf-8');
    }
  }

  // 3. Collect Three.js scenes (placeholder)
  const scenes: Record<string, string> = {};
  for (const id of contentIds) {
    scenes[id] = `// Three.js scene for ${id}\nexport function createScene() { /* TODO */ }`;
  }

  // 4. Assets (placeholder)
  const assets: Record<string, string> = {};

  // 5. Build bundle
  const bundle: OfflineBundle = {
    version,
    exportedAt,
    simUnits,
    kernels,
    scenes,
    teachingContent: {
      scripts: teachingScripts,
      questions,
      textbookRefs,
    },
    assets,
    metadata: {
      platformVersion: version,
      subjects: ['physics', 'chemistry', 'biology', 'geography'],
      grades: [10, 11, 12],
      totalSimUnits: simUnits.length,
    },
  };

  // 6. Write bundle
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  const bundlePath = path.join(OUTPUT_DIR, `${bundleId}.json`);
  const bundleJson = JSON.stringify(bundle, null, 2);
  fs.writeFileSync(bundlePath, bundleJson);

  // 7. Manifest
  const size = Buffer.byteLength(bundleJson, 'utf-8');
  const manifest: OfflineBundleManifest = {
    bundleId,
    name: `Courseware Offline Bundle ${version}`,
    description: `包含 ${simUnits.length} 个知识点的离线教学包`,
    version,
    size,
    checksum: sha256(bundleJson),
    subjects: ['physics', 'chemistry', 'biology', 'geography'],
    grades: [10, 11, 12],
    simUnitCount: simUnits.length,
    createdAt: exportedAt,
  };

  const manifestPath = path.join(OUTPUT_DIR, `${bundleId}.manifest.json`);
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));

  console.log(`\n✓ Bundle created: ${bundlePath}`);
  console.log(`  Size: ${(size / 1024 / 1024).toFixed(2)} MB`);
  console.log(`  SimUnits: ${simUnits.length}`);
  console.log(`  Kernels: ${Object.keys(kernels).length}`);
  console.log(`  Manifest: ${manifestPath}`);
}

main().catch(console.error);
