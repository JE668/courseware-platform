/**
 * 课件规格 · ball-stick-step（搭建球棍模型认识有机化合物分子结构）
 * ---------------------------------------------------------------------------
 * 教材：人教版(2019)·普通高中教科书·化学 必修第二册 第七章 实验活动8（球棍模型与有机化合物结构）
 * 公式原文（铜匠 steps[].eq）：
 *   CₙH₂ₙ₊₂（链状烷烃）
 *   CH₄ · 109°28′
 *   CH₂Cl₂ · 只有一种结构
 *   σ 键可绕键轴旋转
 *   CₙH₂ₙ₊₂ · 同系物相差 CH₂
 *   C₄H₁₀ 有两种结构
 *   C₂H₄ 平面 · C₂H₂ 直线
 *   C₆H₆ · 平面正六边形 · 120°
 * 标定原文（steps[].eqCal）：碳 4 个键 · 氢 1 个键；正四面体 · 碳在中心；正四面体 4 个顶点等价；
 *   单键转得动 · 双键三键转不动；每个碳仍是四面体；骨架不同；双键、三键都转不动；
 *   6 个碳碳键完全等同 · 139 pm；丁烷位 + 骨架换到异丁烷。
 */

import type { CourseSpec } from '../../spec';

export const ballStickStepSpec: CourseSpec = {
  id: 'ball-stick-step',
  title: '搭建球棍模型认识有机化合物分子结构',
  constants: {
    /** 正四面体键角 109°28′ = 109.47°（eqCal「正四面体 · 碳在中心」） */
    ANG_TETRAHEDRAL: 109.47,
    /** sp² 碳（乙烯、苯）键角 120° */
    ANG_SP2: 120,
    /** sp 碳（乙炔）键角 180° */
    ANG_SP: 180,
  },
  tables: {
    /** 当前分子（mol 索引）→ 分子中的原子个数：CH₄ 5 · C₂H₆ 8 · C₃H₈ 11 · C₄H₁₀ 14 · C₂H₄ 6 · C₂H₂ 4 · C₆H₆ 12 */
    MOL_NA: [5, 8, 11, 14, 6, 4, 12],
    /** 当前分子（mol 索引）→ 键角（°）：甲烷/乙烷/丙烷/丁烷 109°28′、乙烯 120°、乙炔 180°、苯 120° */
    MOL_ANG: [109.47, 109.47, 109.47, 109.47, 120, 180, 120],
    /** 当前分子（mol 索引）→ C—C 键长（pm）：单键 154、C=C 133、C≡C 120、苯 139；甲烷无 C—C 键记 0 */
    MOL_LCC: [0, 154, 154, 154, 133, 120, 139],
  },
  observables: {
    ang: {
      expr: 'MOL_ANG[mol]',
      label: '键角',
      unit: '°',
      desc: '主观测量：键角',
      formula: 'CH₄ · 109°28′；C₂H₄ 平面 · C₂H₂ 直线；C₆H₆ · 平面正六边形 · 120°',
      precision: 3,
    },
    na: {
      expr: 'MOL_NA[mol]',
      label: '原子数',
      unit: '个',
      desc: '测量口径：个数',
      formula: 'CₙH₂ₙ₊₂（链状烷烃）；同系物相差 CH₂',
      precision: 3,
    },
    lcc: {
      expr: 'MOL_LCC[mol]',
      label: '碳碳键长',
      unit: 'pm',
      desc: '测量口径：教材值（甲烷、二氯甲烷没有 C—C 键，记 0）',
      formula: 'C—C 154 pm · C=C 133 pm · C≡C 120 pm · 苯 139 pm（6 个碳碳键完全等同）',
      precision: 3,
    },
    form: {
      expr:
        "cl==1 ? 'CH₂Cl₂' : (mol==0 ? 'CH₄' : (mol==1 ? 'C₂H₆' : (mol==2 ? 'C₃H₈' : (mol==3 ? 'C₄H₁₀' : (mol==4 ? 'C₂H₄' : (mol==5 ? 'C₂H₂' : 'C₆H₆'))))))",
      label: '分子式',
      unit: '',
      desc: '测量口径：按事实表（支链异丁烷与正丁烷分子式相同，都是 C₄H₁₀）',
      formula: 'CₙH₂ₙ₊₂（链状烷烃）；CH₂Cl₂ · 只有一种结构；C₄H₁₀ 有两种结构',
      precision: 3,
    },
  },
  events: [
    {
      key: 'isomer',
      expr: 'mol==3 ? (branch==1 ? 1 : 0) : 0',
      threshold: 1,
      type: 'phase_change',
      message: '正丁烷是直链、异丁烷带支链：分子式都是 C₄H₁₀，碳骨架不同，互为同分异构体',
    },
    {
      key: 'ethaneRotation',
      expr: 'mol==1 ? (rot>0 ? 1 : 0) : 0',
      threshold: 1,
      type: 'custom',
      message: 'C—C 单键可以绕键轴自由旋转，转出的只是同一分子的不同构象，不算同分异构',
    },
    {
      key: 'rigidBond',
      expr: 'mol==4 ? (rot>0 ? 1 : 0) : (mol==5 ? (rot>0 ? 1 : 0) : 0)',
      threshold: 1,
      type: 'critical',
      message: '双键、三键都转不动：乙烯 6 个原子被锁在同一平面（120°），乙炔 4 个原子被锁成一条直线（180°）',
    },
    {
      key: 'spaceFill',
      expr: 'fill==1 ? 1 : 0',
      threshold: 1,
      type: 'custom',
      message: '切到空间填充模型，对照教材图 7-5：5 个原子怎么也摊不平',
    },
  ],
  warnings: [
    '本课用「当前分子 mol」索引教材事实表：0 甲烷、1 乙烷、2 丙烷、3 正丁烷（branch=1 为异丁烷）、4 乙烯、5 乙炔、6 苯',
    'cl=1 时把甲烷的两个氢换成氯，得到 CH₂Cl₂：正四面体 4 个顶点完全等价，只有一种结构',
    '键长按教材值取 pm；甲烷与二氯甲烷没有 C—C 键，碳碳键长记 0',
  ],
};
