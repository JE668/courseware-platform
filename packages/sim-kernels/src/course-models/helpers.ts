/** 单课件模型通用工具 */

export function num(value: unknown, fallback = 0): number {
  const n = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(n) ? n : fallback;
}

export function param(params: Record<string, number>, key: string, fallback = 0): number {
  return num(params?.[key], fallback);
}

/** 开关型参数（0/1） */
export function flag(params: Record<string, number>, key: string): boolean {
  return param(params, key) >= 0.5;
}

export function clamp(value: number, min: number, max: number): number {
  return value < min ? min : value > max ? max : value;
}

/** 一维线性插值（xs 必须递增） */
export function interp(xs: number[], ys: number[], x: number): number {
  if (xs.length === 0) return 0;
  if (xs.length === 1) return ys[0];
  if (x <= xs[0]) return ys[0];
  if (x >= xs[xs.length - 1]) return ys[ys.length - 1];
  for (let i = 1; i < xs.length; i++) {
    if (x <= xs[i]) {
      const span = xs[i] - xs[i - 1];
      if (span === 0) return ys[i];
      const t = (x - xs[i - 1]) / span;
      return ys[i - 1] + t * (ys[i] - ys[i - 1]);
    }
  }
  return ys[ys.length - 1];
}

/** 定点小数位四舍五入 */
export function round(value: number, precision = 2): number {
  if (!Number.isFinite(value)) return 0;
  const f = Math.pow(10, Math.max(0, Math.min(10, precision)));
  return Math.round(value * f) / f;
}

/** 生成一条带公式说明的 warning */
export function formulaWarning(label: string, formula: string, note?: string): string {
  return note ? `${label}：按 ${formula} 计算（${note}）` : `${label}：按 ${formula} 计算`;
}
