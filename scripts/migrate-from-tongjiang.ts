
#!/usr/bin/env ts-node
/**
 * 从铜匠实验室 (3d-courseware) 迁移 54 个单 HTML 课件到模块化结构
 * 
 * 用法: npx ts-node scripts/migrate-from-tongjiang.ts <源目录> <目标目录>
 * 例: npx ts-node scripts/migrate-from-tongjiang.ts ../3d-courseware/packages ./packages
 */

import fs from 'fs';
import path from 'path';
import { JSDOM } from 'jsdom';

interface TongjiangCourseware {
  id: string;
  subject: string;
  grade: number;
  semester: number;
  title: string;
  html: string;
  scripts: string[];
  styles: string[];
  threeCode: string;
  params: any[];
}

const SUBJECT_MAP: Record<string, string> = {
  'haber-step': 'chemistry',
  'river-step': 'geography',
  'rate-step': 'chemistry',
  'insolation-step': 'geography',
  'ball-stick-step': 'chemistry',
  'titration-step': 'chemistry',
  'chlorine-step': 'chemistry',
  'blast-furnace-step': 'chemistry',
  'smelting-step': 'chemistry',
  'currents-step': 'geography',
  'enso-step': 'geography',
  'coal-gas-step': 'chemistry',
  'sulfuric-step': 'chemistry',
  'hydrolysis-step': 'chemistry',
  'heating-step': 'geography',
  'karst-step': 'geography',
  'cement-step': 'chemistry',
  'carbon-step': 'geography',
  'tectonic-step': 'geography',
  'photoelectric-step': 'physics',
  'capacitor-step': 'physics',
  'earth-motion-step': 'geography',
  'accel-force-step': 'physics',
  'iron-step': 'chemistry',
  'plasmolysis-step': 'biology',
  'electrolysis-step': 'chemistry',
  'ammonia-step': 'chemistry',
  'equilibrium-step': 'chemistry',
  'flame-step': 'chemistry',
  'galvanic-step': 'chemistry',
  'conductivity-step': 'chemistry',
  'energy-step': 'physics',
  'soil-step': 'geography',
  'projectile-step': 'physics',
  'transport-step': 'biology',
  'nitric-lab-step': 'chemistry',
  'centripetal-step': 'physics',
  'self-induction-step': 'physics',
  'emf-step': 'physics',
  'impulse-step': 'biology',
  'bromine-step': 'chemistry',
  'thermal-step': 'geography',
  'mitosis-step': 'biology',
  'sodium-step': 'chemistry',
  'sulfur-step': 'chemistry',
  'wind-step': 'geography',
  'corrosion-step': 'chemistry',
  'enzyme-step': 'biology',
  'chlor-alkali-step': 'chemistry',
  'hou-soda-step': 'chemistry',
  'current-field-step': 'physics',
  'brownian-step': 'physics',
  'water-cycle-step': 'geography',
  'circulation-step': 'geography',
};

const GRADE_MAP: Record<string, number> = {
  'accel-force-step': 10, 'capacitor-step': 11, 'centripetal-step': 10,
  'current-field-step': 11, 'emf-step': 11, 'energy-step': 10,
  'photoelectric-step': 11, 'projectile-step': 10, 'self-induction-step': 11,
  'brownian-step': 11, 'convex-lens': 10, 'circuit': 10,
  'ammonia-step': 11, 'ball-stick-step': 10, 'blast-furnace-step': 11,
  'bromine-step': 10, 'cement-step': 11, 'chlor-alkali-step': 11,
  'chlorine-step': 10, 'coal-gas-step': 11, 'conductivity-step': 10,
  'corrosion-step': 10, 'electrolysis-step': 11, 'equilibrium-step': 11,
  'flame-step': 10, 'galvanic-step': 11, 'haber-step': 11,
  'hou-soda-step': 11, 'hydrolysis-step': 11, 'iron-step': 10,
  'nitric-lab-step': 11, 'sodium-step': 10, 'sulfur-step': 10,
  'sulfuric-step': 11, 'enzyme-step': 10, 'impulse-step': 10,
  'mitosis-step': 10, 'plasmolysis-step': 10, 'transport-step': 10,
  'dna-replication': 10, 'carbon-step': 10, 'circulation-step': 10,
  'currents-step': 10, 'earth-motion-step': 10, 'enso-step': 10,
  'heating-step': 10, 'insolation-step': 10, 'karst-step': 10,
  'river-step': 10, 'soil-step': 10, 'tectonic-step': 10,
  'thermal-step': 10, 'water-cycle-step': 10, 'wind-step': 10,
  'rate-step': 10, 'titration-step': 11,
};

