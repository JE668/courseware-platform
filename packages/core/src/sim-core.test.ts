import {
  circuitKernel,
  convexLensKernel,
  dnaReplicationKernel,
  kineticsKernel,
  plateTectonicsKernel,
} from '@courseware/core/sim-core';
import type { SimKernelInput, SimObservable, SimParam } from '@courseware/core/types';
import { describe, expect, it } from 'vitest';

describe('SimCore Kernels', () => {
  describe('convexLensKernel', () => {
    it('should have correct metadata', () => {
      expect(convexLensKernel.id).toBe('convex-lens');
      expect(convexLensKernel.subject).toBe('physics');
      expect(convexLensKernel.grade).toBe(10);
      expect(convexLensKernel.semester).toBe(1);
    });

    it('should have required parameters', () => {
      const paramKeys = convexLensKernel.paramSchema.map((p: SimParam) => p.key);
      expect(paramKeys).toContain('f');
      expect(paramKeys).toContain('u');
    });

    it('should have observables', () => {
      const obsKeys = convexLensKernel.observableSchema.map((o: SimObservable) => o.key);
      expect(obsKeys).toContain('imageDistance');
      expect(obsKeys).toContain('magnification');
      expect(obsKeys).toContain('imageType');
    });

    it('solve should return correct image distance for real image', () => {
      const input: SimKernelInput = { params: { f: 15, u: 30 } };
      const result = convexLensKernel.solve(input);
      expect(result.observables.imageDistance).toBeCloseTo(30, 1);
      expect(result.observables.magnification).toBeCloseTo(-1, 1);
      expect(result.observables.imageType).toBe('实像');
    });

    it('solve should return correct image distance for virtual image', () => {
      const input: SimKernelInput = { params: { f: 15, u: 10 } };
      const result = convexLensKernel.solve(input);
      expect(result.observables.imageDistance).toBeCloseTo(-30, 1);
      expect(result.observables.magnification).toBeCloseTo(3, 1);
      expect(result.observables.imageType).toBe('虚像');
    });

    it('step should return observables at time t', () => {
      const input: SimKernelInput = { params: { f: 15, u: 30 }, time: 0 };
      const result = convexLensKernel.step?.(input);
      expect(result).toHaveProperty('observables.imageDistance');
      expect(result).toHaveProperty('observables.magnification');
    });

    it('reset should return default params', () => {
      const defaults = convexLensKernel.reset?.();
      expect(defaults).toHaveProperty('f');
      expect(defaults).toHaveProperty('u');
    });

    it('validate should return empty array for valid params', () => {
      const errors = convexLensKernel.validate?.({ f: 15, u: 30 });
      expect(errors).toEqual([]);
    });

    it('validate should return errors for invalid params', () => {
      const errors = convexLensKernel.validate?.({ f: 0, u: 30 });
      expect(errors).toContain('Parameter f must be between 5 and 50');
    });
  });

  describe('circuitKernel', () => {
    it('should have correct metadata', () => {
      expect(circuitKernel.id).toBe('circuit');
      expect(circuitKernel.subject).toBe('physics');
      expect(circuitKernel.grade).toBe(10);
      expect(circuitKernel.semester).toBe(1);
    });

    it('should have required parameters', () => {
      const paramKeys = circuitKernel.paramSchema.map((p: SimParam) => p.key);
      expect(paramKeys).toContain('voltage');
      expect(paramKeys).toContain('r1');
      expect(paramKeys).toContain('r2');
      expect(paramKeys).toContain('connection');
    });

    it('solve should calculate series circuit correctly', () => {
      const input: SimKernelInput = { params: { voltage: 12, r1: 4, r2: 6, connection: 0 } };
      const result = circuitKernel.solve(input);
      expect(result.observables.totalR).toBe(10);
      expect(result.observables.current).toBe(1.2);
    });

    it('solve should calculate parallel circuit correctly', () => {
      const input: SimKernelInput = { params: { voltage: 12, r1: 4, r2: 6, connection: 1 } };
      const result = circuitKernel.solve(input);
      expect(result.observables.totalR).toBeCloseTo(2.4, 1);
      expect(result.observables.current).toBe(5);
    });

    it('step should return observables', () => {
      const input: SimKernelInput = {
        params: { voltage: 12, r1: 4, r2: 6, connection: 0 },
        time: 0,
      };
      const result = circuitKernel.step?.(input);
      expect(result).toHaveProperty('observables.totalR');
      expect(result).toHaveProperty('observables.current');
    });

    it('reset should return defaults', () => {
      const defaults = circuitKernel.reset?.();
      expect(defaults).toHaveProperty('voltage');
      expect(defaults).toHaveProperty('r1');
      expect(defaults).toHaveProperty('r2');
      expect(defaults).toHaveProperty('connection');
    });

    it('validate should work', () => {
      const errors = circuitKernel.validate?.({ voltage: 12, r1: 4, r2: 6, connection: 0 });
      expect(errors).toEqual([]);
    });
  });

  describe('kineticsKernel', () => {
    it('should have correct metadata', () => {
      expect(kineticsKernel.id).toBe('kinetics');
      expect(kineticsKernel.subject).toBe('chemistry');
      expect(kineticsKernel.grade).toBe(11);
      expect(kineticsKernel.semester).toBe(2);
    });

    it('should have required parameters', () => {
      const paramKeys = kineticsKernel.paramSchema.map((p: SimParam) => p.key);
      expect(paramKeys).toContain('k0');
      expect(paramKeys).toContain('ea');
      expect(paramKeys).toContain('temp');
      expect(paramKeys).toContain('c0');
      expect(paramKeys).toContain('time');
    });

    it('solve should calculate first-order kinetics correctly', () => {
      const input: SimKernelInput = { params: { k0: 1e13, ea: 75, temp: 298, c0: 1.0, time: 10 } };
      const result = kineticsKernel.solve(input);
      expect(result.observables.k).toBeGreaterThan(0);
      expect(result.observables.halfLife).toBeGreaterThan(0);
      expect(result.observables.concentration).toBeLessThan(1.0);
    });

    it('step should return observables at time t', () => {
      const input: SimKernelInput = {
        params: { k0: 1e13, ea: 75, temp: 298, c0: 1.0, time: 100 },
        time: 5,
      };
      const result = kineticsKernel.step?.(input);
      expect(result).toHaveProperty('observables.concentration');
      expect(result).toHaveProperty('observables.halfLife');
    });

    it('reset should return defaults', () => {
      const defaults = kineticsKernel.reset?.();
      expect(defaults).toHaveProperty('k0');
      expect(defaults).toHaveProperty('ea');
    });

    it('validate should work', () => {
      const errors = kineticsKernel.validate?.({ k0: 1e13, ea: 75, temp: 298, c0: 1, time: 100 });
      expect(errors).toEqual([]);
    });
  });

  describe('dnaReplicationKernel', () => {
    it('should have correct metadata', () => {
      expect(dnaReplicationKernel.id).toBe('dna-replication');
      expect(dnaReplicationKernel.subject).toBe('biology');
      expect(dnaReplicationKernel.grade).toBe(11);
      expect(dnaReplicationKernel.semester).toBe(1);
    });

    it('should have required parameters', () => {
      const paramKeys = dnaReplicationKernel.paramSchema.map((p: SimParam) => p.key);
      expect(paramKeys).toContain('templateLength');
      expect(paramKeys).toContain('speed');
    });

    it('solve should replicate DNA correctly', () => {
      const input: SimKernelInput = { params: { templateLength: 20, speed: 10 } };
      const result = dnaReplicationKernel.solve(input);
      expect(result.observables.replicationTime).toBe(2);
      expect(result.observables.basePairs).toBe(20);
      expect(result.observables.progress).toBe(100);
    });

    it('step should return observables', () => {
      const input: SimKernelInput = { params: { templateLength: 20, speed: 10 }, time: 50 };
      const result = dnaReplicationKernel.step?.(input);
      expect(result).toHaveProperty('observables.replicationTime');
      expect(result).toHaveProperty('observables.progress');
    });

    it('reset should return defaults', () => {
      const defaults = dnaReplicationKernel.reset?.();
      expect(defaults).toHaveProperty('templateLength');
      expect(defaults).toHaveProperty('speed');
    });

    it('validate should work', () => {
      const errors = dnaReplicationKernel.validate?.({ templateLength: 20, speed: 10 });
      expect(errors).toEqual([]);
    });
  });

  describe('plateTectonicsKernel', () => {
    it('should have correct metadata', () => {
      expect(plateTectonicsKernel.id).toBe('plate-tectonics');
      expect(plateTectonicsKernel.subject).toBe('geography');
      expect(plateTectonicsKernel.grade).toBe(11);
      expect(plateTectonicsKernel.semester).toBe(1);
    });

    it('should have required parameters', () => {
      const paramKeys = plateTectonicsKernel.paramSchema.map((p: SimParam) => p.key);
      expect(paramKeys).toContain('poleLat');
      expect(paramKeys).toContain('poleLon');
      expect(paramKeys).toContain('angularSpeed');
      expect(paramKeys).toContain('pointLat');
      expect(paramKeys).toContain('pointLon');
    });

    it('solve should calculate plate velocity correctly', () => {
      const input: SimKernelInput = {
        params: { poleLat: 30, poleLon: 120, angularSpeed: 1, pointLat: 0, pointLon: 0 },
      };
      const result = plateTectonicsKernel.solve(input);
      expect(result.observables.linearVelocity).toBeGreaterThan(0);
      expect(result.observables.angularVelocityLat).toBe(30);
      expect(result.observables.angularVelocityLon).toBe(120);
      expect(result.observables.boundaryType).toMatch(/汇聚|张裂|转换/);
    });

    it('step should return observables', () => {
      const input: SimKernelInput = {
        params: { poleLat: 30, poleLon: 120, angularSpeed: 1, pointLat: 0, pointLon: 0 },
        time: 1,
      };
      const result = plateTectonicsKernel.step?.(input);
      expect(result).toHaveProperty('observables.linearVelocity');
      expect(result).toHaveProperty('observables.angularVelocityLat');
    });

    it('reset should return defaults', () => {
      const defaults = plateTectonicsKernel.reset?.();
      expect(defaults).toHaveProperty('poleLat');
      expect(defaults).toHaveProperty('poleLon');
    });

    it('validate should work', () => {
      const errors = plateTectonicsKernel.validate?.({
        poleLat: 30,
        poleLon: 120,
        angularSpeed: 1,
        pointLat: 0,
        pointLon: 0,
      });
      expect(errors).toEqual([]);
    });
  });
});
