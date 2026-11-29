const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');

const SUBJECT_MAP = {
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
  'brownian-step': 'physics',
  'centripetal-step': 'physics',
  'current-field-step': 'physics',
  'emf-step': 'physics',
  'energy-step': 'physics',
  'projectile-step': 'physics',
  'self-induction-step': 'physics',
  'convex-lens': 'physics',
  'ohm-law': 'physics',
  'enzyme-kinetics': 'biology',
  'dna-replication': 'biology',
  'plate-tectonics': 'geography',
  'ammonia-step': 'chemistry',
  'chlor-alkali-step': 'chemistry',
  'circulation-step': 'geography',
  'coal-gas-step': 'chemistry',
  'conductivity-step': 'chemistry',
  'corrosion-step': 'chemistry',
  'electrolysis-step': 'chemistry',
  'equilibrium-step': 'chemistry',
  'flame-step': 'chemistry',
  'galvanic-step': 'chemistry',
  'hou-soda-step': 'chemistry',
  'iron-step': 'chemistry',
  'mitosis-step': 'biology',
  'nitric-lab-step': 'chemistry',
  'plasmolysis-step': 'biology',
  'sodium-step': 'chemistry',
  'soil-step': 'geography',
  'sulfur-step': 'chemistry',
  'thermal-step': 'geography',
  'transport-step': 'biology',
  'water-cycle-step': 'geography',
  'wind-step': 'geography',
  'enzyme-step': 'biology',
  'impulse-step': 'biology',
  'bromine-step': 'chemistry',
};

const GRADE_MAP = {
  'physics': { grade: 10, semester: 1 },
  'chemistry': { grade: 10, semester: 2 },
  'biology': { grade: 10, semester: 1 },
  'geography': { grade: 10, semester: 1 },
};

function extractCoursewareFromHtml(htmlPath) {
  const html = fs.readFileSync(htmlPath, 'utf-8');
  const dom = new JSDOM(html);
  const document = dom.window.document;

  const titleEl = document.querySelector('title');
  const title = titleEl ? titleEl.textContent?.trim() || 'Unknown' : 'Unknown';

  const scripts = [];
  const scriptElements = document.querySelectorAll('script:not([src])');
  scriptElements.forEach((el) => {
    if (el.textContent?.trim()) scripts.push(el.textContent.trim());
  });

  const styles = [];
  const styleElements = document.querySelectorAll('style');
  styleElements.forEach((el) => {
    if (el.textContent?.trim()) styles.push(el.textContent.trim());
  });

  let threeCode = '';
  const threeScript = document.querySelector('script[data-three]');
  if (threeScript?.textContent) {
    threeCode = threeScript.textContent.trim();
  }

  const params = [];
  const paramsScript = document.querySelector('script[data-params]');
  if (paramsScript?.textContent) {
    try {
      const parsed = JSON.parse(paramsScript.textContent.trim());
      if (Array.isArray(parsed)) params.push(...parsed);
    } catch {}
  }

  const filename = path.basename(htmlPath, '.html');
  const subject = SUBJECT_MAP[filename] || 'physics';
  const { grade, semester } = GRADE_MAP[subject] || { grade: 10, semester: 1 };

  return {
    id: filename,
    subject,
    grade,
    semester,
    title,
    html,
    scripts,
    styles,
    threeCode,
    params,
  };
}

function generateKernelStub(cw) {
  const paramSchema = cw.params.map((p) => `    {
      key: '${p.key || 'param'}',
      label: '${p.label || 'Parameter'}',
      unit: '${p.unit || ''}',
      min: ${p.min ?? 0},
      max: ${p.max ?? 100},
      step: ${p.step ?? 1},
      default: ${p.default ?? 0},
      affects: ${JSON.stringify(p.affects || [])},
    }`).join(',\n');

  const observableSchema = `    {
      key: 'main',
      label: '主观测量',
      unit: '',
      description: '主要观测输出',
    }`;

  const textbookRef = `    {
      publisher: "People's Education Press",
      grade: ${cw.grade},
      semester: ${cw.semester},
      subject: '${cw.subject}',
      chapter: '',
      chapterTitle: '',
      section: '',
      sectionTitle: '',
      page: 0,
      figure: '',
      quote: '',
    }`;

  return `import { SimKernel, SimKernelInput, SimObservable, TextbookRef } from '@courseware/core';

export const ${cw.id.replace(/-/g, '')}Kernel: SimKernel = {
  id: '${cw.id}',
  subject: '${cw.subject}' as any,
  grade: ${cw.grade},
  semester: ${cw.semester},
  title: '${cw.title.replace(/'/g, "\\'")}',
  description: '',
  paramSchema: [
${paramSchema}
  ],
  observableSchema: [
${observableSchema}
  ],
  textbookRef: ${textbookRef},
  solve: (input) => ({
    observables: {},
    state: {},
    events: [],
    warnings: [],
  }),
  step: (input) => ({
    observables: {},
    state: {},
    events: [],
    warnings: [],
  }),
  observables: (input) => ({}),
  validate: (params) => [],
  reset: () => ({}),
};
`;
}

