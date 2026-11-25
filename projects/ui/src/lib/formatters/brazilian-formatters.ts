export type DrxInputMask =
  | 'none'
  | 'cpf'
  | 'cnpj'
  | 'document'
  | 'cep'
  | 'phone'
  | 'rg';

export function onlyDigits(value: unknown): string {
  return String(value ?? '').replace(/\D/g, '');
}

export function formatCpf(value: unknown): string {
  const digits = onlyDigits(value).slice(0, 11);

  if (digits.length <= 3) return digits;
  if (digits.length <= 6) return `${digits.slice(0, 3)}.${digits.slice(3)}`;
  if (digits.length <= 9) {
    return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6)}`;
  }

  return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6, 9)}-${digits.slice(9)}`;
}

export function formatCnpj(value: unknown): string {
  const digits = onlyDigits(value).slice(0, 14);

  if (digits.length <= 2) return digits;
  if (digits.length <= 5) return `${digits.slice(0, 2)}.${digits.slice(2)}`;
  if (digits.length <= 8) {
    return `${digits.slice(0, 2)}.${digits.slice(2, 5)}.${digits.slice(5)}`;
  }
  if (digits.length <= 12) {
    return `${digits.slice(0, 2)}.${digits.slice(2, 5)}.${digits.slice(5, 8)}/${digits.slice(8)}`;
  }

  return `${digits.slice(0, 2)}.${digits.slice(2, 5)}.${digits.slice(5, 8)}/${digits.slice(8, 12)}-${digits.slice(12)}`;
}

export function formatDocument(value: unknown): string {
  const digits = onlyDigits(value);
  return digits.length <= 11 ? formatCpf(digits) : formatCnpj(digits);
}

export function formatPostalCode(value: unknown): string {
  const digits = onlyDigits(value).slice(0, 8);

  if (digits.length <= 5) return digits;

  return `${digits.slice(0, 5)}-${digits.slice(5)}`;
}

export function formatRg(value: unknown): string {
  const raw = String(value ?? '');
  const compact = raw.replace(/[.\s-]/g, '');

  // Aplica o formato paulista a entradas compat?veis.
  // Preserva documentos de outros formatos, inclusive os alfanum?ricos.
  if (!/^\d{0,9}$/.test(compact) && !/^\d{8}[xX]$/.test(compact)) {
    return raw;
  }

  const rg = compact.toUpperCase();
  if (rg.length <= 2) return rg;
  if (rg.length <= 5) return rg.slice(0, 2) + '.' + rg.slice(2);

  const base = rg.slice(0, 2) + '.' + rg.slice(2, 5) + '.' + rg.slice(5, 8);
  return rg.length === 9 ? base + '-' + rg.slice(8) : base;
}

export function formatPhone(value: unknown): string {
  const digits = onlyDigits(value).slice(0, 11);

  if (!digits) return '';
  if (digits.length <= 2) return `(${digits}`;

  const ddd = digits.slice(0, 2);
  const number = digits.slice(2);

  if (number.length <= 4) return `(${ddd}) ${number}`;

  if (digits.length <= 10) {
    return `(${ddd}) ${number.slice(0, 4)}-${number.slice(4)}`;
  }

  return `(${ddd}) ${number.slice(0, 5)}-${number.slice(5)}`;
}

export function applyBrazilianMask(
  value: unknown,
  mask: DrxInputMask | null | undefined,
): string {
  switch (mask) {
    case 'cpf':
      return formatCpf(value);
    case 'cnpj':
      return formatCnpj(value);
    case 'document':
      return formatDocument(value);
    case 'cep':
      return formatPostalCode(value);
    case 'phone':
      return formatPhone(value);
    case 'rg':
      return formatRg(value);
    case 'none':
    default:
      return String(value ?? '');
  }
}

export function isValidCpf(value: unknown): boolean {
  const digits = onlyDigits(value);

  if (digits.length !== 11 || /^(\d)\1{10}$/.test(digits)) {
    return false;
  }

  const numbers = [...digits].map(Number);

  let sum = 0;
  for (let index = 0; index < 9; index += 1) {
    sum += numbers[index] * (10 - index);
  }

  let remainder = sum % 11;
  const firstDigit = remainder < 2 ? 0 : 11 - remainder;

  if (numbers[9] !== firstDigit) {
    return false;
  }

  sum = 0;
  for (let index = 0; index < 10; index += 1) {
    sum += numbers[index] * (11 - index);
  }

  remainder = sum % 11;
  const secondDigit = remainder < 2 ? 0 : 11 - remainder;

  return numbers[10] === secondDigit;
}

export function isValidCnpj(value: unknown): boolean {
  const digits = onlyDigits(value);

  if (digits.length !== 14 || /^(\d)\1{13}$/.test(digits)) {
    return false;
  }

  const numbers = [...digits].map(Number);
  const firstWeights = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
  const secondWeights = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];

  let sum = firstWeights.reduce(
    (accumulator, weight, index) => accumulator + numbers[index] * weight,
    0,
  );

  let remainder = sum % 11;
  const firstDigit = remainder < 2 ? 0 : 11 - remainder;

  if (numbers[12] !== firstDigit) {
    return false;
  }

  sum = secondWeights.reduce(
    (accumulator, weight, index) => accumulator + numbers[index] * weight,
    0,
  );

  remainder = sum % 11;
  const secondDigit = remainder < 2 ? 0 : 11 - remainder;

  return numbers[13] === secondDigit;
}
