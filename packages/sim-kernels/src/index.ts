/**
 * @courseware/sim-kernels - 仿真内核统一导出
 */

export * from '@courseware/sim-kernels/physics';
export * from '@courseware/sim-kernels/chemistry';
export * from '@courseware/sim-kernels/biology';
export * from '@courseware/sim-kernels/geography';
export type { SimKernel } from '@courseware/core/types';

// 所有内核统一注册表 - 从数组构建 Map
import { physicsKernels } from '@courseware/sim-kernels/physics';
import { chemistryKernels } from '@courseware/sim-kernels/chemistry';
import { biologyKernels } from '@courseware/sim-kernels/biology';
import { geographyKernels } from '@courseware/sim-kernels/geography';
import type { SimKernel } from '@courseware/core/types';

export const allKernelsById = new Map<string, SimKernel>();
physicsKernels.forEach(k => allKernelsById.set(k.id, k));
chemistryKernels.forEach(k => allKernelsById.set(k.id, k));
biologyKernels.forEach(k => allKernelsById.set(k.id, k));
geographyKernels.forEach(k => allKernelsById.set(k.id, k));

export function getKernel(id: string): SimKernel | undefined {
  return allKernelsById.get(id);
}

export const createKernel = getKernel;

export function listAllKernels(): SimKernel[] {
  return [...allKernelsById.values()];
}

export function listKernelsBySubject(subject: string): SimKernel[] {
  switch (subject) {
    case 'physics': return physicsKernels;
    case 'chemistry': return chemistryKernels;
    case 'biology': return biologyKernels;
    case 'geography': return geographyKernels;
    default: return [];
  }
}
