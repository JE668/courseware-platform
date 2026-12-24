import {
  circuitKernel,
  convexLensKernel,
  dnaReplicationKernel,
  kineticsKernel,
  plateTectonicsKernel,
} from '@courseware/core/sim-core';
import type { SimKernelInput } from '@courseware/core/types';
import { describe, expect, it } from 'vitest';

describe('sim-core: 5 built-in simulation kernels', () => {
  describe('convexLensKernel (凸透镜成像)', () => {
    const kernel = convexLensKernel;

    it('should have correct metadata', () => {
      expect(kernel.id).toBe('convex-lens');
      expect(kernel.subject).toBe('physics');
      expect(kernel.grade).toBe(10);
      expect(kernel.semester).toBe(1);
      expect(kernel.title).toBe('凸透镜成像');
    });

    it('should have valid paramSchema with 2 parameters', () => {
      expect(kernel.paramSchema).toHaveLength(2);
      expect(kernel.paramSchema[0].key).toBe('f');
      expect(kernel.paramSchema[1].key).toBe('u');
    });

    it('should have valid observableSchema with 3 observables', () => {
      expect(kernel.observableSchema).toHaveLength(3);
      expect(kernel.observableSchema.map((o) => o.key)).toEqual([
        'imageDistance',
        'magnification',
        'imageType',
      ]);
    });

    it('should solve correctly for real image (u > f)', () => {
      const input: SimKernelInput = { params: { f: 10, u: 30 }, state: {} };
      const output = kernel.solve(input);
      expect(output.observables.imageDistance).toBeCloseTo(15); // v = 10*30/(30-10) = 15
      expect(output.observables.magnification).toBeCloseTo(-0.5); // m = -15/30 = -0.5
      expect(output.observables.imageType).toBe('实像');
    });

    it('should solve correctly for virtual image (u < f)', () => {
      const input: SimKernelInput = { params: { f: 15, u: 10 }, state: {} };
      const output = kernel.solve(input);
      expect(output.observables.imageDistance).toBeCloseTo(-30); // v = 15*10/(10-15) = -30
      expect(output.observables.magnification).toBeCloseTo(3); // m = 30/10 = 3
      expect(output.observables.imageType).toBe('虚像');
    });

    it('should handle edge case u = f (infinite image distance)', () => {
      const input: SimKernelInput = { params: { f: 15, u: 15 }, state: {} };
      const output = kernel.solve(input);
      expect(Math.abs(output.observables.imageDistance)).toBeGreaterThan(1e6);
    });

    it('should step return same as solve', () => {
      const input: SimKernelInput = { params: { f: 10, u: 20 }, state: {} };
      const solveOut = kernel.solve(input);
      const stepOut = kernel.step(input);
      expect(stepOut.observables).toEqual(solveOut.observables);
    });

    it('should return observables correctly', () => {
      const input: SimKernelInput = { params: { f: 10, u: 20 }, state: {} };
      const obs = kernel.observables(input);
      expect(obs.imageDistance).toBeCloseTo(20);
      expect(obs.magnification).toBeCloseTo(-1);
    });

    it('validate should pass for valid params', () => {
      const errors = kernel.validate({ f: 15, u: 30 });
      expect(errors).toHaveLength(0);
    });

    it('validate should fail for missing params', () => {
      const errors = kernel.validate({ f: 15 });
      expect(errors.some((e) => e.includes('u'))).toBe(true);
    });

    it('validate should fail for out-of-range params', () => {
      const errors = kernel.validate({ f: 100, u: 30 }); // f > 50
      expect(errors.some((e) => e.includes('f'))).toBe(true);
    });

    it('reset should return default values', () => {
      const defaults = kernel.reset();
      expect(defaults.f).toBe(15);
      expect(defaults.u).toBe(30);
    });
  });

  describe('circuitKernel (串并联电路/欧姆定律)', () => {
    const kernel = circuitKernel;

    it('should have correct metadata', () => {
      expect(kernel.id).toBe('circuit');
      expect(kernel.subject).toBe('physics');
      expect(kernel.grade).toBe(10);
      expect(kernel.semester).toBe(1);
    });

    it('should have 4 parameters', () => {
      expect(kernel.paramSchema).toHaveLength(4);
      expect(kernel.paramSchema.map((p) => p.key)).toEqual(['r1', 'r2', 'voltage', 'connection']);
    });

    it('should solve series circuit correctly', () => {
      const input: SimKernelInput = {
        params: { r1: 100, r2: 200, voltage: 12, connection: 0 },
        state: {},
      };
      const output = kernel.solve(input);
      expect(output.observables.totalR).toBe(300);
      expect(output.observables.current).toBeCloseTo(0.04);
      expect(output.observables.v1).toBeCloseTo(4);
      expect(output.observables.v2).toBeCloseTo(8);
    });

    it('should solve parallel circuit correctly', () => {
      const input: SimKernelInput = {
        params: { r1: 100, r2: 100, voltage: 12, connection: 1 },
        state: {},
      };
      const output = kernel.solve(input);
      expect(output.observables.totalR).toBe(50);
      expect(output.observables.current).toBeCloseTo(0.24);
      expect(output.observables.v1).toBe(12);
      expect(output.observables.v2).toBe(12);
    });

    it('validate should pass for valid params', () => {
      const errors = kernel.validate({ r1: 100, r2: 200, voltage: 12, connection: 0 });
      expect(errors).toHaveLength(0);
    });

    it('validate should fail for out-of-range', () => {
      const errors = kernel.validate({ r1: 100, r2: 200, voltage: 50, connection: 0 }); // voltage > 24
      expect(errors.some((e) => e.includes('voltage'))).toBe(true);
    });

    it('reset should return defaults', () => {
      const defaults = kernel.reset();
      expect(defaults.r1).toBe(100);
      expect(defaults.r2).toBe(200);
      expect(defaults.voltage).toBe(12);
      expect(defaults.connection).toBe(0);
    });
  });

  describe('kineticsKernel (一级反应动力学/阿伦尼乌斯方程)', () => {
    const kernel = kineticsKernel;

    it('should have correct metadata', () => {
      expect(kernel.id).toBe('kinetics');
      expect(kernel.subject).toBe('chemistry');
      expect(kernel.grade).toBe(11);
      expect(kernel.semester).toBe(2);
    });

    it('should have 5 parameters', () => {
      expect(kernel.paramSchema).toHaveLength(5);
      expect(kernel.paramSchema.map((p) => p.key)).toEqual(['k0', 'ea', 'temp', 'c0', 'time']);
    });

    it('should solve correctly with Arrhenius equation', () => {
      const input: SimKernelInput = {
        params: { k0: 1e13, ea: 75, temp: 298, c0: 1, time: 100 },
        state: {},
      };
      const output = kernel.solve(input);
      const R = 8.314;
      const k = 1e13 * Math.exp(-75000 / (R * 298));
      expect(output.observables.k).toBeCloseTo(k, 5);
      expect(output.observables.halfLife).toBeCloseTo(Math.log(2) / k, 5);
      expect(output.observables.concentration).toBeCloseTo(Math.exp(-k * 100), 5);
    });

    it('should have higher k at higher temperature', () => {
      const input1: SimKernelInput = {
        params: { k0: 1e13, ea: 75, temp: 298, c0: 1, time: 100 },
        state: {},
      };
      const input2: SimKernelInput = {
        params: { k0: 1e13, ea: 75, temp: 350, c0: 1, time: 100 },
        state: {},
      };
      const out1 = kernel.solve(input1);
      const out2 = kernel.solve(input2);
      expect(out2.observables.k).toBeGreaterThan(out1.observables.k);
    });

    it('validate should pass for valid params', () => {
      const errors = kernel.validate({ k0: 1e13, ea: 75, temp: 298, c0: 1, time: 100 });
      expect(errors).toHaveLength(0);
    });

    it('validate should fail for out-of-range temp', () => {
      const errors = kernel.validate({ k0: 1e13, ea: 75, temp: 600, c0: 1, time: 100 }); // temp > 500
      expect(errors.some((e) => e.includes('temp'))).toBe(true);
    });

    it('reset should return defaults', () => {
      const defaults = kernel.reset();
      expect(defaults.k0).toBe(1e13);
      expect(defaults.ea).toBe(75);
      expect(defaults.temp).toBe(298);
      expect(defaults.c0).toBe(1);
      expect(defaults.time).toBe(100);
    });
  });

  describe('dnaReplicationKernel (DNA 复制/碱基配对状态机)', () => {
    const kernel = dnaReplicationKernel;

    it('should have correct metadata', () => {
      expect(kernel.id).toBe('dna-replication');
      expect(kernel.subject).toBe('biology');
      expect(kernel.grade).toBe(11);
      expect(kernel.semester).toBe(1);
    });

    it('should have 2 parameters', () => {
      expect(kernel.paramSchema).toHaveLength(2);
      expect(kernel.paramSchema.map((p) => p.key)).toEqual(['templateLength', 'speed']);
    });

    it('should solve correctly', () => {
      const input: SimKernelInput = { params: { templateLength: 20, speed: 10 }, state: {} };
      const output = kernel.solve(input);
      expect(output.observables.replicationTime).toBe(2);
      expect(output.observables.basePairs).toBe(20);
      expect(output.observables.progress).toBe(100);
    });

    it('validate should pass for valid params', () => {
      const errors = kernel.validate({ templateLength: 20, speed: 10 });
      expect(errors).toHaveLength(0);
    });

    it('validate should fail for out-of-range', () => {
      const errors = kernel.validate({ templateLength: 150, speed: 10 }); // > 100
      expect(errors.some((e) => e.includes('templateLength'))).toBe(true);
    });

    it('reset should return defaults', () => {
      const defaults = kernel.reset();
      expect(defaults.templateLength).toBe(20);
      expect(defaults.speed).toBe(10);
    });
  });

  describe('plateTectonicsKernel (板块边界欧拉极旋转/地貌生成)', () => {
    const kernel = plateTectonicsKernel;

    it('should have correct metadata', () => {
      expect(kernel.id).toBe('plate-tectonics');
      expect(kernel.subject).toBe('geography');
      expect(kernel.grade).toBe(11);
      expect(kernel.semester).toBe(1);
    });

    it('should have 5 parameters', () => {
      expect(kernel.paramSchema).toHaveLength(5);
      expect(kernel.paramSchema.map((p) => p.key)).toEqual([
        'poleLat',
        'poleLon',
        'angularSpeed',
        'pointLat',
        'pointLon',
      ]);
    });

    it('should solve correctly for equatorial point', () => {
      const input: SimKernelInput = {
        params: { poleLat: 30, poleLon: 120, angularSpeed: 1, pointLat: 0, pointLon: 0 },
        state: {},
      };
      const output = kernel.solve(input);
      expect(output.observables.linearVelocity).toBeGreaterThan(0);
      expect(output.observables.boundaryType).toBe('转换边界');
    });

    it('should classify convergent boundary for same hemisphere', () => {
      const input: SimKernelInput = {
        params: { poleLat: 30, poleLon: 120, angularSpeed: 1, pointLat: 45, pointLon: 130 },
        state: {},
      };
      const output = kernel.solve(input);
      expect(output.observables.boundaryType).toBe('汇聚边界');
    });

    it('should classify divergent boundary for opposite hemisphere', () => {
      const input: SimKernelInput = {
        params: { poleLat: 30, poleLon: 120, angularSpeed: 1, pointLat: -45, pointLon: -130 },
        state: {},
      };
      const output = kernel.solve(input);
      expect(output.observables.boundaryType).toBe('张裂边界');
    });

    it('validate should pass for valid params', () => {
      const errors = kernel.validate({
        poleLat: 30,
        poleLon: 120,
        angularSpeed: 1,
        pointLat: 0,
        pointLon: 0,
      });
      expect(errors).toHaveLength(0);
    });

    it('validate should fail for out-of-range latitude', () => {
      const errors = kernel.validate({
        poleLat: 100,
        poleLon: 120,
        angularSpeed: 1,
        pointLat: 0,
        pointLon: 0,
      });
      expect(errors.some((e) => e.includes('poleLat'))).toBe(true);
    });

    it('reset should return defaults', () => {
      const defaults = kernel.reset();
      expect(defaults.poleLat).toBe(30);
      expect(defaults.poleLon).toBe(120);
      expect(defaults.angularSpeed).toBe(1);
      expect(defaults.pointLat).toBe(0);
      expect(defaults.pointLon).toBe(0);
    });
  });

  describe('Cross-kernel invariants', () => {
    const kernels = [
      convexLensKernel,
      circuitKernel,
      kineticsKernel,
      dnaReplicationKernel,
      plateTectonicsKernel,
    ];

    it('all kernels should have solve, step, observables, validate, reset', () => {
      for (const kernel of kernels) {
        expect(typeof kernel.solve).toBe('function');
        expect(typeof kernel.step).toBe('function');
        expect(typeof kernel.observables).toBe('function');
        expect(typeof kernel.validate).toBe('function');
        expect(typeof kernel.reset).toBe('function');
      }
    });

    it('all kernels should have textbookRef', () => {
      for (const kernel of kernels) {
        expect(kernel.textbookRef).toBeDefined();
        expect(kernel.textbookRef.publisher).toBe('人教版');
        expect(kernel.textbookRef.grade).toBe(11);
      }
    });

    it('step and solve should produce identical observables for same input', () => {
      for (const kernel of kernels) {
        // Use defaults for each kernel
        const defaults = kernel.reset();
        const inputWithDefaults: SimKernelInput = { params: defaults, state: {} };
        const solveOut = kernel.solve(inputWithDefaults);
        const stepOut = kernel.step(inputWithDefaults);
        expect(stepOut.observables).toEqual(solveOut.observables);
      }
    });
  });
});
