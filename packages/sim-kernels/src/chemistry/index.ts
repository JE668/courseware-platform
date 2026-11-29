/**
 * 化学学科仿真内核
 * 来源：铜匠实验室 model/chemistry
 */

import { SimKernel } from '@courseware/core';
import { kineticsKernel } from '@courseware/core/sim-core';
import { ammonia_stepKernel } from './ammonia-step';
import { ball_stick_stepKernel } from './ball-stick-step';
import { blast_furnace_stepKernel } from './blast-furnace-step';
import { bromine_stepKernel } from './bromine-step';
import { cement_stepKernel } from './cement-step';
import { chlor_alkali_stepKernel } from './chlor-alkali-step';
import { chlorine_stepKernel } from './chlorine-step';
import { coal_gas_stepKernel } from './coal-gas-step';
import { conductivity_stepKernel } from './conductivity-step';
import { corrosion_stepKernel } from './corrosion-step';
import { electrolysis_stepKernel } from './electrolysis-step';
import { equilibrium_stepKernel } from './equilibrium-step';
import { flame_stepKernel } from './flame-step';
import { galvanic_stepKernel } from './galvanic-step';
import { haber_stepKernel } from './haber-step';
import { hou_soda_stepKernel } from './hou-soda-step';
import { hydrolysis_stepKernel } from './hydrolysis-step';
import { iron_stepKernel } from './iron-step';
import { nitric_lab_stepKernel } from './nitric-lab-step';
import { sodium_stepKernel } from './sodium-step';
import { sulfur_stepKernel } from './sulfur-step';
import { sulfuric_stepKernel } from './sulfuric-step';

// 化学内核注册表
export const chemistryKernels: SimKernel[] = [
  kineticsKernel,
    ammonia_stepKernel,
    ball_stick_stepKernel,
    blast_furnace_stepKernel,
    bromine_stepKernel,
    cement_stepKernel,
    chlor_alkali_stepKernel,
    chlorine_stepKernel,
    coal_gas_stepKernel,
    conductivity_stepKernel,
    corrosion_stepKernel,
    electrolysis_stepKernel,
    equilibrium_stepKernel,
    flame_stepKernel,
    galvanic_stepKernel,
    haber_stepKernel,
    hou_soda_stepKernel,
    hydrolysis_stepKernel,
    iron_stepKernel,
    nitric_lab_stepKernel,
    sodium_stepKernel,
    sulfur_stepKernel,
    sulfuric_stepKernel,
];

export const chemistryKernelsById = new Map(chemistryKernels.map(k => [k.id, k]));

export function getChemistryKernel(id: string): SimKernel | undefined {
  return chemistryKernelsById.get(id);
}

export function listChemistryKernels(): SimKernel[] {
  return [...chemistryKernels];
}
