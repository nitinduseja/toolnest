import { describe, it, expect } from 'vitest';
import {
  isValidBase,
  parseInBase,
  formatInBase,
  groupBinary,
  maskToBitWidth,
  toSignedTwosComplement,
  buildRepresentations,
  toFixedBinary,
  toggleBit,
  computeBitwise,
} from './numberBaseLogic';

describe('numberBaseLogic', () => {
  it('validates bases strictly between 2 and 36', () => {
    expect(isValidBase(2)).toBe(true);
    expect(isValidBase(16)).toBe(true);
    expect(isValidBase(36)).toBe(true);
    expect(isValidBase(1)).toBe(false);
    expect(isValidBase(37)).toBe(false);
    expect(isValidBase(10.5)).toBe(false);
  });

  it('parses binary, octal, decimal, hex, prefixes, separators, negatives, and BigInts', () => {
    expect(parseInBase('0b1111_1111', 2)).toEqual({ valid: true, value: 255n });
    expect(parseInBase('0o377', 8)).toEqual({ valid: true, value: 255n });
    expect(parseInBase('255', 10)).toEqual({ valid: true, value: 255n });
    expect(parseInBase('0xFF', 16)).toEqual({ valid: true, value: 255n });
    expect(parseInBase('-0x10', 16)).toEqual({ valid: true, value: -16n });
    expect(parseInBase('Z', 36)).toEqual({ valid: true, value: 35n });
    expect(parseInBase('+42', 10)).toEqual({ valid: true, value: 42n });

    const big = parseInBase('100000000000000000000', 10);
    expect(big.valid).toBe(true);
    expect(big.value).toBe(100000000000000000000n);
  });

  it('reports clear errors for invalid bases, empty input, missing digits, and bad digits', () => {
    expect(parseInBase('10', 1).valid).toBe(false);
    expect(parseInBase('   ', 10).valid).toBe(false);
    expect(parseInBase('0x', 16).valid).toBe(false);
    expect(parseInBase('2', 2).error).toContain('Invalid digit "2"');
    expect(parseInBase('G', 16).error).toContain('Invalid digit "g"');
  });

  it('formats bases, groups binary, masks widths, and calculates signed two-complement values', () => {
    expect(formatInBase(255n, 16, true)).toBe('FF');
    expect(formatInBase(255n, 16, false)).toBe('ff');
    expect(formatInBase(255n, 1)).toBe('');
    expect(groupBinary('101', 4)).toBe('0101');
    expect(groupBinary('-10101', 4)).toBe('-0001 0101');

    expect(maskToBitWidth(256n, 8)).toBe(0n);
    expect(toSignedTwosComplement(255n, 8)).toBe(-1n);
    expect(toSignedTwosComplement(127n, 8)).toBe(127n);
    expect(toFixedBinary(5n, 8)).toBe('00000101');
    expect(toggleBit(0n, 3, 8)).toBe(8n);
    expect(toggleBit(8n, 3, 8)).toBe(0n);

    const reps = buildRepresentations(255n, { bitWidth: 8, customBase: 32, uppercase: true });
    expect(reps.binaryGrouped).toBe('1111 1111');
    expect(reps.octal).toBe('377');
    expect(reps.hex).toBe('FF');
    expect(reps.unsignedDecimal).toBe('255');
    expect(reps.signedDecimal).toBe('-1');
    expect(reps.bitCount).toBe(8);
  });

  it('computes AND, OR, XOR, NOT, LSH, and RSH with bit-width masking', () => {
    expect(
      computeBitwise({
        operandA: '0b1100',
        baseA: 2,
        operandB: '0b1010',
        baseB: 2,
        op: 'AND',
        bitWidth: 8,
      }).result
    ).toBe(0b1000n);

    expect(
      computeBitwise({
        operandA: '0b1100',
        baseA: 2,
        operandB: '0b1010',
        baseB: 2,
        op: 'OR',
        bitWidth: 8,
      }).result
    ).toBe(0b1110n);

    expect(
      computeBitwise({
        operandA: '0b1100',
        baseA: 2,
        operandB: '0b1010',
        baseB: 2,
        op: 'XOR',
        bitWidth: 8,
      }).result
    ).toBe(0b0110n);

    expect(
      computeBitwise({
        operandA: '0',
        baseA: 10,
        operandB: 'invalid',
        baseB: 10,
        op: 'NOT',
        bitWidth: 8,
      }).result
    ).toBe(255n);

    expect(
      computeBitwise({
        operandA: '1',
        baseA: 10,
        operandB: '4',
        baseB: 10,
        op: 'LSH',
        bitWidth: 8,
      }).result
    ).toBe(16n);

    expect(
      computeBitwise({
        operandA: '16',
        baseA: 10,
        operandB: '2',
        baseB: 10,
        op: 'RSH',
        bitWidth: 8,
      }).result
    ).toBe(4n);

    expect(
      computeBitwise({
        operandA: 'bad',
        baseA: 10,
        operandB: '1',
        baseB: 10,
        op: 'AND',
        bitWidth: 8,
      }).valid
    ).toBe(false);

    expect(
      computeBitwise({
        operandA: '1',
        baseA: 10,
        operandB: 'bad',
        baseB: 2,
        op: 'AND',
        bitWidth: 8,
      }).valid
    ).toBe(false);
  });
});
