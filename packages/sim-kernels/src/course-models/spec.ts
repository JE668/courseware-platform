/**
 * 单课件「公式规格」（Course Spec）
 * ---------------------------------------------------------------------------
 * 每个铜匠课件把教材公式写在 steps[].eq（公式原文）与 steps[].eqCal（标定常数原文）里。
 * 本层把一个课件的表达能力声明成一份数据：
 *   - constants：标定常数（来自 eqCal 原文）；
 *   - tables：查表数据（如槽码个数 → 拉力）；
 *   - observables：观测量 → 表达式（表达式可引用参数、常量、查表、其它观测量）；
 *   - events：阈值事件（如考核达标）。
 *
 * 表达式语法见 ./expr.ts。观测量表达式返回字符串时表示「状态 / 颜色 / 阶段」
 * 这类文本观测量。
 */

export interface CourseSpec {
  /** 课件 slug，与 knowledge-points/<slug>/ 对应 */
  id: string;
  /** 课件标题 */
  title: string;
  /** 标定常数，键名用大写或下划线，来源 eqCal */
  constants?: Record<string, number>;
  /** 查表数据，索引从 0 开始 */
  tables?: Record<string, number[]>;
  /**
   * 观测量表达式表：
   *   key      观测量 key（必须出现在 observableSchema 中）
   *   expr     表达式；可用参数 key、常量名、table[expr]、其它观测量 key、time
   *   label    覆盖观测量标签
   *   unit     覆盖观测量单位
   *   desc     覆盖观测量说明
   *   formula  观测量公式说明（教材原文口径）
   *   precision 小数位
   */
  observables: Record<string, {
    expr: string;
    label?: string;
    unit?: string;
    desc?: string;
    formula?: string;
    precision?: number;
  }>;
  /** 阈值事件：expr 求值达到 threshold 时触发 */
  events?: Array<{
    key: string;
    expr: string;
    threshold: number;
    type: 'critical' | 'phase_change' | 'threshold' | 'custom';
    message: string;
    /** 大于等于阈值为达标（默认 true），小于为达标时设 false */
    gte?: boolean;
  }>;
  /** 额外警告文案 */
  warnings?: string[];
}
