import { describe, expect, it } from 'vitest';

import {
  applyBrazilianMask,
  formatCnpj,
  formatCpf,
  formatDocument,
  formatPhone,
  formatPostalCode,
  isValidCnpj,
  isValidCpf,
} from './brazilian-formatters';

describe('brazilian formatters', () => {
  it('formats CPF', () => {
    expect(formatCpf('52998224725')).toBe('529.982.247-25');
  });

  it('formats CNPJ', () => {
    expect(formatCnpj('11222333000181')).toBe('11.222.333/0001-81');
  });

  it('formats document dynamically', () => {
    expect(formatDocument('52998224725')).toBe('529.982.247-25');
    expect(formatDocument('11222333000181')).toBe('11.222.333/0001-81');
  });

  it('formats CEP', () => {
    expect(formatPostalCode('04121000')).toBe('04121-000');
  });

  it('formats fixed and mobile phones', () => {
    expect(formatPhone('1130833391')).toBe('(11) 3083-3391');
    expect(formatPhone('11999998888')).toBe('(11) 99999-8888');
  });

  it('applies a configured mask', () => {
    expect(applyBrazilianMask('04121000', 'cep')).toBe('04121-000');
  });

  it('validates CPF check digits and rejects repeated sequences', () => {
    expect(isValidCpf('529.982.247-25')).toBe(true);
    expect(isValidCpf('529.982.247-24')).toBe(false);
    expect(isValidCpf('111.111.111-11')).toBe(false);
  });

  it('validates CNPJ check digits and rejects repeated sequences', () => {
    expect(isValidCnpj('11.222.333/0001-81')).toBe(true);
    expect(isValidCnpj('11.222.333/0001-82')).toBe(false);
    expect(isValidCnpj('11.111.111/1111-11')).toBe(false);
  });
});
