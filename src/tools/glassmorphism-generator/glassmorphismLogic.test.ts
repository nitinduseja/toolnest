import { describe, it, expect } from 'vitest';
import {
  clamp,
  hexToRgba,
  generateGlassCss,
  generateTailwindClasses,
  getDefaultGlassConfig,
  getGlassPresets,
} from './glassmorphismLogic';

describe('glassmorphismLogic', () => {
  describe('clamp', () => {
    it('clamps numbers within bounds', () => {
      expect(clamp(15, 0, 10)).toBe(10);
      expect(clamp(-5, 0, 10)).toBe(0);
      expect(clamp(7, 0, 10)).toBe(7);
    });
  });

  describe('hexToRgba', () => {
    it('converts 6-digit hex and opacity accurately', () => {
      expect(hexToRgba('#ffffff', 0.5)).toBe('rgba(255, 255, 255, 0.5)');
      expect(hexToRgba('#000000', 0.8)).toBe('rgba(0, 0, 0, 0.8)');
      expect(hexToRgba('#ff0000', 1)).toBe('rgba(255, 0, 0, 1)');
    });

    it('converts 3-digit shorthand hex', () => {
      expect(hexToRgba('#fff', 0.2)).toBe('rgba(255, 255, 255, 0.2)');
    });

    it('handles malformed hex gracefully by falling back to 255', () => {
      expect(hexToRgba('not-a-hex', 0.5)).toBe('rgba(255, 255, 255, 0.5)');
    });

    it('clamps alpha between 0 and 1', () => {
      expect(hexToRgba('#ffffff', 1.5)).toBe('rgba(255, 255, 255, 1)');
      expect(hexToRgba('#ffffff', -0.5)).toBe('rgba(255, 255, 255, 0)');
    });
  });

  describe('generateGlassCss', () => {
    it('generates correct CSS properties block', () => {
      const config = getDefaultGlassConfig();
      const output = generateGlassCss(config);

      expect(output.backdropFilter).toBe('blur(16px)');
      expect(output.webkitBackdropFilter).toBe('blur(16px)');
      expect(output.borderRadius).toBe('20px');
      expect(output.border).toContain('1px solid rgba(255, 255, 255,');
      expect(output.boxShadow).toContain('0px 10px 30px 0px rgba(0, 0, 0,');
      expect(output.cssBlock).toContain('backdrop-filter: blur(16px);');
    });

    it('handles zero border and zero shadow correctly', () => {
      const config = {
        ...getDefaultGlassConfig(),
        borderWidth: 0,
        shadowOpacity: 0,
      };
      const output = generateGlassCss(config);
      expect(output.border).toBe('none');
      expect(output.boxShadow).toBe('none');
    });
  });

  describe('generateTailwindClasses', () => {
    it('generates expected tailwind utility classes', () => {
      const config = getDefaultGlassConfig();
      const classes = generateTailwindClasses(config);

      expect(classes).toContain('backdrop-blur-md');
      expect(classes).toContain('bg-[#ffffff]/20');
      expect(classes).toContain('border');
      expect(classes).toContain('rounded-2xl');
      expect(classes).toContain('shadow-xl');
    });

    it('handles blur 0 and border 0', () => {
      const config = {
        ...getDefaultGlassConfig(),
        blur: 0,
        borderWidth: 0,
      };
      const classes = generateTailwindClasses(config);
      expect(classes).toContain('backdrop-blur-none');
      expect(classes).not.toContain('border');
    });

    it('covers all Tailwind blur, border width, radius, and shadow tiers', () => {
      const base = getDefaultGlassConfig();
      const tiers = [
        { blur: 4, borderWidth: 2, borderRadius: 4, shadowBlur: 8, shadowOpacity: 0.2 },
        { blur: 8, borderWidth: 1, borderRadius: 8, shadowBlur: 16, shadowOpacity: 0.2 },
        { blur: 24, borderWidth: 1, borderRadius: 12, shadowBlur: 24, shadowOpacity: 0.2 },
        { blur: 40, borderWidth: 1, borderRadius: 16, shadowBlur: 40, shadowOpacity: 0.2 },
        { blur: 48, borderWidth: 0, borderRadius: 32, shadowBlur: 40, shadowOpacity: 0 },
      ];
      const outs = tiers.map((t) => generateTailwindClasses({ ...base, ...t }));
      expect(outs[0]).toContain('backdrop-blur-xs');
      expect(outs[0]).toContain('border-[2px]');
      expect(outs[0]).toContain('rounded-sm');
      expect(outs[0]).toContain('shadow-md');
      expect(outs[1]).toContain('backdrop-blur-sm');
      expect(outs[1]).toContain('rounded-md');
      expect(outs[1]).toContain('shadow-lg');
      expect(outs[2]).toContain('backdrop-blur-lg');
      expect(outs[2]).toContain('rounded-lg');
      expect(outs[3]).toContain('backdrop-blur-xl');
      expect(outs[3]).toContain('rounded-xl');
      expect(outs[3]).toContain('shadow-2xl');
      expect(outs[4]).toContain('backdrop-blur-2xl');
      expect(outs[4]).toContain('rounded-3xl');
      expect(outs[4]).not.toContain('shadow-');
    });
  });

  describe('getGlassPresets', () => {
    it('provides valid presets with unique names', () => {
      const presets = getGlassPresets();
      expect(presets.length).toBeGreaterThanOrEqual(4);

      const names = presets.map((p) => p.name);
      expect(new Set(names).size).toBe(names.length);

      for (const preset of presets) {
        const css = generateGlassCss(preset.config);
        expect(css.cssBlock).toBeTruthy();
      }
    });
  });
});
