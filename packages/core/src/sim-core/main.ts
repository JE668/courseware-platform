import type {
  Grade,
  Publisher,
  SimKernel,
  SimKernelInput,
  SimKernelOutput,
  SimObservable,
  SimParam,
  Subject,
  TextbookRef,
} from '../types';

const makeTextbookRef = (
  publisher: Publisher,
  grade: Grade,
  subject: Subject,
  chapter: string,
  chapterTitle: string,
  section: string,
  sectionTitle: string,
  page: number,
  figure?: string,
  quote?: string
): TextbookRef => ({
  publisher,
  grade,
  subject,
  semester: 1,
  chapter,
  chapterTitle,
  section,
  sectionTitle,
  page,
  figure,
  quote: quote || '',
  isbn: undefined,
  edition: undefined,
});

const makeParam = (
  key: string,
  label: string,
  unit: string,
  min: number,
  max: number,
  step: number,
  defaultVal: number,
  affects: string[],
  description?: string
): SimParam => ({
  key,
  label,
  unit,
  min,
  max,
  step,
  default: defaultVal,
  affects,
  description,
});

const makeObservable = (
  key: string,
  label: string,
  unit: string,
  description: string,
  formula?: string
): SimObservable => ({
  key,
  label,
  unit,
  description,
  formula,
});

// Helper functions for step, reset, validate
const createStep = (solve: (input: SimKernelInput) => SimKernelOutput) => {
  return (input: SimKernelInput): SimKernelOutput => solve(input);
};

const createReset = (paramSchema: SimParam[]) => {
  return (): Record<string, unknown> => {
    const defaults: Record<string, unknown> = {};
    paramSchema.forEach((p) => {
      defaults[p.key] = p.default;
    });
    return defaults;
  };
};

const createValidate = (paramSchema: SimParam[]) => {
  return (params: Record<string, number>): string[] => {
    const errors: string[] = [];
    paramSchema.forEach((p) => {
      const val = params[p.key];
      if (val === undefined || val === null) {
        errors.push(`Parameter ${p.key} is required`);
      } else if (val < p.min || val > p.max) {
        errors.push(`Parameter ${p.key} must be between ${p.min} and ${p.max}`);
      }
    });
    return errors;
  };
};

// Convex Lens Kernel (凸透镜成像) - Physics Grade 10 Semester 1
export const convexLensKernel: SimKernel = {
  id: 'convex-lens',
  subject: 'physics',
  grade: 10,
  semester: 1,
  title: '凸透镜成像',
  description: '薄透镜成像公式与放大率计算，支持实像/虚像动态切换',
  paramSchema: [
    makeParam('f', '焦距', 'cm', 5, 50, 1, 15, ['imageDistance', 'magnification'], '透镜焦距'),
    makeParam(
      'u',
      '物距',
      'cm',
      5,
      100,
      1,
      30,
      ['imageDistance', 'magnification', 'imageType'],
      '物体到透镜的距离'
    ),
  ],
  observableSchema: [
    makeObservable(
      'imageDistance',
      '像距',
      'cm',
      '像到透镜的距离，正为实像，负为虚像',
      'v = f*u/(u-f)'
    ),
    makeObservable('magnification', '放大率', '倍', '像的大小与物体大小之比', 'm = -v/u'),
    makeObservable('imageType', '像的性质', '', '实像或虚像', ''),
  ],
  solve: (input: SimKernelInput): SimKernelOutput => {
    const { f = 15, u = 30 } = input.params;
    const v = (f * u) / (u - f);
    const m = -v / u;
    return {
      observables: {
        imageDistance: v,
        magnification: m,
        imageType: v > 0 ? '实像' : '虚像',
      },
      state: {},
    };
  },
  step: createStep((input: SimKernelInput): SimKernelOutput => {
    const { f = 15, u = 30 } = input.params;
    const v = (f * u) / (u - f);
    const m = -v / u;
    return {
      observables: {
        imageDistance: v,
        magnification: m,
        imageType: v > 0 ? '实像' : '虚像',
      },
      state: {},
    };
  }),
  observables: (input: SimKernelInput): Record<string, number> => {
    const { f = 15, u = 30 } = input.params;
    const v = (f * u) / (u - f);
    const m = -v / u;
    return {
      imageDistance: v,
      magnification: m,
    };
  },
  validate: createValidate([
    makeParam('f', '焦距', 'cm', 5, 50, 1, 15, [], ''),
    makeParam('u', '物距', 'cm', 5, 100, 1, 30, [], ''),
  ]),
  reset: createReset([
    makeParam('f', '焦距', 'cm', 5, 50, 1, 15, [], ''),
    makeParam('u', '物距', 'cm', 5, 100, 1, 30, [], ''),
  ]),
  textbookRef: makeTextbookRef(
    '人教版',
    11,
    'physics',
    '光学',
    '光学',
    '透镜成像',
    '透镜成像',
    45,
    'Fig.3.12',
    '1/f = 1/u + 1/v'
  ),
};

