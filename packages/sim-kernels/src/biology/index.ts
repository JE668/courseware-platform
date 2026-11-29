/**
 * 生物学科仿真内核
 * 来源：铜匠实验室 model/biology
 */

import { SimKernel } from '@courseware/core';
import { dnaReplicationKernel } from '@courseware/core/sim-core';
import { enzyme_stepKernel } from './enzyme-step';
import { impulse_stepKernel } from './impulse-step';
import { mitosis_stepKernel } from './mitosis-step';
import { plasmolysis_stepKernel } from './plasmolysis-step';
import { transport_stepKernel } from './transport-step';

// 生物内核注册表
export const biologyKernels: SimKernel[] = [
  dnaReplicationKernel,
    enzyme_stepKernel,
    impulse_stepKernel,
    mitosis_stepKernel,
    plasmolysis_stepKernel,
    transport_stepKernel,
];

export const biologyKernelsById = new Map(biologyKernels.map(k => [k.id, k]));

export function getBiologyKernel(id: string): SimKernel | undefined {
  return biologyKernelsById.get(id);
}

export function listBiologyKernels(): SimKernel[] {
  return [...biologyKernels];
}