const SEMESTER_MAP: Record<string, number> = {
  'accel-force-step': 1, 'capacitor-step': 1, 'centripetal-step': 1,
  'current-field-step': 1, 'emf-step': 1, 'energy-step': 1,
  'photoelectric-step': 2, 'projectile-step': 1, 'self-induction-step': 1,
  'brownian-step': 1, 'convex-lens': 2, 'circuit': 2,
  'ammonia-step': 2, 'ball-stick-step': 1, 'blast-furnace-step': 2,
  'bromine-step': 2, 'cement-step': 2, 'chlor-alkali-step': 2,
  'chlorine-step': 2, 'coal-gas-step': 2, 'conductivity-step': 2,
  'corrosion-step': 1, 'electrolysis-step': 2, 'equilibrium-step': 2,
  'flame-step': 1, 'galvanic-step': 2, 'haber-step': 2,
  'hou-soda-step': 2, 'hydrolysis-step': 2, 'iron-step': 2,
  'nitric-lab-step': 2, 'sodium-step': 2, 'sulfur-step': 2,
  'sulfuric-step': 2, 'enzyme-step': 1, 'impulse-step': 1,
  'mitosis-step': 2, 'plasmolysis-step': 2, 'transport-step': 1,
  'dna-replication': 1, 'carbon-step': 1, 'circulation-step': 1,
  'currents-step': 2, 'earth-motion-step': 1, 'enso-step': 2,
  'heating-step': 1, 'insolation-step': 1, 'karst-step': 2,
  'river-step': 2, 'soil-step': 1, 'tectonic-step': 1,
  'thermal-step': 1, 'water-cycle-step': 1, 'wind-step': 2,
  'rate-step': 2, 'titration-step': 2,
};

const CHAPTER_MAP: Record<string, string> = {
  'accel-force-step': '第二章', 'capacitor-step': '第三章', 'centripetal-step': '第二章',
  'current-field-step': '第三章', 'emf-step': '第三章', 'energy-step': '第三章',
  'photoelectric-step': '第四章', 'projectile-step': '第一章', 'self-induction-step': '第三章',
  'brownian-step': '第一章', 'convex-lens': '第四章', 'circuit': '第三章',
  'ammonia-step': '第二章', 'ball-stick-step': '第七章', 'blast-furnace-step': '第八章',
  'bromine-step': '第二章', 'cement-step': '第八章', 'chlor-alkali-step': '第八章',
  'chlorine-step': '第二章', 'coal-gas-step': '第八章', 'conductivity-step': '第七章',
  'corrosion-step': '第八章', 'electrolysis-step': '第八章', 'equilibrium-step': '第二章',
  'flame-step': '第七章', 'galvanic-step': '第八章', 'haber-step': '第二章',
  'hou-soda-step': '第八章', 'hydrolysis-step': '第三章', 'iron-step': '第八章',
  'nitric-lab-step': '第五章', 'sodium-step': '第二章', 'sulfur-step': '第五章',
  'sulfuric-step': '第五章', 'enzyme-step': '第七章', 'impulse-step': '第七章',
  'mitosis-step': '第二章', 'plasmolysis-step': '第二章', 'transport-step': '第二章',
  'dna-replication': '第二章', 'carbon-step': '第一章', 'circulation-step': '第四章',
  'currents-step': '第四章', 'earth-motion-step': '第一章', 'enso-step': '第四章',
  'heating-step': '第二章', 'insolation-step': '第一章', 'karst-step': '第二章',
  'river-step': '第二章', 'soil-step': '第三章', 'tectonic-step': '第一章',
  'thermal-step': '第二章', 'water-cycle-step': '第三章', 'wind-step': '第四章',
  'rate-step': '第六章', 'titration-step': '第三章',
};

