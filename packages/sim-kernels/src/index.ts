/**
 * @courseware/sim-kernels - 仿真内核统一导出
 */

export * from '@courseware/sim-kernels/physics';
export * from '@courseware/sim-kernels/chemistry';
export * from '@courseware/sim-kernels/biology';
export * from '@courseware/sim-kernels/geography';
export * from '@courseware/sim-kernels/math';
export * from '@courseware/sim-kernels/chinese';
export * from '@courseware/sim-kernels/english';
export type { SimKernel } from '@courseware/core/types';

// 所有内核统一注册表 - 从数组构建 Map
import { physicsKernels } from '@courseware/sim-kernels/physics';
import { chemistryKernels } from '@courseware/sim-kernels/chemistry';
import { biologyKernels } from '@courseware/sim-kernels/biology';
import { geographyKernels } from '@courseware/sim-kernels/geography';
import { mathKernels } from '@courseware/sim-kernels/math';
import { chineseKernels } from '@courseware/sim-kernels/chinese';
import { englishKernels } from '@courseware/sim-kernels/english';
import type { SimKernel } from '@courseware/core/types';

export const allKernelsById = new Map<string, SimKernel>();
physicsKernels.forEach(k => allKernelsById.set(k.id, k));
chemistryKernels.forEach(k => allKernelsById.set(k.id, k));
biologyKernels.forEach(k => allKernelsById.set(k.id, k));
geographyKernels.forEach(k => allKernelsById.set(k.id, k));
mathKernels.forEach(k => allKernelsById.set(k.id, k));
chineseKernels.forEach(k => allKernelsById.set(k.id, k));
englishKernels.forEach(k => allKernelsById.set(k.id, k));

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
    case 'math': return mathKernels;
    case 'chinese': return chineseKernels;
    case 'english': return englishKernels;
    default: return [];
  }
}
