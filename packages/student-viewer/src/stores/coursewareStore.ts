import { create } from 'zustand'
import { SimUnit, SimParam, SimObservable, Question, TextbookRef, TeachingScriptStep } from '@courseware/core/types'

interface CoursewareState {
  currentUnit: SimUnit | null
  paramValues: Record<string, number>
  isLoading: boolean
  error: string | null
  initialize: () => Promise<void>
  loadUnit: (unitId: string) => Promise<void>
  updateParam: (key: string, value: number) => void
  resetParams: () => void
  getParamSchema: () => SimParam[]
  getQuestions: () => Question[]
  getObservables: () => SimObservable[]
}

// Mock data for demo - in production this would come from API
const mockTextbookRef: TextbookRef = {
  publisher: '人教版',
  grade: 10,
  semester: 1,
  subject: 'physics',
  chapter: '光学',
  chapterTitle: '第三章 光的折射',
  section: '凸透镜成像规律',
  sectionTitle: '凸透镜成像规律',
  page: 44,
  figure: '图3-11',
  quote: '凸透镜对光线有汇聚作用',
}

const mockUnits: SimUnit[] = [
  {
    id: 'physics-optics-convex-lens',
    subject: 'physics',
    grade: 10,
    semester: 1,
    chapter: '光学',
    section: '凸透镜成像规律',
    title: '凸透镜成像规律演示',
    description: '通过调整物距、焦距观察凸透镜成像的位置、大小、性质变化',
    params: [
      { key: 'objectDistance', label: '物距', unit: 'cm', min: 5, max: 50, step: 1, default: 20, affects: ['imageDistance', 'magnification', 'imageNature'], textbookRef: { ...mockTextbookRef, page: 45, figure: '图3-12', quote: '当物距大于2倍焦距时，成倒立、缩小的实像' } },
      { key: 'focalLength', label: '焦距', unit: 'cm', min: 5, max: 20, step: 1, default: 10, affects: ['imageDistance', 'magnification', 'imageNature'], textbookRef: { ...mockTextbookRef, page: 44, figure: '图3-11', quote: '焦距是透镜的重要参数' } },
    ],
    observables: [
      { key: 'imageDistance', label: '像距', unit: 'cm', description: '像到透镜中心的距离', precision: 1 },
      { key: 'magnification', label: '放大率', unit: '倍', description: '像高与物高的比值', precision: 2 },
      { key: 'imageNature', label: '像的性质', unit: '', description: '实像/虚像、正立/倒立、放大/缩小/等大', precision: 0 },
    ],
    textbookRefs: [mockTextbookRef],
    kernelId: 'convex-lens',
    threeSceneId: 'convex-lens-scene',
    difficulty: 2,
    estimatedMinutes: 20,
    tags: ['凸透镜', '成像规律', '光学'],
    learningObjectives: ['理解凸透镜成像规律', '掌握物距与像距、放大率的关系', '区分实像与虚像'],
    commonMisconceptions: ['混淆实像与虚像', '忽略焦距符号', '放大率符号理解错误'],
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
    version: 1,
    teachingScript: {
      steps: [
        { index: 0, title: '认识凸透镜', description: '凸透镜中间厚、边缘薄，能使光线汇聚', targetParams: { objectDistance: 20, focalLength: 10 }, narration: '凸透镜中间厚、边缘薄，能使光线汇聚', duration: 30 },
        { index: 1, title: '三条特殊光线', description: '平行主轴光线经透镜汇聚于焦点；过光心光线不偏折；过焦点光线出射后平行主轴', narration: '平行主轴光线经透镜汇聚于焦点；过光心光线不偏折；过焦点光线出射后平行主轴', duration: 60 },
        { index: 2, title: '成像规律演示', description: '拖动滑块改变物距，观察像距、放大率、像的性质变化', narration: '拖动滑块改变物距，观察像距、放大率、像的性质变化', duration: 120 },
      ],
      totalEstimatedMinutes: 20,
      version: 1,
      simUnitId: 'physics-optics-convex-lens',
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: '2024-01-01T00:00:00Z',
    },
    questions: [
      {
        id: 'q1',
        type: 'single',
        stem: '凸透镜成像时，物距大于2倍焦距，所成的像是：',
        options: [
          { key: 'A', content: '倒立、缩小的实像' },
          { key: 'B', content: '倒立、放大的实像' },
          { key: 'C', content: '正立、放大的虚像' },
          { key: 'D', content: '正立、缩小的虚像' },
        ],
        correctAnswer: 'A',
        explanation: '根据凸透镜成像规律，当物距大于2倍焦距时，成倒立、缩小的实像，位于焦距与2倍焦距之间。',
        difficulty: 1,
        tags: ['凸透镜', '成像规律'],
        textbookRef: { ...mockTextbookRef, page: 45, figure: '图3-12' },
      },
      {
        id: 'q2',
        type: 'single',
        stem: '某凸透镜焦距为10cm，物体放在透镜前15cm处，所成像的性质为：',
        options: [
          { key: 'A', content: '倒立、缩小的实像' },
          { key: 'B', content: '倒立、等大的实像' },
          { key: 'C', content: '倒立、放大的实像' },
          { key: 'D', content: '正立、放大的虚像' },
        ],
        correctAnswer: 'C',
        explanation: '物距u=15cm，焦距f=10cm，满足 f < u < 2f，成倒立、放大的实像。',
        difficulty: 2,
        tags: ['凸透镜', '计算题'],
        textbookRef: { ...mockTextbookRef, page: 45 },
      },
    ],
  },
  {
    id: 'physics-electricity-circuit',
    subject: 'physics',
    grade: 10,
    semester: 1,
    chapter: '电学',
    section: '串并联电路与欧姆定律',
    title: '串并联电路分析与欧姆定律验证',
    description: '构建串联/并联电路，调整电阻、电压，验证欧姆定律及分压分流规律',
    params: [
      { key: 'voltage', label: '电源电压', unit: 'V', min: 1, max: 24, step: 0.5, default: 12, affects: ['totalCurrent', 'voltages', 'currents'], textbookRef: { ...mockTextbookRef, subject: 'physics', chapter: '电学', chapterTitle: '第四章 电路', section: '欧姆定律', sectionTitle: '欧姆定律', page: 78, figure: '图4-5', quote: '电压是电流形成的原因' } },
      { key: 'r1', label: '电阻 R1', unit: 'Ω', min: 1, max: 100, step: 1, default: 10, affects: ['totalCurrent', 'voltages', 'currents'], textbookRef: { ...mockTextbookRef, subject: 'physics', chapter: '电学', chapterTitle: '第四章 电路', section: '电阻', sectionTitle: '电阻', page: 75, quote: '电阻是导体对电流的阻碍作用' } },
      { key: 'r2', label: '电阻 R2', unit: 'Ω', min: 1, max: 100, step: 1, default: 20, affects: ['totalCurrent', 'voltages', 'currents'], textbookRef: { ...mockTextbookRef, subject: 'physics', chapter: '电学', chapterTitle: '第四章 电路', section: '电阻', sectionTitle: '电阻', page: 75 } },
      { key: 'connectionType', label: '连接方式', unit: '', min: 0, max: 1, step: 1, default: 0, affects: ['totalCurrent', 'voltages', 'currents'], textbookRef: { ...mockTextbookRef, subject: 'physics', chapter: '电学', chapterTitle: '第四章 电路', section: '串并联电路', sectionTitle: '串并联电路', page: 80, figure: '图4-8', quote: '串联电路电流处处相等，并联电路两端电压相等' } },
    ],
    observables: [
      { key: 'totalCurrent', label: '总电流', unit: 'A', description: '电路中的总电流', precision: 3 },
      { key: 'voltages', label: '各支路电压', unit: 'V', description: '各支路两端的电压', precision: 2 },
      { key: 'currents', label: '各支路电流', unit: 'A', description: '各支路中的电流', precision: 3 },
      { key: 'totalResistance', label: '总电阻', unit: 'Ω', description: '电路的总电阻', precision: 2 },
      { key: 'power', label: '总功率', unit: 'W', description: '电路消耗的总功率', precision: 2 },
    ],
    textbookRefs: [{ ...mockTextbookRef, subject: 'physics', chapter: '电学', chapterTitle: '第四章 电路', section: '串并联电路', sectionTitle: '串并联电路', page: 80, figure: '图4-8' }],
    kernelId: 'circuit',
    threeSceneId: 'circuit-scene',
    difficulty: 2,
    estimatedMinutes: 25,
    tags: ['欧姆定律', '串联电路', '并联电路', '电学'],
    learningObjectives: ['验证欧姆定律', '理解串并联电路特点', '掌握分压分流规律'],
    commonMisconceptions: ['串并联判断错误', '电流表串联/电压表并联接反', '忽略内阻影响'],
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
    version: 1,
    teachingScript: {
      steps: [
        { index: 0, title: '欧姆定律', description: 'I = U/R，电流与电压成正比，与电阻成反比', targetParams: { voltage: 12, r1: 10, r2: 20, connectionType: 0 }, narration: 'I = U/R，电流与电压成正比，与电阻成反比', duration: 45 },
        { index: 1, title: '串联电路特点', description: '电流处处相等，总电压等于各分电压之和，总电阻等于各电阻之和', targetParams: { connectionType: 0 }, narration: '电流处处相等，总电压等于各分电压之和，总电阻等于各电阻之和', duration: 60 },
        { index: 2, title: '并联电路特点', description: '两端电压相等，总电流等于各支路电流之和，总电阻倒数等于各电阻倒数之和', targetParams: { connectionType: 1 }, narration: '两端电压相等，总电流等于各支路电流之和，总电阻倒数等于各电阻倒数之和', duration: 60 },
      ],
      totalEstimatedMinutes: 25,
      version: 1,
      simUnitId: 'physics-electricity-circuit',
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: '2024-01-01T00:00:00Z',
    },
    questions: [
      {
        id: 'q1',
        type: 'single',
        stem: '在串联电路中，两个电阻 R1=10Ω, R2=20Ω，电源电压 12V，流过 R1 的电流为：',
        options: [
          { key: 'A', content: '0.4A' },
          { key: 'B', content: '0.6A' },
          { key: 'C', content: '1.2A' },
          { key: 'D', content: '0.2A' },
        ],
        correctAnswer: 'A',
        explanation: '串联电路总电阻 R=R1+R2=30Ω，电流 I=U/R=12/30=0.4A，串联电路电流处处相等。',
        difficulty: 1,
        tags: ['串联电路', '欧姆定律'],
        textbookRef: { ...mockTextbookRef, subject: 'physics', chapter: '电学', chapterTitle: '第四章 电路', section: '串联电路', sectionTitle: '串联电路', page: 80 },
      },
    ],
  },
]

