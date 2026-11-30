import { describe, it, expect, beforeAll } from 'vitest';
import { biologyKernels } from './index';
import type { SimKernel } from '@courseware/core/types';

describe('Biology Kernels', () => {
  it('should have 5 biology kernels', () => {
    expect(biologyKernels.length).toBe(5);
  });

  const kernelIds = [
  "enzyme-step",
  "impulse-step",
  "mitosis-step",
  "plasmolysis-step",
  "transport-step"
];

  for (const id of kernelIds) {
    describe(id, () => {
      let kernel: SimKernel;
      beforeAll(() => {
        kernel = biologyKernels.find(k => k.id === id)!;
      });

      it('should exist', () => {
        expect(kernel).toBeDefined();
      });

      it('should have correct metadata', () => {
        expect(kernel!.id).toBe(id);
        expect(kernel!.subject).toBe('biology');
        expect(typeof kernel!.grade).toBe('number');
        expect(typeof kernel!.semester).toBe('number');
        expect(kernel!.title).toBeTruthy();
      });

      it('should have paramSchema array', () => {
        expect(Array.isArray(kernel!.paramSchema)).toBe(true);
      });

      it('should have observableSchema array', () => {
        expect(Array.isArray(kernel!.observableSchema)).toBe(true);
      });

      it('should have textbookRef', () => {
        expect(kernel!.textbookRef).toBeDefined();
        expect(kernel!.textbookRef.publisher).toBeTruthy();
      });

      it('should have solve function', () => {
        expect(typeof kernel!.solve).toBe('function');
      });

      it('should have step function', () => {
        expect(typeof kernel!.step).toBe('function');
      });

      it('should have observables function', () => {
        expect(typeof kernel!.observables).toBe('function');
      });

      it('should have validate function', () => {
        expect(typeof kernel!.validate).toBe('function');
      });

      it('should have reset function', () => {
        expect(typeof kernel!.reset).toBe('function');
      });

      it('solve should return observables object', () => {
        const result = kernel!.solve({ params: {} });
        expect(result).toHaveProperty('observables');
        expect(result).toHaveProperty('state');
        expect(result).toHaveProperty('events');
        expect(result).toHaveProperty('warnings');
      });

      it('validate should return array for empty params', () => {
        const errors = kernel!.validate({});
        expect(Array.isArray(errors)).toBe(true);
      });

      it('reset should return object', () => {
        const defaults = kernel!.reset();
        expect(typeof defaults).toBe('object');
      });
    });
  }
});