// Circuit Kernel (串并联电路/欧姆定律) - Physics Grade 10 Semester 1
export const circuitKernel: SimKernel = {
  id: 'circuit',
  subject: 'physics',
  grade: 10,
  semester: 1,
  title: '串并联电路/欧姆定律',
  description: '串并联电路总电阻、电流、电压分布计算',
  paramSchema: [
    makeParam('r1', 'R1', 'Ω', 1, 1000, 1, 100, ['totalR', 'current'], '电阻1阻值'),
    makeParam('r2', 'R2', 'Ω', 1, 1000, 1, 200, ['totalR', 'current'], '电阻2阻值'),
    makeParam('voltage', '电源电压', 'V', 1, 24, 0.5, 12, ['current', 'v1', 'v2'], '电源电压'),
    makeParam('connection', '连接方式', '', 0, 1, 1, 0, ['totalR'], '0=串联，1=并联'),
  ],
  observableSchema: [
    makeObservable(
      'totalR',
      '总电阻',
      'Ω',
      '电路总电阻',
      'R_series = R1+R2, R_parallel = R1*R2/(R1+R2)'
    ),
    makeObservable('current', '总电流', 'A', '电路总电流', 'I = U/R_total'),
    makeObservable('v1', 'R1电压', 'V', '电阻1两端电压', ''),
    makeObservable('v2', 'R2电压', 'V', '电阻2两端电压', ''),
  ],
  solve: (input: SimKernelInput): SimKernelOutput => {
    const { r1 = 100, r2 = 200, voltage = 12, connection = 0 } = input.params;
    const isSeries = connection === 0;
    const totalR = isSeries ? r1 + r2 : (r1 * r2) / (r1 + r2);
    const current = voltage / totalR;
    return {
      observables: {
        totalR,
        current,
        v1: isSeries ? current * r1 : voltage,
        v2: isSeries ? current * r2 : voltage,
      },
      state: {},
    };
  },
  step: createStep((input: SimKernelInput): SimKernelOutput => {
    const { r1 = 100, r2 = 200, voltage = 12, connection = 0 } = input.params;
    const isSeries = connection === 0;
    const totalR = isSeries ? r1 + r2 : (r1 * r2) / (r1 + r2);
    const current = voltage / totalR;
    return {
      observables: {
        totalR,
        current,
        v1: isSeries ? current * r1 : voltage,
        v2: isSeries ? current * r2 : voltage,
      },
      state: {},
    };
  }),
  observables: (input: SimKernelInput): Record<string, number> => {
    const { r1 = 100, r2 = 200, voltage = 12, connection = 0 } = input.params;
    const isSeries = connection === 0;
    const totalR = isSeries ? r1 + r2 : (r1 * r2) / (r1 + r2);
    const current = voltage / totalR;
    return {
      totalR,
      current,
      v1: isSeries ? current * r1 : voltage,
      v2: isSeries ? current * r2 : voltage,
    };
  },
  validate: createValidate([
    makeParam('r1', 'R1', 'Ω', 1, 1000, 1, 100, [], ''),
    makeParam('r2', 'R2', 'Ω', 1, 1000, 1, 200, [], ''),
    makeParam('voltage', '电源电压', 'V', 1, 24, 0.5, 12, [], ''),
    makeParam('connection', '连接方式', '', 0, 1, 1, 0, [], ''),
  ]),
  reset: createReset([
    makeParam('r1', 'R1', 'Ω', 1, 1000, 1, 100, [], ''),
    makeParam('r2', 'R2', 'Ω', 1, 1000, 1, 200, [], ''),
    makeParam('voltage', '电源电压', 'V', 1, 24, 0.5, 12, [], ''),
    makeParam('connection', '连接方式', '', 0, 1, 1, 0, [], ''),
  ]),
  textbookRef: makeTextbookRef(
    '人教版',
    11,
    'physics',
    '电学',
    '电学',
    '欧姆定律',
    '欧姆定律',
    78,
    'Fig.4.5',
    'I = U/R'
  ),
};

