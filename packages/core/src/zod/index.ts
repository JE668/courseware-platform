/**
 * Zod Schema 验证模块
 * 所有API输入输出、数据库模型、配置文件的运行时验证
 */

import type { SimKernelInput, SimKernelOutput } from '@courseware/core/types';
import { z } from 'zod';

// ============================================================================
// 基础类型 Schema
// ============================================================================

export const SubjectSchema = z.enum([
  'physics',
  'chemistry',
  'biology',
  'geography',
  'chinese',
  'math',
  'english',
]);
export const GradeSchema = z.union([
  z.literal(7),
  z.literal(8),
  z.literal(9),
  z.literal(10),
  z.literal(11),
  z.literal(12),
]);
export const SemesterSchema = z.union([z.literal(1), z.literal(2)]);
export const PublisherSchema = z.enum(['人教版', '北师大版', '苏教版', '鲁教版', '沪科版']);

export const TextbookRefSchema = z.object({
  publisher: PublisherSchema,
  grade: GradeSchema,
  semester: SemesterSchema,
  subject: SubjectSchema,
  chapter: z.string().min(1),
  chapterTitle: z.string().min(1),
  section: z.string().min(1),
  sectionTitle: z.string().min(1),
  page: z.number().int().positive(),
  figure: z.string().optional(),
  quote: z.string().min(1), // 零容错：必须有教材原文引用
  isbn: z.string().optional(),
  edition: z.string().optional(),
  sceneType: z.string().optional(),
});

export const SimParamSchema = z
  .object({
    key: z
      .string()
      .min(1)
      .regex(/^[a-zA-Z][a-zA-Z0-9_]*$/),
    label: z.string().min(1),
    unit: z.string().min(1),
    min: z.number(),
    max: z.number(),
    step: z.number().positive(),
    default: z.number(),
    affects: z.array(z.string()).default([]),
    textbookRef: TextbookRefSchema.optional(),
    description: z.string().optional(),
    isAdvanced: z.boolean().default(false),
  })
  .refine((data: Record<string, unknown>) => (data.min as number) < (data.max as number), {
    message: 'min must be less than max',
    path: ['min'],
  })
  .refine(
    (data: Record<string, unknown>) =>
      (data.default as number) >= (data.min as number) &&
      (data.default as number) <= (data.max as number),
    {
      message: 'default must be between min and max',
      path: ['default'],
    }
  );

export const SimObservableSchema = z.object({
  key: z
    .string()
    .min(1)
    .regex(/^[a-zA-Z][a-zA-Z0-9_]*$/),
  label: z.string().min(1),
  unit: z.string().min(1),
  description: z.string().min(1),
  formula: z.string().optional(),
  precision: z.number().int().min(0).max(10).default(2),
  isDerived: z.boolean().default(true),
});

export const SimUnitSchema = z
  .object({
    id: z
      .string()
      .min(1)
      .regex(/^[a-z][a-z0-9-]*$/),
    subject: SubjectSchema,
    grade: GradeSchema,
    semester: SemesterSchema,
    chapter: z.string().min(1),
    section: z.string().min(1),
    title: z.string().min(1),
    description: z.string().min(1),
    params: z.array(SimParamSchema).min(1),
    observables: z.array(SimObservableSchema).min(1),
    textbookRefs: z.array(TextbookRefSchema).min(1), // 零容错：至少1个教材溯源
    kernelId: z.string().min(1),
    threeSceneId: z.string().min(1),
    thumbnail: z.string().url().optional(),
    difficulty: z.number().int().min(1).max(5),
    estimatedMinutes: z.number().int().positive(),
    tags: z.array(z.string()).default([]),
    prerequisites: z.array(z.string()).default([]),
    learningObjectives: z.array(z.string()).min(1),
    commonMisconceptions: z.array(z.string()).default([]),
    createdAt: z.string().datetime(),
    updatedAt: z.string().datetime(),
    version: z.number().int().positive(),
  })
  .refine(
    (data) => {
      // 验证params的key唯一
      const keys = data.params.map((p) => p.key);
      return new Set(keys).size === keys.length;
    },
    { message: 'param keys must be unique', path: ['params'] }
  )
  .refine(
    (data) => {
      // 验证observables的key唯一
      const keys = data.observables.map((o) => o.key);
      return new Set(keys).size === keys.length;
    },
    { message: 'observable keys must be unique', path: ['observables'] }
  )
  .refine(
    (data) => {
      // 验证affects引用的参数存在
      for (const param of data.params) {
        for (const affected of param.affects) {
          if (!data.observables.some((o) => o.key === affected)) {
            return false;
          }
        }
      }
      return true;
    },
    { message: 'affects must reference existing observables', path: ['params'] }
  );

// ============================================================================
// 仿真内核 Schema
// ============================================================================

export const SimKernelInputSchema: z.ZodType<SimKernelInput> = z.object({
  params: z.record(z.string(), z.number()),
  time: z.number().optional(),
  dt: z.number().positive().optional(),
  state: z.record(z.string(), z.unknown()).optional(),
});

