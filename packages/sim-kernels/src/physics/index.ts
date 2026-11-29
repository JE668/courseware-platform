/**
 * 物理学科仿真内核
 * 来源：铜匠实验室 model/physics
 */

import { SimKernel } from '@courseware/core';
import { convexLensKernel, circuitKernel } from '@courseware/core/sim-core';
import { accel_force_stepKernel } from './accel-force-step';
import { capacitor_stepKernel } from './capacitor-step';
import { centripetal_stepKernel } from './centripetal-step';
import { current_field_stepKernel } from './current-field-step';
import { emf_stepKernel } from './emf-step';
import { energy_stepKernel } from './energy-step';
import { photoelectric_stepKernel } from './photoelectric-step';
import { projectile_stepKernel } from './projectile-step';
import { self_induction_stepKernel } from './self-induction-step';
import { brownian_stepKernel } from './brownian-step';

// 物理内核注册表
export const physicsKernels: SimKernel[] = [
  convexLensKernel,
  circuitKernel,
    accel_force_stepKernel,
    capacitor_stepKernel,
    centripetal_stepKernel,
    current_field_stepKernel,
    emf_stepKernel,
    energy_stepKernel,
    photoelectric_stepKernel,
    projectile_stepKernel,
    self_induction_stepKernel,
    brownian_stepKernel,
];

export const physicsKernelsById = new Map(physicsKernels.map(k => [k.id, k]));

export function getPhysicsKernel(id: string): SimKernel | undefined {
  return physicsKernelsById.get(id);
}

export function listPhysicsKernels(): SimKernel[] {
  return [...physicsKernels];
}

// 预留扩展：更多物理内核
// - 波动/干涉/衍射
// - 电磁感应/法拉第定律
// - 热力学/理想气体
// - 相对论/动能
