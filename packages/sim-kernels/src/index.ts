/**
 * @courseware/sim-kernels - 仿真内核统一导出
 */

export * from '@courseware/sim-kernels/physics';
export * from '@courseware/sim-kernels/chemistry';
export * from '@courseware/sim-kernels/biology';
export * from '@courseware/sim-kernels/geography';
export type { SimKernel } from '@courseware/core/types';

// 所有内核统一注册表
import { physicsKernelsById } from '@courseware/sim-kernels/physics';
import { chemistryKernelsById } from '@courseware/sim-kernels/chemistry';
import { biologyKernelsById } from '@courseware/sim-kernels/biology';
import { geographyKernelsById } from '@courseware/sim-kernels/geography';

export const allKernelsById = new Map([
  ...physicsKernelsById,
  ...chemistryKernelsById,
  ...biologyKernelsById,
  ...geographyKernelsById,
]);

export function getKernel(id: string) {
  return allKernelsById.get(id);
}

export const createKernel = getKernel;

export function listAllKernels() {
  return [...allKernelsById.values()];
}

export function listKernelsBySubject(subject: string) {
  switch (subject) {
    case 'physics': return [...physicsKernelsById.values()];
    case 'chemistry': return [...chemistryKernelsById.values()];
    case 'biology': return [...biologyKernelsById.values()];
    case 'geography': return [...geographyKernelsById.values()];
    default: return [];
  }
}
