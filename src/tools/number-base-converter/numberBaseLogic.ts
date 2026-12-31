import {
  BitWidth,
  BitwiseCalcInput,
  BitwiseCalcResult,
  ParseResult,
  RepresentationSet,
} from './types';

export const DIGITS = '0123456789abcdefghijklmnopqrstuvwxyz';

export const COMMON_BASES: { label: string; short: string; base: number }[] = [
  { label: 'Binary', short: 'BIN', base: 2 },
  { label: 'Octal', short: 'OCT', base: 8 },
  { label: 'Decimal', short: 'DEC', base: 10 },
  { label: 'Hex', short: 'HEX', base: 16 },
];

export function isValidBase(base: number): boolean {
  return Number.isInteger(base) && base >= 2 && base <= 36;
}

function stripBasePrefix(cleaned: string, base: number): string {
  if (base === 2 && cleaned.startsWith('0b')) return cleaned.slice(2);
  if (base === 8 && cleaned.startsWith('0o')) return cleaned.slice(2);
  if (base === 16 && cleaned.startsWith('0x')) return cleaned.slice(2);
  return cleaned;
}

export function parseInBase(raw: string, base: number): ParseResult {
  if (!isValidBase(base)) {
    return { valid: false, error: `Base must be an integer between 2 and 36 (got ${base}).` };
  }

  const trimmed = raw.trim().replace(/[_\s,]+/g, '');
  if (!trimmed) {
    return { valid: false, error: 'Enter a number to convert.' };
  }

  const isNegative = trimmed.startsWith('-');
  const unsignedPart = isNegative || trimmed.startsWith('+') ? trimmed.slice(1) : trimmed;
  const digits = stripBasePrefix(unsignedPart.toLowerCase(), base);

  if (!digits) {
    return { valid: false, error: `Missing digits for base ${base}.` };
  }

  const baseBig = BigInt(base);
  let value = 0n;

  for (const ch of digits) {
    const idx = DIGITS.indexOf(ch);
    if (idx === -1 || idx >= base) {
      return {
        valid: false,
        error: `Invalid digit "${ch}" for base ${base}.`,
      };
    }
    value = value * baseBig + BigInt(idx);
  }

  return { valid: true, value: isNegative ? -value : value };
}

export function formatInBase(value: bigint, base: number, uppercase = true): string {
  if (!isValidBase(base)) return '';
  const text = value.toString(base);
  return uppercase ? text.toUpperCase() : text;
}

export function groupBinary(binary: string, groupSize = 4): string {
  const isNeg = binary.startsWith('-');
  const raw = isNeg ? binary.slice(1) : binary;
  const padLen = Math.ceil(raw.length / groupSize) * groupSize;
  const padded = raw.padStart(Math.max(groupSize, padLen), '0');
  const groups = padded.match(new RegExp(`.{1,${groupSize}}`, 'g')) || [padded];
  return `${isNeg ? '-' : ''}${groups.join(' ')}`;
}

export function maskToBitWidth(value: bigint, bitWidth: BitWidth): bigint {
  const mask = (1n << BigInt(bitWidth)) - 1n;
  return value & mask;
}

export function toSignedTwosComplement(value: bigint, bitWidth: BitWidth): bigint {
  const masked = maskToBitWidth(value, bitWidth);
  const signBit = 1n << BigInt(bitWidth - 1);
  return masked >= signBit ? masked - (1n << BigInt(bitWidth)) : masked;
}

export function buildRepresentations(
  value: bigint,
  options: { bitWidth: BitWidth; customBase: number; uppercase?: boolean }
): RepresentationSet {
  const upper = options.uppercase ?? true;
  const binary = formatInBase(value, 2, false);
  const unsignedVal = maskToBitWidth(value, options.bitWidth);
  const signedVal = toSignedTwosComplement(value, options.bitWidth);
  const absBin = (value < 0n ? -value : value).toString(2);

  return {
    binary,
    binaryGrouped: groupBinary(binary, 4),
    octal: formatInBase(value, 8, upper),
    decimal: value.toString(10),
    hex: formatInBase(value, 16, upper),
    custom: formatInBase(value, options.customBase, upper),
    unsignedDecimal: unsignedVal.toString(10),
    signedDecimal: signedVal.toString(10),
    bitCount: absBin.length,
  };
}

export function toFixedBinary(value: bigint, bitWidth: BitWidth): string {
  return maskToBitWidth(value, bitWidth).toString(2).padStart(bitWidth, '0');
}

export function toggleBit(value: bigint, bitIndex: number, bitWidth: BitWidth): bigint {
  const masked = maskToBitWidth(value, bitWidth);
  return masked ^ (1n << BigInt(bitIndex));
}

export function computeBitwise(input: BitwiseCalcInput): BitwiseCalcResult {
  const parsedA = parseInBase(input.operandA, input.baseA);
  if (!parsedA.valid || parsedA.value === undefined) {
    return { valid: false, error: `Operand A: ${parsedA.error}` };
  }

  const requiresB = input.op !== 'NOT';
  let valueB = 0n;
  if (requiresB) {
    const parsedB = parseInBase(input.operandB, input.baseB);
    if (!parsedB.valid || parsedB.value === undefined) {
      return { valid: false, error: `Operand B: ${parsedB.error}` };
    }
    valueB = parsedB.value;
  }

  const maskedA = maskToBitWidth(parsedA.value, input.bitWidth);
  const maskedB = maskToBitWidth(valueB, input.bitWidth);
  let rawResult: bigint;

  switch (input.op) {
    case 'AND':
      rawResult = maskedA & maskedB;
      break;
    case 'OR':
      rawResult = maskedA | maskedB;
      break;
    case 'XOR':
      rawResult = maskedA ^ maskedB;
      break;
    case 'NOT':
      rawResult = ~maskedA;
      break;
    case 'LSH':
      rawResult = maskedA << BigInt(Math.min(Number(maskedB), input.bitWidth));
      break;
    case 'RSH':
      rawResult = maskedA >> BigInt(Math.min(Number(maskedB), input.bitWidth));
      break;
  }

  const finalResult = maskToBitWidth(rawResult, input.bitWidth);
  return {
    valid: true,
    valueA: maskedA,
    valueB: maskedB,
    result: finalResult,
    reps: buildRepresentations(finalResult, { bitWidth: input.bitWidth, customBase: 16 }),
  };
}
