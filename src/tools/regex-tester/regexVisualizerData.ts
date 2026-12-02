export interface RegexTokenSpec {
  label: string;
  explanation: string;
}

export const ESCAPE_TOKENS: Record<string, RegexTokenSpec> = {
  '\\d': { label: 'Digit [0-9]', explanation: 'Matches any ASCII decimal digit (0 through 9).' },
  '\\D': {
    label: 'Non-Digit [^0-9]',
    explanation: 'Matches any character that is not a decimal digit.',
  },
  '\\w': {
    label: 'Word Character',
    explanation: 'Matches any ASCII word character [a-zA-Z0-9_].',
  },
  '\\W': {
    label: 'Non-Word Character',
    explanation: 'Matches any character that is not an ASCII word character.',
  },
  '\\s': { label: 'Whitespace', explanation: 'Matches spaces, tabs, newlines, and form feeds.' },
  '\\S': {
    label: 'Non-Whitespace',
    explanation: 'Matches any character that is not whitespace.',
  },
  '\\b': {
    label: 'Word Boundary',
    explanation: 'Matches at a word boundary (between word and non-word characters).',
  },
  '\\B': {
    label: 'Non-Word Boundary',
    explanation: 'Matches where a word boundary does not occur.',
  },
};

export const GROUP_PREFIXES: { prefix: string; label: string; explanation: string }[] = [
  {
    prefix: '(?:',
    label: 'Non-Capturing Group',
    explanation: 'Groups expressions without creating a numbered backreference.',
  },
  {
    prefix: '(?=',
    label: 'Positive Lookahead',
    explanation:
      'Asserts that the given expression immediately follows, without consuming characters.',
  },
  {
    prefix: '(?!',
    label: 'Negative Lookahead',
    explanation: 'Asserts that the given expression does NOT follow, without consuming characters.',
  },
];

export const QUANTIFIER_TOKENS: Record<string, RegexTokenSpec> = {
  '+': {
    label: 'One or More (+)',
    explanation: 'Matches 1 or more occurrences of the preceding token (greedy).',
  },
  '+?': {
    label: 'One or More (Lazy)',
    explanation: 'Matches 1 or more occurrences of the preceding token (lazy / shortest match).',
  },
  '*': {
    label: 'Zero or More (*)',
    explanation: 'Matches 0 or more occurrences of the preceding token (greedy).',
  },
  '*?': {
    label: 'Zero or More (Lazy)',
    explanation: 'Matches 0 or more occurrences of the preceding token (lazy / shortest match).',
  },
  '?': {
    label: 'Optional (?)',
    explanation: 'Matches 0 or 1 occurrence of the preceding token (greedy).',
  },
  '??': {
    label: 'Optional (Lazy)',
    explanation: 'Matches 0 or 1 occurrence of the preceding token (prefers 0 occurrences).',
  },
};