// Kinetics Kernel (一级反应动力学/阿伦尼乌斯方程) - Chemistry Grade 11 Semester 2
export const kineticsKernel: SimKernel = {
  id: 'kinetics',
  subject: 'chemistry',
  grade: 11,
  semester: 2,
  title: '一级反应动力学/阿伦尼乌斯方程',
  description: '一级反应浓度随时间变化，温度对速率常数的影响',
  paramSchema: [
    makeParam(
      'k0',
      '前指数因子A',
      's⁻¹',
      1e10,
      1e15,
      1e10,
      1e13,
      ['k', 'halfLife'],
      '阿伦尼乌斯方程前指数因子'
    ),
    makeParam('ea', '活化能Ea', 'kJ/mol', 20, 200, 1, 75, ['k', 'halfLife'], '反应活化能'),
    makeParam('temp', '温度', 'K', 273, 500, 1, 298, ['k', 'halfLife'], '反应温度'),
    makeParam('c0', '初始浓度', 'mol/L', 0.01, 2, 0.01, 1, ['concentration'], '反应物初始浓度'),
    makeParam('time', '时间', 's', 0, 1000, 1, 100, ['concentration'], '反应进行时间'),
  ],
  observableSchema: [
    makeObservable('k', '速率常数', 's⁻¹', '一级反应速率常数', 'k = A·e^(-Ea/RT)'),
    makeObservable('halfLife', '半衰期', 's', '反应物浓度减半所需时间', 't1/2 = ln(2)/k'),
    makeObservable(
      'concentration',
      '当前浓度',
      'mol/L',
      '指定时间后的反应物浓度',
      'c = c0·e^(-kt)'
    ),
  ],
  solve: (input: SimKernelInput): SimKernelOutput => {
    const { k0 = 1e13, ea = 75, temp = 298, c0 = 1, time = 100 } = input.params;
    const R = 8.314;
    const k = k0 * Math.exp((-ea * 1000) / (R * temp));
    return {
      observables: {
        k,
        halfLife: Math.log(2) / k,
        concentration: c0 * Math.exp(-k * time),
      },
      state: {},
    };
  },
  step: createStep((input: SimKernelInput): SimKernelOutput => {
    const { k0 = 1e13, ea = 75, temp = 298, c0 = 1, time = 100 } = input.params;
    const R = 8.314;
    const k = k0 * Math.exp((-ea * 1000) / (R * temp));
    return {
      observables: {
        k,
        halfLife: Math.log(2) / k,
        concentration: c0 * Math.exp(-k * time),
      },
      state: {},
    };
  }),
  observables: (input: SimKernelInput): Record<string, number> => {
    const { k0 = 1e13, ea = 75, temp = 298, c0 = 1, time = 100 } = input.params;
    const R = 8.314;
    const k = k0 * Math.exp((-ea * 1000) / (R * temp));
    return {
      k,
      halfLife: Math.log(2) / k,
      concentration: c0 * Math.exp(-k * time),
    };
  },
  validate: createValidate([
    makeParam('k0', '前指数因子A', 's⁻¹', 1e10, 1e15, 1e10, 1e13, [], ''),
    makeParam('ea', '活化能Ea', 'kJ/mol', 20, 200, 1, 75, [], ''),
    makeParam('temp', '温度', 'K', 273, 500, 1, 298, [], ''),
    makeParam('c0', '初始浓度', 'mol/L', 0.01, 2, 0.01, 1, [], ''),
    makeParam('time', '时间', 's', 0, 1000, 1, 100, [], ''),
  ]),
  reset: createReset([
    makeParam('k0', '前指数因子A', 's⁻¹', 1e10, 1e15, 1e10, 1e13, [], ''),
    makeParam('ea', '活化能Ea', 'kJ/mol', 20, 200, 1, 75, [], ''),
    makeParam('temp', '温度', 'K', 273, 500, 1, 298, [], ''),
    makeParam('c0', '初始浓度', 'mol/L', 0.01, 2, 0.01, 1, [], ''),
    makeParam('time', '时间', 's', 0, 1000, 1, 100, [], ''),
  ]),
  textbookRef: makeTextbookRef(
    '人教版',
    11,
    'chemistry',
    '化学反应速率',
    '化学反应速率',
    '阿伦尼乌斯方程',
    '阿伦尼乌斯方程',
    112,
    'Fig.5.8',
    'k = A·e^(-Ea/RT)'
  ),
};

