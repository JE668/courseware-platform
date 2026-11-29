/**
 * 地理学科仿真内核
 * 来源：铜匠实验室 model/geography
 */

import { SimKernel } from '@courseware/core';
import { plateTectonicsKernel } from '@courseware/core/sim-core';
import { carbon_stepKernel } from './carbon-step';
import { circulation_stepKernel } from './circulation-step';
import { currents_stepKernel } from './currents-step';
import { earth_motion_stepKernel } from './earth-motion-step';
import { enso_stepKernel } from './enso-step';
import { heating_stepKernel } from './heating-step';
import { karst_stepKernel } from './karst-step';
import { insolation_stepKernel } from './insolation-step';
import { river_stepKernel } from './river-step';
import { soil_stepKernel } from './soil-step';
import { tectonic_stepKernel } from './tectonic-step';
import { thermal_stepKernel } from './thermal-step';
import { water_cycle_stepKernel } from './water-cycle-step';
import { wind_stepKernel } from './wind-step';

// 地理内核注册表
export const geographyKernels: SimKernel[] = [
  plateTectonicsKernel,
    carbon_stepKernel,
    circulation_stepKernel,
    currents_stepKernel,
    earth_motion_stepKernel,
    enso_stepKernel,
    heating_stepKernel,
    karst_stepKernel,
    insolation_stepKernel,
    river_stepKernel,
    soil_stepKernel,
    tectonic_stepKernel,
    thermal_stepKernel,
    water_cycle_stepKernel,
    wind_stepKernel,
];

export const geographyKernelsById = new Map(geographyKernels.map(k => [k.id, k]));

export function getGeographyKernel(id: string): SimKernel | undefined {
  return geographyKernelsById.get(id);
}

export function listGeographyKernels(): SimKernel[] {
  return [...geographyKernels];
}
