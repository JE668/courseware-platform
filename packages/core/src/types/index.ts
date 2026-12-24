/**
 * Core shared types for Courseware Platform
 * 1对1理科3D交互课件平台 - 核心数据契约
 * 基于铜匠实验室/3d-courseware方法论
 */

// ============================================================================
// 基础类型
// ============================================================================

export type Subject =
  'physics' | 'chemistry' | 'biology' | 'geography' | 'chinese' | 'math' | 'english';
export type Grade = 7 | 8 | 9 | 10 | 11 | 12;
export type Semester = 1 | 2;
export type Publisher =
  '人教版' | '北师大版' | '苏教版' | '鲁教版' | '沪科版' | "People's Education Press";

export interface TextbookRef {
  publisher: Publisher;
  grade: Grade;
  semester: Semester;
  subject: Subject;
  chapter: string;
  chapterTitle: string;
  section: string;
  sectionTitle: string;
  page: number;
  figure?: string;
  quote: string;
  isbn?: string;
  edition?: string;
  /** 学生端参数化 3D 场景模板类型（function-curve / solid-geometry / concept-map / structure-tree / text-cloud） */
  sceneType?: string;
}

export interface SimParam {
  key: string;
  label: string;
  unit: string;
  min: number;
  max: number;
  step: number;
  default: number;
  affects: string[];
  textbookRef?: TextbookRef;
  description?: string;
  isAdvanced?: boolean;
}

export interface SimObservable {
  key: string;
  label: string;
  unit: string;
  description: string;
  formula?: string;
  precision?: number;
  isDerived?: boolean;
}

export interface TeachingScriptStep {
  index: number;
  title: string;
  description: string;
  targetParams?: Record<string, number>;
  targetCamera?: CameraState;
  annotations?: Annotation[];
  questions?: string[];
  narration?: string;
  duration?: number;
}

export interface TeachingScript {
  simUnitId: string;
  version: number;
  steps: TeachingScriptStep[];
  totalEstimatedMinutes: number;
  createdAt: string;
  updatedAt: string;
}

export interface SimUnit {
  id: string;
  subject: Subject;
  grade: Grade;
  semester: Semester;
  chapter: string;
  section: string;
  title: string;
  description: string;
  params: SimParam[];
  observables: SimObservable[];
  textbookRefs: TextbookRef[];
  kernelId: string;
  threeSceneId: string;
  difficulty: 1 | 2 | 3 | 4 | 5;
  estimatedMinutes: number;
  tags: string[];
  prerequisites?: string[];
  learningObjectives: string[];
  commonMisconceptions?: string[];
  teachingScript?: TeachingScript;
  questions?: Question[];
  createdAt: string;
  updatedAt: string;
  version: number;
}

// ============================================================================
// 仿真内核接口（纯函数，可单测、可WASM）
// ============================================================================

export interface SimKernelInput {
  params: Record<string, number>;
  time?: number;
  dt?: number;
  state?: Record<string, unknown>;
}

export interface SimKernelOutput {
  observables: Record<string, number | string>;
  state?: Record<string, unknown>;
  events?: SimEvent[];
  warnings?: string[];
}

export interface SimEvent {
  type: 'critical' | 'phase_change' | 'threshold' | 'custom';
  key: string;
  message: string;
  value: number;
  threshold?: number;
}

export interface SimKernel {
  id: string;
  subject: Subject;
  grade: Grade;
  semester: Semester;
  title: string;
  description: string;
  paramSchema: SimParam[];
  observableSchema: SimObservable[];
  textbookRef: TextbookRef;
  solve: (input: SimKernelInput) => SimKernelOutput;
  step?: (input: SimKernelInput) => SimKernelOutput;
  observables?: (input: SimKernelInput) => Record<string, number>;
  validate?: (params: Record<string, number>) => string[];
  reset?: () => Record<string, unknown>;
}

// ============================================================================
// 师生同步相关类型
// ============================================================================