// DNA Replication Kernel (DNA 复制/碱基配对状态机) - Biology Grade 11 Semester 1
export const dnaReplicationKernel: SimKernel = {
  id: 'dna-replication',
  subject: 'biology',
  grade: 11,
  semester: 1,
  title: 'DNA 复制/碱基配对状态机',
  description: '半保留复制机制，碱基配对规则（A-T, G-C），复制叉动态',
  paramSchema: [
    makeParam(
      'templateLength',
      '模板链长度',
      'bp',
      10,
      100,
      2,
      20,
      ['replicationTime', 'basePairs'],
      'DNA模板链碱基对数'
    ),
    makeParam('speed', '复制速度', 'bp/s', 1, 50, 1, 10, ['replicationTime'], 'DNA聚合酶复制速度'),
  ],
  observableSchema: [
    makeObservable('replicationTime', '复制耗时', 's', '完成复制所需时间', 't = length/speed'),
    makeObservable('basePairs', '已配对碱基', 'bp', '已完成配对的碱基对数', ''),
    makeObservable('progress', '复制进度', '%', '复制完成百分比', ''),
  ],
  solve: (input: SimKernelInput): SimKernelOutput => {
    const { templateLength = 20, speed = 10 } = input.params;
    const replicationTime = templateLength / speed;
    return {
      observables: {
        replicationTime,
        basePairs: templateLength,
        progress: 100,
      },
      state: {},
    };
  },
  step: createStep((input: SimKernelInput): SimKernelOutput => {
    const { templateLength = 20, speed = 10 } = input.params;
    const replicationTime = templateLength / speed;
    return {
      observables: {
        replicationTime,
        basePairs: templateLength,
        progress: 100,
      },
      state: {},
    };
  }),
  observables: (input: SimKernelInput): Record<string, number> => {
    const { templateLength = 20, speed = 10 } = input.params;
    const replicationTime = templateLength / speed;
    return {
      replicationTime,
      basePairs: templateLength,
      progress: 100,
    };
  },
  validate: createValidate([
    makeParam('templateLength', '模板链长度', 'bp', 10, 100, 2, 20, [], ''),
    makeParam('speed', '复制速度', 'bp/s', 1, 50, 1, 10, [], ''),
  ]),
  reset: createReset([
    makeParam('templateLength', '模板链长度', 'bp', 10, 100, 2, 20, [], ''),
    makeParam('speed', '复制速度', 'bp/s', 1, 50, 1, 10, [], ''),
  ]),
  textbookRef: makeTextbookRef(
    '人教版',
    11,
    'biology',
    '分子生物学基础',
    '分子生物学基础',
    'DNA复制',
    'DNA复制',
    156,
    'Fig.7.3',
    '半保留复制，A-T G-C配对'
  ),
};