export const useCoursewareStore = create<CoursewareState>((set, get) => ({
  currentUnit: null,
  paramValues: {},
  isLoading: false,
  error: null,

  initialize: async () => {
    set({ isLoading: true })
    try {
      // In production: await fetch('/api/courseware/units')
      await new Promise(resolve => setTimeout(resolve, 500))
      set({ isLoading: false })
    } catch (error) {
      set({ error: '初始化失败', isLoading: false })
    }
  },

  loadUnit: async (unitId: string) => {
    set({ isLoading: true, error: null })
    try {
      // In production: const unit = await fetch(`/api/courseware/units/${unitId}`)
      await new Promise(resolve => setTimeout(resolve, 300))
      const unit = mockUnits.find(u => u.id === unitId) || mockUnits[0]
      const paramValues: Record<string, number> = {}
      unit.params.forEach(p => { paramValues[p.key] = p.default })
      set({ currentUnit: unit, paramValues, isLoading: false })
    } catch (error) {
      set({ error: '加载课件失败', isLoading: false })
    }
  },

  updateParam: (key: string, value: number) => {
    set(state => ({ paramValues: { ...state.paramValues, [key]: value } }))
  },

  resetParams: () => {
    const { currentUnit } = get()
    if (!currentUnit) return
    const paramValues: Record<string, number> = {}
    currentUnit.params.forEach(p => { paramValues[p.key] = p.default })
    set({ paramValues })
  },

  getParamSchema: () => {
    return get().currentUnit?.params || []
  },

  getQuestions: () => {
    return get().currentUnit?.questions || []
  },

  getObservables: () => {
    return get().currentUnit?.observables || []
  },
}))