const SECTION_MAP: Record<string, string> = {
  'accel-force-step': '第二节', 'capacitor-step': '第一节', 'centripetal-step': '第三节',
  'current-field-step': '第二节', 'emf-step': '第三节', 'energy-step': '第三节',
  'photoelectric-step': '第一节', 'projectile-step': '第三节', 'self-induction-step': '第四节',
  'brownian-step': '第一节', 'convex-lens': '第三节', 'circuit': '第一节',
  'ammonia-step': '第四节', 'ball-stick-step': '实验活动8', 'blast-furnace-step': '第一节',
  'bromine-step': '第二节', 'cement-step': '第一节', 'chlor-alkali-step': '第一节',
  'chlorine-step': '第二节', 'coal-gas-step': '第一节', 'conductivity-step': '实验活动',
  'corrosion-step': '第一节', 'electrolysis-step': '第一节', 'equilibrium-step': '第二节',
  'flame-step': '实验活动', 'galvanic-step': '第一节', 'haber-step': '第四节',
  'hou-soda-step': '第一节', 'hydrolysis-step': '第三节', 'iron-step': '第一节',
  'nitric-lab-step': '实验活动', 'sodium-step': '第一节', 'sulfur-step': '第一节',
  'sulfuric-step': '工业制硫酸', 'enzyme-step': '实验活动', 'impulse-step': '实验活动',
  'mitosis-step': '第三节', 'plasmolysis-step': '第三节', 'transport-step': '第三节',
  'dna-replication': '第三节', 'carbon-step': '第一节', 'circulation-step': '第三节',
  'currents-step': '第二节', 'earth-motion-step': '第二节', 'enso-step': '第三节',
  'heating-step': '第二节', 'insolation-step': '第二节', 'karst-step': '第三节',
  'river-step': '第三节', 'soil-step': '第一节', 'tectonic-step': '第一节',
  'thermal-step': '第一节', 'water-cycle-step': '第三节', 'wind-step': '第二节',
  'rate-step': '实验活动7', 'titration-step': '实验活动2',
};

function parseHtmlFile(filepath: string): TongjiangCourseware | null {
  const html = fs.readFileSync(filepath, 'utf-8');
  const dom = new JSDOM(html);
  const document = dom.window.document;
  
  const id = path.basename(filepath, '.html');
  const subject = SUBJECT_MAP[id] || 'physics';
  
  const title = document.querySelector('title')?.textContent || id;
  const gradeMeta = parseInt(document.querySelector('meta[name="grade"]')?.getAttribute('content') || String(GRADE_MAP[id] || 10), 10);
  const semesterMeta = parseInt(document.querySelector('meta[name="semester"]')?.getAttribute('content') || String(SEMESTER_MAP[id] || 1), 10);
  
  const scripts = Array.from(document.querySelectorAll('script'))
    .filter((s): s is HTMLScriptElement => !s.src && (s.textContent?.includes('THREE') || s.textContent?.includes('three')))
    .map(s => s.textContent || '');
    
  const threeCode = scripts.join('\n');
  
  const params = extractParams(threeCode);
  
  return {
    id,
    subject,
    grade: gradeMeta,
    semester: semesterMeta,
    title,
    html,
    scripts,
    styles: Array.from(document.querySelectorAll('style')).map(s => s.textContent || ''),
    threeCode,
    params,
  };
}

function extractParams(threeCode: string): any[] {
  const params: any[] = [];
  const paramMatches = threeCode.match(/params?\s*[=:][\s\S]*?\[[\s\S]*?\]/g);
  if (paramMatches) {
    try {
      const matchStr = paramMatches[0];
      const jsonPart = matchStr.substring(matchStr.indexOf('['));
      const parsed = JSON.parse(jsonPart);
      if (Array.isArray(parsed)) {
        return parsed.map((p: any, i: number) => ({
          key: p.key || 'param_' + i,
          label: p.label || '参数 ' + (i + 1),
          unit: p.unit || '',
          min: p.min ?? 0,
          max: p.max ?? 100,
          step: p.step ?? 1,
          default: p.default ?? 0,
          affects: p.affects || [],
        }));
      }
    } catch {}
  }
  return params;
}