export const SimEventSchema = z.object({
  type: z.enum(['critical', 'phase_change', 'threshold', 'custom']),
  key: z.string(),
  message: z.string(),
  value: z.number(),
  threshold: z.number().optional(),
});

export const SimKernelOutputSchema: z.ZodType<SimKernelOutput> = z.object({
  observables: z.record(z.string(), z.number()),
  state: z.record(z.string(), z.unknown()).optional(),
  events: z.array(SimEventSchema).default([]),
  warnings: z.array(z.string()).default([]),
});

// ============================================================================
// 师生同步 Schema
// ============================================================================

export const CameraStateSchema = z.object({
  position: z.tuple([z.number(), z.number(), z.number()]),
  target: z.tuple([z.number(), z.number(), z.number()]),
  zoom: z.number().positive(),
  fov: z.number().min(1).max(179),
});

export const AnnotationSchema = z.object({
  id: z.string().uuid(),
  type: z.enum(['point', 'line', 'text', 'arrow', 'circle', 'rectangle']),
  position: z.tuple([z.number(), z.number(), z.number()]),
  content: z.string().optional(),
  style: z.object({
    color: z.string().regex(/^#[0-9a-fA-F]{6}$/),
    size: z.number().positive(),
    opacity: z.number().min(0).max(1),
  }),
  metadata: z.record(z.string(), z.unknown()).optional(),
  createdBy: z.enum(['teacher', 'student']),
  createdAt: z.number().int().positive(),
});

export const SyncMessageSchema = z.object({
  type: z.enum(['params', 'camera', 'annotation', 'mode', 'question', 'answer', 'replay']),
  payload: z.unknown(),
  timestamp: z.number().int().positive(),
  sequence: z.number().int().nonnegative(),
  senderId: z.string().min(1),
  roomId: z.string().min(1),
});

// ============================================================================
// 教学内容 Schema
// ============================================================================

export const QuestionOptionSchema = z.object({
  key: z
    .string()
    .length(1)
    .regex(/^[A-Z]$/),
  content: z.string().min(1),
});

export const QuestionSchema = z
  .object({
    id: z.string().uuid(),
    type: z.enum(['single', 'multiple', 'numeric', 'text', 'drawing']),
    stem: z.string().min(1),
    options: z.array(QuestionOptionSchema).optional().default([]),
    correctAnswer: z.unknown(),
    explanation: z.string().min(1),
    textbookRef: TextbookRefSchema.optional(),
    difficulty: z.number().int().min(1).max(5),
    tags: z.array(z.string()).default([]),
    timeLimit: z.number().int().positive().optional(),
  })
  .refine(
    (data: Record<string, unknown>) => {
      if (data.type === 'single' || data.type === 'multiple') {
        return data.options && Array.isArray(data.options) && data.options.length >= 2;
      }
      return true;
    },
    { message: 'single/multiple choice must have at least 2 options', path: ['options'] }
  );

export const StudentAnswerSchema = z.object({
  questionId: z.string().uuid(),
  studentId: z.string().min(1),
  answer: z.unknown(),
  isCorrect: z.boolean(),
  timeSpent: z.number().int().nonnegative(),
  submittedAt: z.number().int().positive(),
});

export const TeachingScriptStepSchema = z.object({
  index: z.number().int().nonnegative(),
  title: z.string().min(1),
  description: z.string().min(1),
  targetParams: z.record(z.string(), z.number()).optional(),
  targetCamera: CameraStateSchema.optional(),
  annotations: z.array(AnnotationSchema).default([]),
  questions: z.array(z.string().uuid()).default([]),
  narration: z.string().optional(),
  duration: z.number().int().positive().optional(),
});

export const TeachingScriptSchema = z.object({
  simUnitId: z.string().min(1),
  version: z.number().int().positive(),
  steps: z.array(TeachingScriptStepSchema).min(1),
  totalEstimatedMinutes: z.number().int().positive(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export const RoomStateSchema = z.object({
  id: z.string().uuid(),
  teacherId: z.string().min(1),
  studentId: z.string().optional(),
  simUnitId: z.string().min(1),
  status: z.enum(['waiting', 'active', 'paused', 'ended']),
  currentParams: z.record(z.string(), z.number()),
  cameraState: CameraStateSchema,
  annotations: z.array(AnnotationSchema).default([]),
  mode: z.enum(['follow', 'free']),
  currentQuestionIndex: z.number().int().default(0),
  questions: z.array(QuestionSchema).default([]),
  answers: z.array(StudentAnswerSchema).default([]),
  replayBuffer: z.array(SyncMessageSchema).default([]),
  createdAt: z.number().int().positive(),
  updatedAt: z.number().int().positive(),
});

// ============================================================================
// 课件元数据 Schema
// ============================================================================

export const CoursewareMetaSchema = z.object({
  id: z.string().uuid(),
  simUnitId: z.string().min(1),
  title: z.string().min(1),
  description: z.string().min(1),
  subject: SubjectSchema,
  grade: GradeSchema,
  semester: SemesterSchema,
  thumbnail: z.string().url().optional(),
  tags: z.array(z.string()).default([]),
  authorId: z.string().min(1),
  isPublished: z.boolean(),
  version: z.number().int().positive(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
  publishedAt: z.string().datetime().optional(),
});

// ============================================================================
// 离线包 Schema
// ============================================================================

export const OfflineBundleSchema = z.object({
  version: z.string().min(1),
  exportedAt: z.string().datetime(),
  simUnits: z.array(SimUnitSchema),
  kernels: z.record(z.string(), z.string()), // kernelId -> WASM/base64
  scenes: z.record(z.string(), z.string()), // sceneId -> glTF/JSON
  teachingContent: z.object({
    scripts: z.record(z.string(), TeachingScriptSchema),
    questions: z.record(z.string(), z.array(QuestionSchema)),
    textbookRefs: z.array(TextbookRefSchema),
  }),
  assets: z.record(z.string(), z.string()), // base64 encoded
  metadata: z.object({
    platformVersion: z.string(),
    subjects: z.array(SubjectSchema),
    grades: z.array(GradeSchema),
    totalSimUnits: z.number().int().nonnegative(),
  }),
});

export const OfflineBundleManifestSchema = z.object({
  bundleId: z.string().uuid(),
  name: z.string().min(1),
  description: z.string().min(1),
  version: z.string().min(1),
  size: z.number().int().positive(),
  checksum: z.string().length(64), // SHA256 hex
  subjects: z.array(SubjectSchema),
  grades: z.array(GradeSchema),
  simUnitCount: z.number().int().nonnegative(),
  createdAt: z.string().datetime(),
});

// ============================================================================
// API 请求/响应 Schema
// ============================================================================

export const PaginationSchema = z.object({
  page: z.number().int().positive().default(1),
  pageSize: z.number().int().positive().max(100).default(20),
});

export const ApiResponseSchema = <T extends z.ZodTypeAny>(dataSchema: T) =>
  z.object({
    success: z.boolean(),
    data: dataSchema.optional(),
    error: z
      .object({
        code: z.string(),
        message: z.string(),
        details: z.unknown().optional(),
      })
      .optional(),
    meta: z
      .object({
        timestamp: z.string().datetime(),
        requestId: z.string().uuid(),
      })
      .optional(),
  });

export const LoginRequestSchema = z.object({
  username: z.string().min(3).max(50),
  password: z.string().min(8).max(128),
});

export const RegisterRequestSchema = z.object({
  username: z
    .string()
    .min(3)
    .max(50)
    .regex(/^[a-zA-Z0-9_]+$/),
  email: z.string().email(),
  password: z.string().min(8).max(128),
  role: z.enum(['teacher', 'student']),
  name: z.string().min(1).max(100),
  subject: SubjectSchema.optional(),
  grade: GradeSchema.optional(),
});

export const CreateCoursewareRequestSchema = z.object({
  simUnitId: z.string().min(1),
  title: z.string().min(1).max(200),
  description: z.string().max(2000),
  tags: z.array(z.string()).max(10).default([]),
});

export const CreateRoomRequestSchema = z.object({
  simUnitId: z.string().min(1),
  studentId: z.string().optional(), // 1对1指定学生
});

export const UpdateParamsRequestSchema = z.object({
  params: z.record(z.string(), z.number()),
});

export const SubmitAnswerRequestSchema = z.object({
  questionId: z.string().uuid(),
  answer: z.unknown(),
});

export const ExportOfflineBundleRequestSchema = z.object({
  subject: SubjectSchema.optional(),
  grade: GradeSchema.optional(),
  simUnitIds: z.array(z.string()).optional(),
});

// ============================================================================
// 导出所有 Schema
// ============================================================================

export const Schemas = {
  Subject: SubjectSchema,
  Grade: GradeSchema,
  Semester: SemesterSchema,
  Publisher: PublisherSchema,
  TextbookRef: TextbookRefSchema,
  SimParam: SimParamSchema,
  SimObservable: SimObservableSchema,
  SimUnit: SimUnitSchema,
  SimKernelInput: SimKernelInputSchema,
  SimKernelOutput: SimKernelOutputSchema,
  CameraState: CameraStateSchema,
  Annotation: AnnotationSchema,
  SyncMessage: SyncMessageSchema,
  Question: QuestionSchema,
  StudentAnswer: StudentAnswerSchema,
  TeachingScript: TeachingScriptSchema,
  TeachingScriptStep: TeachingScriptStepSchema,
  RoomState: RoomStateSchema,
  CoursewareMeta: CoursewareMetaSchema,
  OfflineBundle: OfflineBundleSchema,
  OfflineBundleManifest: OfflineBundleManifestSchema,
  Pagination: PaginationSchema,
  LoginRequest: LoginRequestSchema,
  RegisterRequest: RegisterRequestSchema,
  CreateCoursewareRequest: CreateCoursewareRequestSchema,
  CreateRoomRequest: CreateRoomRequestSchema,
  UpdateParamsRequest: UpdateParamsRequestSchema,
  SubmitAnswerRequest: SubmitAnswerRequestSchema,
  ExportOfflineBundleRequest: ExportOfflineBundleRequestSchema,
} as const;

export type SchemaKeys = keyof typeof Schemas;