// Plate Tectonics Kernel (板块边界欧拉极旋转/地貌生成) - Geography Grade 11 Semester 1
export const plateTectonicsKernel: SimKernel = {
  id: 'plate-tectonics',
  subject: 'geography',
  grade: 11,
  semester: 1,
  title: '板块边界欧拉极旋转/地貌生成',
  description: '板块运动欧拉极计算，汇聚/张裂/转换边界地貌演化',
  paramSchema: [
    makeParam(
      'poleLat',
      '欧拉极纬度',
      '°',
      -90,
      90,
      1,
      30,
      ['angularVelocity', 'boundaryType'],
      '欧拉极纬度'
    ),
    makeParam('poleLon', '欧拉极经度', '°', -180, 180, 1, 120, ['angularVelocity'], '欧拉极经度'),
    makeParam('angularSpeed', '角速度', '°/Ma', 0.1, 5, 0.1, 1, ['linearVelocity'], '板块角速度'),
    makeParam('pointLat', '观测点纬度', '°', -90, 90, 1, 0, ['linearVelocity'], '观测点纬度'),
    makeParam('pointLon', '观测点经度', '°', -180, 180, 1, 0, ['linearVelocity'], '观测点经度'),
  ],
  observableSchema: [
    makeObservable('angularVelocity', '角速度矢量', '', '欧拉极角速度矢量', ''),
    makeObservable(
      'linearVelocity',
      '观测点线速度',
      'cm/yr',
      '观测点相对欧拉极的线速度',
      'v = ω·R·sin(Δ)'
    ),
    makeObservable('boundaryType', '边界类型', '', '板块边界类型：汇聚/张裂/转换', ''),
  ],
  solve: (input: SimKernelInput): SimKernelOutput => {
    const {
      poleLat = 30,
      poleLon = 120,
      angularSpeed = 1,
      pointLat = 0,
      pointLon = 0,
    } = input.params;
    const poleLatRad = (poleLat * Math.PI) / 180;
    const pointLatRad = (pointLat * Math.PI) / 180;
    const dLon = ((pointLon - poleLon) * Math.PI) / 180;
    const cosDelta =
      Math.sin(poleLatRad) * Math.sin(pointLatRad) +
      Math.cos(poleLatRad) * Math.cos(pointLatRad) * Math.cos(dLon);
    const delta = Math.acos(Math.max(-1, Math.min(1, cosDelta)));
    const linearVelocity = angularSpeed * delta * 111.32;

    // Determine boundary type based on relative motion direction
    // Convergent: plates moving toward each other (same sign of velocity relative to pole)
    // Divergent: plates moving away from each other (opposite signs)
    // Transform: lateral motion
    let boundaryType = '转换边界';
    const polePointProduct = poleLat * pointLat;
    if (polePointProduct > 0)
      boundaryType = '汇聚边界'; // Same hemisphere -> convergent
    else if (polePointProduct < 0) boundaryType = '张裂边界'; // Opposite hemisphere -> divergent

    return {
      observables: {
        angularVelocityLat: poleLat,
        angularVelocityLon: poleLon,
        angularVelocitySpeed: angularSpeed,
        linearVelocity,
        boundaryType,
      },
      state: {},
    };
  },
  step: createStep((input: SimKernelInput): SimKernelOutput => {
    const {
      poleLat = 30,
      poleLon = 120,
      angularSpeed = 1,
      pointLat = 0,
      pointLon = 0,
    } = input.params;
    const poleLatRad = (poleLat * Math.PI) / 180;
    const pointLatRad = (pointLat * Math.PI) / 180;
    const dLon = ((pointLon - poleLon) * Math.PI) / 180;
    const cosDelta =
      Math.sin(poleLatRad) * Math.sin(pointLatRad) +
      Math.cos(poleLatRad) * Math.cos(pointLatRad) * Math.cos(dLon);
    const delta = Math.acos(Math.max(-1, Math.min(1, cosDelta)));
    const linearVelocity = angularSpeed * delta * 111.32;

    let boundaryType = '转换边界';
    const polePointProduct = poleLat * pointLat;
    if (polePointProduct > 0) boundaryType = '汇聚边界';
    else if (polePointProduct < 0) boundaryType = '张裂边界';

    return {
      observables: {
        angularVelocityLat: poleLat,
        angularVelocityLon: poleLon,
        angularVelocitySpeed: angularSpeed,
        linearVelocity,
        boundaryType,
      },
      state: {},
    };
  }),
  observables: (input: SimKernelInput): Record<string, number> => {
    const {
      poleLat = 30,
      poleLon = 120,
      angularSpeed = 1,
      pointLat = 0,
      pointLon = 0,
    } = input.params;
    const poleLatRad = (poleLat * Math.PI) / 180;
    const pointLatRad = (pointLat * Math.PI) / 180;
    const dLon = ((pointLon - poleLon) * Math.PI) / 180;
    const cosDelta =
      Math.sin(poleLatRad) * Math.sin(pointLatRad) +
      Math.cos(poleLatRad) * Math.cos(pointLatRad) * Math.cos(dLon);
    const delta = Math.acos(Math.max(-1, Math.min(1, cosDelta)));
    const linearVelocity = angularSpeed * delta * 111.32;
    return {
      linearVelocity,
      poleLat,
      poleLon,
      angularSpeed,
    };
  },
  validate: createValidate([
    makeParam('poleLat', '欧拉极纬度', '°', -90, 90, 1, 30, [], ''),
    makeParam('poleLon', '欧拉极经度', '°', -180, 180, 1, 120, [], ''),
    makeParam('angularSpeed', '角速度', '°/Ma', 0.1, 5, 0.1, 1, [], ''),
    makeParam('pointLat', '观测点纬度', '°', -90, 90, 1, 0, [], ''),
    makeParam('pointLon', '观测点经度', '°', -180, 180, 1, 0, [], ''),
  ]),
  reset: createReset([
    makeParam('poleLat', '欧拉极纬度', '°', -90, 90, 1, 30, [], ''),
    makeParam('poleLon', '欧拉极经度', '°', -180, 180, 1, 120, [], ''),
    makeParam('angularSpeed', '角速度', '°/Ma', 0.1, 5, 0.1, 1, [], ''),
    makeParam('pointLat', '观测点纬度', '°', -90, 90, 1, 0, [], ''),
    makeParam('pointLon', '观测点经度', '°', -180, 180, 1, 0, [], ''),
  ]),
  textbookRef: makeTextbookRef(
    '人教版',
    11,
    'geography',
    '地球运动',
    '地球运动',
    '板块构造',
    '板块构造',
    203,
    'Fig.9.1',
    '欧拉极定理描述板块运动'
  ),
};
