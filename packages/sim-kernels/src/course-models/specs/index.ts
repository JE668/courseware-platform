/**
 * 课件规格注册表（由 scripts/gen-course-spec-registry.ts 自动生成，请勿手工编辑）
 */

import type { CourseSpec } from '../spec';

import { accelForceStepSpec } from './physics/accel-force-step';
import { ammoniaStepSpec } from './chemistry/ammonia-step';
import { attributiveClauseSpec } from './english/attributive-clause';
import { ballStickStepSpec } from './chemistry/ball-stick-step';
import { blastFurnaceStepSpec } from './chemistry/blast-furnace-step';
import { bromineStepSpec } from './chemistry/bromine-step';
import { brownianStepSpec } from './physics/brownian-step';
import { capacitorStepSpec } from './physics/capacitor-step';
import { carbonStepSpec } from './geography/carbon-step';
import { cementStepSpec } from './chemistry/cement-step';
import { centripetalStepSpec } from './physics/centripetal-step';
import { chlorAlkaliStepSpec } from './chemistry/chlor-alkali-step';
import { chlorineStepSpec } from './chemistry/chlorine-step';
import { cipaiDingfengboSpec } from './chinese/cipai-dingfengbo';
import { circulationStepSpec } from './geography/circulation-step';
import { coalGasStepSpec } from './chemistry/coal-gas-step';
import { conductivityStepSpec } from './chemistry/conductivity-step';
import { corrosionStepSpec } from './chemistry/corrosion-step';
import { currentFieldStepSpec } from './physics/current-field-step';
import { currentsStepSpec } from './geography/currents-step';
import { earthMotionStepSpec } from './geography/earth-motion-step';
import { electrolysisStepSpec } from './chemistry/electrolysis-step';
import { emfStepSpec } from './physics/emf-step';
import { energyStepSpec } from './physics/energy-step';
import { ensoStepSpec } from './geography/enso-step';
import { enzymeStepSpec } from './biology/enzyme-step';
import { equilibriumStepSpec } from './chemistry/equilibrium-step';
import { exponentialGrowthSpec } from './math/exponential-growth';
import { flameStepSpec } from './chemistry/flame-step';
import { galvanicStepSpec } from './chemistry/galvanic-step';
import { haberStepSpec } from './chemistry/haber-step';
import { heatingStepSpec } from './geography/heating-step';
import { hongloumengWangxifengSpec } from './chinese/hongloumeng-wangxifeng';
import { houSodaStepSpec } from './chemistry/hou-soda-step';
import { hydrolysisStepSpec } from './chemistry/hydrolysis-step';
import { ifClauseConditionalsSpec } from './english/if-clause-conditionals';
import { impulseStepSpec } from './biology/impulse-step';
import { insolationStepSpec } from './geography/insolation-step';
import { ironStepSpec } from './chemistry/iron-step';
import { jingyeSiSpec } from './chinese/jingye-si';
import { karstStepSpec } from './geography/karst-step';
import { kongYiJiCharacterSpec } from './chinese/kong-yi-ji-character';
import { linearFunctionSpec } from './math/linear-function';
import { linkingVerbsSpec } from './english/linking-verbs';
import { mitosisStepSpec } from './biology/mitosis-step';
import { nitricLabStepSpec } from './chemistry/nitric-lab-step';
import { passiveVoiceSpec } from './english/passive-voice';
import { photoelectricStepSpec } from './physics/photoelectric-step';
import { plasmolysisStepSpec } from './biology/plasmolysis-step';
import { presentPerfectTenseSpec } from './english/present-perfect-tense';
import { projectileStepSpec } from './physics/projectile-step';
import { pythagoreanTheoremSpec } from './math/pythagorean-theorem';
import { quadraticFunctionGraphSpec } from './math/quadratic-function-graph';
import { rateStepSpec } from './chemistry/rate-step';
import { riverStepSpec } from './geography/river-step';
import { selfInductionStepSpec } from './physics/self-induction-step';
import { sineCurveSpec } from './math/sine-curve';
import { smeltingStepSpec } from './chemistry/smelting-step';
import { sodiumStepSpec } from './chemistry/sodium-step';
import { soilStepSpec } from './geography/soil-step';
import { solidEulerFormulaSpec } from './math/solid-euler-formula';
import { sulfurStepSpec } from './chemistry/sulfur-step';
import { sulfuricStepSpec } from './chemistry/sulfuric-step';
import { tectonicStepSpec } from './geography/tectonic-step';
import { thermalStepSpec } from './geography/thermal-step';
import { titrationStepSpec } from './chemistry/titration-step';
import { transportStepSpec } from './biology/transport-step';
import { waterCycleStepSpec } from './geography/water-cycle-step';
import { wenyanXuTechniqueSpec } from './chinese/wenyan-xu-technique';
import { windStepSpec } from './geography/wind-step';
import { wordFormationPrefixSpec } from './english/word-formation-prefix';
import { yueyangLouStructureSpec } from './chinese/yueyang-lou-structure';