function generateSimKernel(cw: TongjiangCourseware): string {
  const grade = cw.grade as 10 | 11 | 12;
  const semester = cw.semester as 1 | 2;
  const chapter = CHAPTER_MAP[cw.id] || '第一章';
  const section = SECTION_MAP[cw.id] || '第一节';
  const subject = cw.subject as 'physics' | 'chemistry' | 'biology' | 'geography';
  
  const paramSchema = cw.params.length > 0 ? cw.params : [
    { key: 'param1', label: '参数 1', unit: '', min: 0, max: 100, step: 1, default: 50, affects: [] }
  ];
  
  const observableSchema: any[] = [];
  
  const textbookRef = {
    publisher: '人教版' as const,
    grade,
    semester,
    subject,
    chapter,
    chapterTitle: chapter,
    section,
    sectionTitle: section,
    page: 1,
    figure: 'Fig 1',
    quote: '',
  };
  
  const kernelId = cw.id.replace(/-/g, '_') + 'Kernel';
  
  return '// Auto-generated from Tongjiang: ' + cw.id + '\n' +
    'import { SimKernel, SimParam, SimObservable, TextbookRef } from \'@courseware/core\';\n\n' +
    'const paramSchema: SimParam[] = ' + JSON.stringify(paramSchema, null, 2) + ';\n\n' +
    'const observableSchema: SimObservable[] = ' + JSON.stringify(observableSchema, null, 2) + ';\n\n' +
    'const textbookRef: TextbookRef = ' + JSON.stringify(textbookRef, null, 2) + ';\n\n' +
    'export const ' + kernelId + ': SimKernel = {\n' +
    '  id: \'' + cw.id + '\',\n' +
    '  subject: \'' + subject + '\',\n' +
    '  title: \'' + cw.title.replace(/'/g, "\'") + '\',\n' +
    '  description: \'' + subject + ' - ' + cw.title.replace(/'/g, "\'") + '\',\n' +
    '  paramSchema,\n' +
    '  observableSchema,\n' +
    '  textbookRef,\n' +
    '  solve: (input) => ({\n' +
    '    observables: {},
' +
    '    state: {},
' +
    '    events: [],
' +
    '    warnings: [],
' +
    '  }),\n' +
    '  step: (input) => ({\n' +
    '    observables: {},
' +
    '    state: {},
' +
    '    events: [],
' +
    '    warnings: [],
' +
    '  }),\n' +
    '  observables: (input) => ({}),\n' +
    '  validate: (params) => [],\n' +
    '  reset: () => ({}),\n' +
    '};\n';
}

function writePackage(packageDir: string, cw: TongjiangCourseware) {
  const kernelDir = path.join(packageDir, 'sim-kernels', 'src', cw.subject);
  fs.mkdirSync(kernelDir, { recursive: true });
  fs.writeFileSync(
    path.join(kernelDir, cw.id + '.ts'),
    generateSimKernel(cw)
  );
  
  const contentDir = path.join(packageDir, 'teaching-content', 'knowledge-points', cw.id);
  fs.mkdirSync(contentDir, { recursive: true });
  
  const simUnit = {
    id: cw.id,
    title: cw.title,
    description: cw.subject + ' - ' + cw.title,
    subject: cw.subject,
    grade: cw.grade,
    semester: cw.semester,
    version: 1,
    tags: [cw.subject, 'grade' + cw.grade],
    params: cw.params.length > 0 ? cw.params : [
      { key: 'param1', label: '参数 1', unit: '', min: 0, max: 100, step: 1, default: 50, affects: [] }
    ],
    observables: [],
    assets: {
      model: { gltf: '/models/' + cw.id + '.gltf' },
      textures: [],
    },
    teachingScript: [],
    questions: [],
    textbookRef: {
      publisher: '人教版',
      grade: cw.grade,
      subject: cw.subject,
      chapter: 1,
      section: 1,
      page: 1,
      figure: 'Fig 1',
      quote: '',
    },
  };
  
  fs.writeFileSync(path.join(contentDir, 'params.schema.json'), JSON.stringify({ params: simUnit.params }, null, 2));
  fs.writeFileSync(path.join(contentDir, 'teaching-script.json'), JSON.stringify(simUnit.teachingScript, null, 2));
  fs.writeFileSync(path.join(contentDir, 'questions.json'), JSON.stringify(simUnit.questions, null, 2));
  fs.writeFileSync(path.join(contentDir, 'textbook-ref.json'), JSON.stringify(simUnit.textbookRef, null, 2));
  
  console.log('Generated: ' + cw.id + ' (' + cw.subject + ')');
}

async function main() {
  const [, , sourceDir, targetDir] = process.argv;
  if (!sourceDir || !targetDir) {
    console.error('Usage: ts-node migrate-from-tongjiang.ts <sourceDir> <targetDir>');
    process.exit(1);
  }
  
  const absSource = path.resolve(sourceDir);
  const absTarget = path.resolve(targetDir);
  
  if (!fs.existsSync(absSource)) {
    console.error('Source directory not found: ' + absSource);
    process.exit(1);
  }
  
  function findHtmlFiles(dir: string): string[] {
    const files: string[] = [];
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        files.push(...findHtmlFiles(fullPath));
      } else if (entry.name.endsWith('.html')) {
        files.push(fullPath);
      }
    }
    return files;
  }
  
  const htmlFiles = findHtmlFiles(absSource);
  console.log('Found ' + htmlFiles.length + ' HTML files');
  
  for (const file of htmlFiles) {
    try {
      const cw = parseHtmlFile(file);
      if (cw) {
        writePackage(absTarget, cw);
      }
    } catch (err) {
      console.error('Failed to process ' + file + ':', err);
    }
  }
  
  regenerateIndexFiles(absTarget);
  
  console.log('Migration complete!');
}