export interface CameraState {
  position: [number, number, number];
  target: [number, number, number];
  zoom: number;
  fov: number;
}

export interface Annotation {
  id: string;
  type: 'point' | 'line' | 'text' | 'arrow' | 'circle' | 'rectangle';
  position: [number, number, number];
  content?: string;
  style: {
    color: string;
    size: number;
    opacity: number;
  };
  metadata?: Record<string, unknown>;
  createdBy: 'teacher' | 'student';
  createdAt: number;
}

export interface SyncMessage {
  type: 'params' | 'camera' | 'annotation' | 'mode' | 'question' | 'answer' | 'replay';
  payload: unknown;
  timestamp: number;
  sequence: number;
  senderId: string;
  roomId: string;
}

export interface TeacherControlMessage extends SyncMessage {
  type: 'params' | 'camera' | 'annotation' | 'mode' | 'question';
  payload:
    | { params: Record<string, number> }
    | { camera: CameraState }
    | { annotation: Annotation }
    | { mode: 'follow' | 'free' }
    | { question: Question };
}

export interface StudentMessage extends SyncMessage {
  type: 'camera' | 'annotation' | 'answer' | 'replay';
  payload:
    | { camera: CameraState }
    | { annotation: Annotation }
    | { answer: StudentAnswer }
    | { replayAction: 'play' | 'pause' | 'seek'; timestamp: number };
}

export interface RoomState {
  id: string;
  teacherId: string;
  studentId?: string;
  simUnitId: string;
  status: 'waiting' | 'active' | 'paused' | 'ended';
  currentParams: Record<string, number>;
  cameraState: CameraState;
  annotations: Annotation[];
  mode: 'follow' | 'free';
  currentQuestionIndex: number;
  questions: Question[];
  answers: StudentAnswer[];
  replayBuffer: SyncMessage[];
  createdAt: number;
  updatedAt: number;
}

// ============================================================================
// 教学内容相关
// ============================================================================

export interface Question {
  id: string;
  type: 'single' | 'multiple' | 'numeric' | 'text' | 'drawing';
  stem: string;
  options?: QuestionOption[];
  correctAnswer: unknown;
  explanation: string;
  textbookRef?: TextbookRef;
  difficulty: 1 | 2 | 3 | 4 | 5;
  tags: string[];
  timeLimit?: number;
}

export interface QuestionOption {
  key: string;
  content: string;
}

export interface StudentAnswer {
  questionId: string;
  studentId: string;
  answer: unknown;
  isCorrect: boolean;
  timeSpent: number;
  submittedAt: number;
}

// ============================================================================
// 课件元数据
// ============================================================================

export interface CoursewareMeta {
  id: string;
  simUnitId: string;
  title: string;
  description: string;
  subject: Subject;
  grade: Grade;
  semester: Semester;
  thumbnail?: string;
  tags: string[];
  authorId: string;
  isPublished: boolean;
  version: number;
  createdAt: string;
  updatedAt: string;
  publishedAt?: string;
}

// ============================================================================
// 离线包导出
// ============================================================================

export interface OfflineBundle {
  version: string;
  exportedAt: string;
  simUnits: SimUnit[];
  kernels: { [kernelId: string]: string };
  scenes: { [sceneId: string]: string };
  teachingContent: {
    scripts: { [simUnitId: string]: TeachingScript };
    questions: { [simUnitId: string]: Question[] };
    textbookRefs: TextbookRef[];
  };
  assets: { [assetPath: string]: string };
  metadata: {
    platformVersion: string;
    subjects: Subject[];
    grades: Grade[];
    totalSimUnits: number;
  };
}

export interface OfflineBundleManifest {
  bundleId: string;
  name: string;
  description: string;
  version: string;
  size: number;
  checksum: string;
  subjects: Subject[];
  grades: Grade[];
  simUnitCount: number;
  createdAt: string;
}