function generateTeachingContent(cw) {
  const paramsSchema = cw.params.map((p) => ({
    key: p.key || 'param',
    label: p.label || 'Parameter',
    unit: p.unit || '',
    min: p.min ?? 0,
    max: p.max ?? 100,
    step: p.step ?? 1,
    default: p.default ?? 0,
    affects: p.affects || [],
    textbookRef: null,
  }));

  const textbookRef = {
    publisher: "People's Education Press",
    grade: cw.grade,
    semester: cw.semester,
    subject: cw.subject,
    chapter: '',
    chapterTitle: '',
    section: '',
    sectionTitle: '',
    page: 0,
    figure: '',
    quote: '',
  };

  const teachingScript = [
    { step: 1, action: 'intro', content: `介绍 ${cw.title} 核心概念`, duration: 60 },
    { step: 2, action: 'demo', content: '演示默认参数下的仿真效果', duration: 120 },
    { step: 3, action: 'explore', content: '引导学生调整关键参数观察变化', duration: 180 },
    { step: 4, action: 'question', content: '抛出思考题', duration: 60 },
    { step: 5, action: 'summary', content: '总结知识点', duration: 60 },
  ];

  const questions = [
    {
      id: `${cw.id}-q1`,
      type: 'choice',
      stem: `${cw.title} 的核心原理是什么？`,
      options: [
        { key: 'A', content: '选项A' },
        { key: 'B', content: '选项B' },
        { key: 'C', content: '选项C' },
        { key: 'D', content: '选项D' },
      ],
      correctAnswer: 'A',
      explanation: '待教研填充',
      difficulty: 2,
      tags: [cw.subject, cw.id],
    },
    {
      id: `${cw.id}-q2`,
      type: 'numeric',
      stem: '当参数X为Y时，观测量Z的理论值是多少？',
      correctAnswer: 0,
      tolerance: 0.01,
      unit: '',
      explanation: '待教研填充',
      difficulty: 3,
      tags: [cw.subject, cw.id],
    },
  ];

  return { paramsSchema, textbookRef, teachingScript, questions };
}

function writePackage(packageDir, cw) {
  // Kernel files go to packages/sim-kernels/src/{subject}/{id}/{id}.ts
  const kernelBaseDir = path.join(packageDir, 'sim-kernels', 'src', cw.subject, cw.id);
  // Teaching content goes to packages/teaching-content/knowledge-points/{id}/
  const contentDir = path.join(packageDir, 'teaching-content', 'knowledge-points', cw.id);

  fs.mkdirSync(kernelBaseDir, { recursive: true });
  fs.mkdirSync(contentDir, { recursive: true });

  const kernelCode = generateKernelStub(cw);
  fs.writeFileSync(path.join(kernelBaseDir, `${cw.id}.ts`), kernelCode);

  const { paramsSchema, textbookRef, teachingScript, questions } = generateTeachingContent(cw);
  fs.writeFileSync(path.join(contentDir, 'params.schema.json'), JSON.stringify(paramsSchema, null, 2));
  fs.writeFileSync(path.join(contentDir, 'textbook-ref.json'), JSON.stringify(textbookRef, null, 2));
  fs.writeFileSync(path.join(contentDir, 'teaching-script.json'), JSON.stringify(teachingScript, null, 2));
  fs.writeFileSync(path.join(contentDir, 'questions.json'), JSON.stringify(questions, null, 2));
}

function updateSubjectIndex(packageDir, subject, newIds) {
  const indexPath = path.join(packageDir, 'sim-kernels', 'src', subject, 'index.ts');
  const imports = newIds.map((id) => `import { ${id.replace(/-/g, '')}Kernel } from './${id}/${id}';`).join('\n');
  const exports = `export const ${subject}Kernels = [
  ${newIds.map((id) => `${id.replace(/-/g, '')}Kernel`).join(',\n  ')}
];
`;
  const content = `// Auto-generated subject index

${imports}

${exports}
`;
  fs.writeFileSync(indexPath, content);
}

async function main() {
  const srcDir = process.argv[2] || '/Users/je/deepseek-harness/tongjiang-html';
  const destDir = process.argv[3] || '/Users/je/deepseek-harness/courseware-platform/packages';

  console.log(`Migrating from ${srcDir} to ${destDir}`);

  if (!fs.existsSync(srcDir)) {
    console.error(`Source directory not found: ${srcDir}`);
    process.exit(1);
  }

  const htmlFiles = fs.readdirSync(srcDir).filter((f) => f.endsWith('.html'));
  console.log(`Found ${htmlFiles.length} HTML files`);

  const subjectGroups = {};

  for (const htmlFile of htmlFiles) {
    const htmlPath = path.join(srcDir, htmlFile);
    const cw = extractCoursewareFromHtml(htmlPath);
    if (!cw) {
      console.warn(`Failed to parse ${htmlFile}`);
      continue;
    }

    writePackage(destDir, cw);

    if (!subjectGroups[cw.subject]) subjectGroups[cw.subject] = [];
    subjectGroups[cw.subject].push(cw.id);

    console.log(`  ✓ ${cw.id} -> ${cw.subject}`);
  }

  for (const [subject, ids] of Object.entries(subjectGroups)) {
    updateSubjectIndex(destDir, subject, ids);
  }

  console.log('\nMigration complete!');
  console.log('Subject distribution:', Object.fromEntries(Object.entries(subjectGroups).map(([k, v]) => [k, v.length])));
}

main().catch(console.error);