function regenerateIndexFiles(packageDir: string) {
  const subjects = ['physics', 'chemistry', 'biology', 'geography'];
  const coreKernels: Record<string, string[]> = {
    physics: ['convexLensKernel', 'circuitKernel'],
    chemistry: [],
    biology: [],
    geography: [],
  };
  
  for (const subject of subjects) {
    const kernelDir = path.join(packageDir, 'sim-kernels', 'src', subject);
    if (!fs.existsSync(kernelDir)) continue;
    
    const files = fs.readdirSync(kernelDir).filter(f => f.endsWith('.ts') && f !== 'index.ts');
    const kernels = files.map(f => {
      const name = f.replace('.ts', '');
      const kernelName = name.replace(/-/g, '_') + 'Kernel';
      return { name, kernelName, file: f };
    });
    
    let indexContent = '/**\n' +
      ' * ' + subject.charAt(0).toUpperCase() + subject.slice(1) + '学科仿真内核\n' +
      ' * 来源：铜匠实验室 model/' + subject + '\n' +
      ' */\n\n' +
      'import { SimKernel } from \'@courseware/core\';\n';
    
    if (coreKernels[subject].length > 0) {
      indexContent += 'import { ' + coreKernels[subject].join(', ') + ' } from \'@courseware/core/sim-core\';\n';
    }
    
    for (const k of kernels) {
      indexContent += 'import { ' + k.kernelName + ' } from \'./' + k.name + '\';\n';
    }
    
    indexContent += '\n// ' + subject + '内核注册表\n';
    indexContent += 'export const ' + subject + 'Kernels: SimKernel[] = [\n';
    
    for (const ck of coreKernels[subject]) {
      indexContent += '  ' + ck + ',\n';
    }
    
    for (const k of kernels) {
      indexContent += '  ' + k.kernelName + ',\n';
    }
    
    indexContent += '];\n\n';
    indexContent += 'export const ' + subject + 'KernelsById = new Map(' + subject + 'Kernels.map(k => [k.id, k]));\n\n';
    indexContent += 'export function get' + subject.charAt(0).toUpperCase() + subject.slice(1) + 'Kernel(id: string): SimKernel | undefined {\n';
    indexContent += '  return ' + subject + 'KernelsById.get(id);\n}\n\n';
    indexContent += 'export function list' + subject.charAt(0).toUpperCase() + subject.slice(1) + 'Kernels(): SimKernel[] {\n';
    indexContent += '  return [...' + subject + 'Kernels];\n}\n';
    
    fs.writeFileSync(path.join(kernelDir, 'index.ts'), indexContent);
    console.log('Regenerated index.ts for ' + subject);
  }
}

main().catch(console.error);