/** slug → 课件公式规格 */
export const COURSE_SPECS: Record<string, CourseSpec> = {
  'accel-force-step': accelForceStepSpec,
  'ammonia-step': ammoniaStepSpec,
  'attributive-clause': attributiveClauseSpec,
  'ball-stick-step': ballStickStepSpec,
  'blast-furnace-step': blastFurnaceStepSpec,
  'bromine-step': bromineStepSpec,
  'brownian-step': brownianStepSpec,
  'capacitor-step': capacitorStepSpec,
  'carbon-step': carbonStepSpec,
  'cement-step': cementStepSpec,
  'centripetal-step': centripetalStepSpec,
  'chlor-alkali-step': chlorAlkaliStepSpec,
  'chlorine-step': chlorineStepSpec,
  'cipai-dingfengbo': cipaiDingfengboSpec,
  'circulation-step': circulationStepSpec,
  'coal-gas-step': coalGasStepSpec,
  'conductivity-step': conductivityStepSpec,
  'corrosion-step': corrosionStepSpec,
  'current-field-step': currentFieldStepSpec,
  'currents-step': currentsStepSpec,
  'earth-motion-step': earthMotionStepSpec,
  'electrolysis-step': electrolysisStepSpec,
  'emf-step': emfStepSpec,
  'energy-step': energyStepSpec,
  'enso-step': ensoStepSpec,
  'enzyme-step': enzymeStepSpec,
  'equilibrium-step': equilibriumStepSpec,
  'exponential-growth': exponentialGrowthSpec,
  'flame-step': flameStepSpec,
  'galvanic-step': galvanicStepSpec,
  'haber-step': haberStepSpec,
  'heating-step': heatingStepSpec,
  'hongloumeng-wangxifeng': hongloumengWangxifengSpec,
  'hou-soda-step': houSodaStepSpec,
  'hydrolysis-step': hydrolysisStepSpec,
  'if-clause-conditionals': ifClauseConditionalsSpec,
  'impulse-step': impulseStepSpec,
  'insolation-step': insolationStepSpec,
  'iron-step': ironStepSpec,
  'jingye-si': jingyeSiSpec,
  'karst-step': karstStepSpec,
  'kong-yi-ji-character': kongYiJiCharacterSpec,
  'linear-function': linearFunctionSpec,
  'linking-verbs': linkingVerbsSpec,
  'mitosis-step': mitosisStepSpec,
  'nitric-lab-step': nitricLabStepSpec,
  'passive-voice': passiveVoiceSpec,
  'photoelectric-step': photoelectricStepSpec,
  'plasmolysis-step': plasmolysisStepSpec,
  'present-perfect-tense': presentPerfectTenseSpec,
  'projectile-step': projectileStepSpec,
  'pythagorean-theorem': pythagoreanTheoremSpec,
  'quadratic-function-graph': quadraticFunctionGraphSpec,
  'rate-step': rateStepSpec,
  'river-step': riverStepSpec,
  'self-induction-step': selfInductionStepSpec,
  'sine-curve': sineCurveSpec,
  'smelting-step': smeltingStepSpec,
  'sodium-step': sodiumStepSpec,
  'soil-step': soilStepSpec,
  'solid-euler-formula': solidEulerFormulaSpec,
  'sulfur-step': sulfurStepSpec,
  'sulfuric-step': sulfuricStepSpec,
  'tectonic-step': tectonicStepSpec,
  'thermal-step': thermalStepSpec,
  'titration-step': titrationStepSpec,
  'transport-step': transportStepSpec,
  'water-cycle-step': waterCycleStepSpec,
  'wenyan-xu-technique': wenyanXuTechniqueSpec,
  'wind-step': windStepSpec,
  'word-formation-prefix': wordFormationPrefixSpec,
  'yueyang-lou-structure': yueyangLouStructureSpec,
};

/** 按 slug 取课件规格；未实现的课件返回 undefined，由内核回退到通用近似模型。 */
export function getCourseSpec(slug: string): CourseSpec | undefined {
  return COURSE_SPECS[slug];
}

export const COURSE_SPEC_COUNT = 72;