export type NumberBaseMode = 'converter' | 'bitwise';

export type BitWidth = 8 | 16 | 32 | 64;

export type BitwiseOp = 'AND' | 'OR' | 'XOR' | 'NOT' | 'LSH' | 'RSH';

export interface ParseResult {
  valid: boolean;
  value?: bigint;
  error?: string;
}

export interface RepresentationSet {
  binary: string;
  binaryGrouped: string;
  octal: string;
  decimal: string;
  hex: string;
  custom: string;
  unsignedDecimal: string;
  signedDecimal: string;
  bitCount: number;
}

export interface BitwiseCalcInput {
  operandA: string;
  baseA: number;
  operandB: string;
  baseB: number;
  op: BitwiseOp;
  bitWidth: BitWidth;
}

export interface BitwiseCalcResult {
  valid: boolean;
  error?: string;
  valueA?: bigint;
  valueB?: bigint;
  result?: bigint;
  reps?: RepresentationSet;
}
