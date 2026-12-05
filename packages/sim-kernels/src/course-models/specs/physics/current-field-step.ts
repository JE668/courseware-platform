/**
 * 课件规格 · current-field-step（电流的磁场）
 * ---------------------------------------------------------------------------
 * 教材：人教版物理必修第三册 第十三章第 1 节「磁场 磁感线」印刷页 p.104–108
 * 公式原文：B̂ = Î × r̂（毕奥–萨伐尔定律方向）
 * 公式原文：B ∝ I / r（直导线）
 * 公式原文：B₀ = μ₀ N I /(2R)（单匝圆环圆心）
 * 公式原文：B(z) = B₀/(1+(z/R)²)^{3/2}
 * 公式原文：B内 = μ₀ n I（n = N/L，螺线管内部）
 *
 * 本文件由 scripts/gen-spec-files.ts 从 packages/sim-kernels/src/course-models/cards/physics.json 生成；
 * 修改请改卡片后重新生成。
 */

import type { CourseSpec } from '../../spec';

export const currentFieldStepSpec: CourseSpec = {
  id: "current-field-step",
  title: "电流的磁场",
  constants: {
    MU0: 0.0000012566370614,
    PI: 3.14159265358979,
    EARTH_B: 0.00005,
    N_TURN: 400,
    L_COIL: 0.12,
    R_COIL: 0.05,
  },
  observables: {
    bU: {
      expr: "Nt==0 ? I/r : 1/pow(1+pow((z/100)/R_COIL,2),1.5)",
      label: "磁感应强度 B（相对量）",
      unit: "无量纲",
      desc: "直导线按 B ∝ I/r 归一；螺线管按轴线上 B/B(0) = (1+(z/R)²)^{-3/2}",
      formula: "B ∝ I/r；B(z) = B₀/(1+(z/R)²)^{3/2}",
      precision: 3,
    },
    rel: {
      expr: "Nt==0 ? 2/r : 1/pow(1+pow((z/100)/R_COIL,2),1.5)",
      label: "相对参考点的倍数",
      unit: "无量纲",
      desc: "同一电流下与参考位置（直导线 r = 2.0 cm；螺线管 z = 0）相比的倍数",
      formula: "B/B参考",
      precision: 3,
    },
    relEarth: {
      expr: "(Nt==0 ? MU0*I/(2*PI*(r/100)) : (MU0*(N_TURN/L_COIL)*I)/pow(1+pow((z/100)/R_COIL,2),1.5))/EARTH_B",
      label: "相对地磁场的倍数",
      unit: "无量纲",
      desc: "B 与地磁场（约 50 μT）之比",
      formula: "B直 = μ₀I/(2πr)；B螺线管 = μ₀nI",
      precision: 3,
    },
    dir: {
      expr: "Nt==0 ? (I>=0 ? '右手螺旋：绕导线逆时针（俯视）' : '右手螺旋：绕导线顺时针（俯视）') : (I>=0 ? '管内沿轴正向（右手螺旋）' : '管内沿轴反向（右手螺旋）')",
      label: "磁场方向",
      unit: "无量纲",
      desc: "磁场方向（安培定则）",
      precision: 3,
    },
  },
  warnings: [
    "拓展参数按课件设定：螺线管 400 匝 / L = 12.0 cm / R = 5.0 cm，管口取 z = 6.0 cm",
    "课件标定 B(管口)/B(中心) = 0.51 与理想有限长螺线管公式在 z = 6.0 cm、R = 5.0 cm 下的 0.26 有差异，差异来自课件对「管口」的定义",
  ],
};
