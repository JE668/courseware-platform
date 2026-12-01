import { describe, it, expect } from 'vitest';
import {
  convexLensKernel,
  circuitKernel,
  kineticsKernel,
  dnaReplicationKernel,
  plateTectonicsKernel,
} from '@courseware/core/sim-core';

describe('Sim Kernels - Unit Tests', () => {
  describe('convexLensKernel (凸透镜成像)', () => {
    it('should have correct id and metadata', () => {
      expect(convexLensKernel.id).toBe('convex-lens');
      expect(convexLensKernel.subject).toBe('physics');
      expect(convexLensKernel.grade).toBe(10);
      expect(convexLensKernel.semester).toBe(1);
    });

    it('should solve correctly for real image (u > f)', () => {
      const result = convexLensKernel.solve({ params: { f: 15, u: 30 } });
      expect(result.observables.imageDistance).toBeCloseTo(30); // v = 15*30/(30-15) = 30
      expect(result.observables.magnification).toBeCloseTo(-1); // m = -v/u = -30/30 = -1
      expect(result.observables.imageType).toBe('实像');
    });

    it('should solve correctly for virtual image (u < f)', () => {
      const result = convexLensKernel.solve({ params: { f: 15, u: 10 } });
      expect(result.observables.imageDistance).toBeCloseTo(-30); // v = 15*10/(10-15) = -30
      expect(result.observables.magnification).toBeCloseTo(3); // m = -(-30)/10 = 3
      expect(result.observables.imageType).toBe('虚像');
    });

    it('should validate params correctly', () => {
      const errors = convexLensKernel.validate({ f: 15, u: 30 });
      expect(errors).toHaveLength(0);
    });

    it('should reject invalid params', () => {
      const errors = convexLensKernel.validate({ f: 0, u: 30 });
      expect(errors.length).toBeGreaterThan(0);
      expect(errors.some(e => e.includes('f'))).toBe(true);
    });

    it('should reset to defaults', () => {
      const defaults = convexLensKernel.reset();
      expect(defaults.f).toBe(15);
      expect(defaults.u).toBe(30);
    });

    it('should have textbookRef with required fields', () => {
      expect(convexLensKernel.textbookRef.publisher).toBe('人教版');
      expect(convexLensKernel.textbookRef.grade).toBe(11);
      expect(convexLensKernel.textbookRef.subject).toBe('physics');
    });
  });

  describe('circuitKernel (串并联电路/欧姆定律)', () => {
    it('should have correct id and metadata', () => {
      expect(circuitKernel.id).toBe('circuit');
      expect(circuitKernel.subject).toBe('physics');
      expect(circuitKernel.grade).toBe(10);
      expect(circuitKernel.semester).toBe(1);
    });

    it('should solve correctly for series circuit', () => {
      const result = circuitKernel.solve({ params: { r1: 100, r2: 200, voltage: 12, connection: 0 } });
      expect(result.observables.totalR).toBeCloseTo(300); // R1 + R2
      expect(result.observables.current).toBeCloseTo(0.04); // 12/300
      expect(result.observables.v1).toBeCloseTo(4); // I * R1
      expect(result.observables.v2).toBeCloseTo(8); // I * R2
    });

    it('should solve correctly for parallel circuit', () => {
      const result = circuitKernel.solve({ params: { r1: 100, r2: 100, voltage: 12, connection: 1 } });
      expect(result.observables.totalR).toBeCloseTo(50); // R1*R2/(R1+R2) = 100*100/200 = 50
      expect(result.observables.current).toBeCloseTo(0.24); // 12/50
      expect(result.observables.v1).toBeCloseTo(12); // parallel = source voltage
      expect(result.observables.v2).toBeCloseTo(12);
    });

    it('should validate params correctly', () => {
      const errors = circuitKernel.validate({ r1: 100, r2: 200, voltage: 12, connection: 0 });
      expect(errors).toHaveLength(0);
    });

    it('should reject invalid params', () => {
      const errors = circuitKernel.validate({ r1: 0, r2: 200, voltage: 12, connection: 0 });
      expect(errors.length).toBeGreaterThan(0);
    });

    it('should reset to defaults', () => {
      const defaults = circuitKernel.reset();
      expect(defaults.r1).toBe(100);
      expect(defaults.r2).toBe(200);
      expect(defaults.voltage).toBe(12);
      expect(defaults.connection).toBe(0);
    });
  });

  describe('kineticsKernel (一级反应动力学/阿伦尼乌斯方程)', () => {
    it('should have correct id and metadata', () => {
      expect(kineticsKernel.id).toBe('kinetics');
      expect(kineticsKernel.subject).toBe('chemistry');
      expect(kineticsKernel.grade).toBe(11);
      expect(kineticsKernel.semester).toBe(2);
    });

    it('should solve correctly at room temperature', () => {
      const result = kineticsKernel.solve({ params: { k0: 1e13, ea: 75, temp: 298, c0: 1, time: 100 } });
      expect(result.observables.k).toBeGreaterThan(0);
      expect(result.observables.halfLife).toBeCloseTo(Math.log(2) / result.observables.k);
      expect(result.observables.concentration).toBeLessThan(1);
      expect(result.observables.concentration).toBeGreaterThan(0);
    });

    it('should show higher k at higher temperature', () => {
      const resultLow = kineticsKernel.solve({ params: { k0: 1e13, ea: 75, temp: 273, c0: 1, time: 100 } });
      const resultHigh = kineticsKernel.solve({ params: { k0: 1e13, ea: 75, temp: 373, c0: 1, time: 100 } });
      expect(resultHigh.observables.k).toBeGreaterThan(resultLow.observables.k);
    });

    it('should validate params correctly', () => {
      const errors = kineticsKernel.validate({ k0: 1e13, ea: 75, temp: 298, c0: 1, time: 100 });
      expect(errors).toHaveLength(0);
    });

    it('should reject invalid params', () => {
      const errors = kineticsKernel.validate({ k0: 1e13, ea: 75, temp: 200, c0: 1, time: 100 });
      expect(errors.length).toBeGreaterThan(0);
    });

    it('should reset to defaults', () => {
      const defaults = kineticsKernel.reset();
      expect(defaults.k0).toBe(1e13);
      expect(defaults.ea).toBe(75);
      expect(defaults.temp).toBe(298);
      expect(defaults.c0).toBe(1);
      expect(defaults.time).toBe(100);
    });
  });

  describe('dnaReplicationKernel (DNA 复制/碱基配对状态机)', () => {
    it('should have correct id and metadata', () => {
      expect(dnaReplicationKernel.id).toBe('dna-replication');
      expect(dnaReplicationKernel.subject).toBe('biology');
      expect(dnaReplicationKernel.grade).toBe(11);
      expect(dnaReplicationKernel.semester).toBe(1);
    });

    it('should solve correctly', () => {
      const result = dnaReplicationKernel.solve({ params: { templateLength: 20, speed: 10 } });
      expect(result.observables.replicationTime).toBeCloseTo(2); // 20/10
      expect(result.observables.basePairs).toBe(20);
      expect(result.observables.progress).toBe(100);
    });

    it('should validate params correctly', () => {
      const errors = dnaReplicationKernel.validate({ templateLength: 20, speed: 10 });
      expect(errors).toHaveLength(0);
    });

    it('should reject invalid params', () => {
      const errors = dnaReplicationKernel.validate({ templateLength: 5, speed: 10 });
      expect(errors.length).toBeGreaterThan(0);
    });

    it('should reset to defaults', () => {
      const defaults = dnaReplicationKernel.reset();
      expect(defaults.templateLength).toBe(20);
      expect(defaults.speed).toBe(10);
    });
  });

  describe('plateTectonicsKernel (板块边界欧拉极旋转/地貌生成)', () => {
    it('should have correct id and metadata', () => {
      expect(plateTectonicsKernel.id).toBe('plate-tectonics');
      expect(plateTectonicsKernel.subject).toBe('geography');
      expect(plateTectonicsKernel.grade).toBe(11);
      expect(plateTectonicsKernel.semester).toBe(1);
    });

    it('should solve correctly for equatorial observation point', () => {
      const result = plateTectonicsKernel.solve({ params: { poleLat: 30, poleLon: 120, angularSpeed: 1, pointLat: 0, pointLon: 0 } });
      expect(result.observables.linearVelocity).toBeGreaterThan(0);
      expect(result.observables.boundaryType).toBeDefined();
    });

    it('should classify convergent boundary for same hemisphere', () => {
      const result = plateTectonicsKernel.solve({ params: { poleLat: 30, poleLon: 120, angularSpeed: 1, pointLat: 45, pointLon: 130 } });
      expect(result.observables.boundaryType).toBe('汇聚边界');
    });

    it('should classify divergent boundary for opposite hemisphere', () => {
      const result = plateTectonicsKernel.solve({ params: { poleLat: 30, poleLon: 120, angularSpeed: 1, pointLat: -45, pointLon: 130 } });
      expect(result.observables.boundaryType).toBe('张裂边界');
    });

    it('should classify transform boundary for equator', () => {
      const result = plateTectonicsKernel.solve({ params: { poleLat: 30, poleLon: 120, angularSpeed: 1, pointLat: 0, pointLon: 0 } });
      expect(result.observables.boundaryType).toBe('转换边界');
    });

    it('should validate params correctly', () => {
      const errors = plateTectonicsKernel.validate({ poleLat: 30, poleLon: 120, angularSpeed: 1, pointLat: 0, pointLon: 0 });
      expect(errors).toHaveLength(0);
    });

    it('should reject invalid params', () => {
      const errors = plateTectonicsKernel.validate({ poleLat: 100, poleLon: 120, angularSpeed: 1, pointLat: 0, pointLon: 0 });
      expect(errors.length).toBeGreaterThan(0);
    });

    it('should reset to defaults', () => {
      const defaults = plateTectonicsKernel.reset();
      expect(defaults.poleLat).toBe(30);
      expect(defaults.poleLon).toBe(120);
      expect(defaults.angularSpeed).toBe(1);
      expect(defaults.pointLat).toBe(0);
      expect(defaults.pointLon).toBe(0);
    });
  });
});
