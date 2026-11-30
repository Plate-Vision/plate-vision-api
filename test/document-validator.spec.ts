import 'reflect-metadata';
import { describe, expect, it } from '@jest/globals';
import { ValidationArguments } from 'class-validator';
import { IsDocumentConstraint } from '@modules/customer/application/validators/is-document.validator';
import { ECustomerType } from '@modules/customer/domain/enums/customer-type.enum';

const args = (type?: ECustomerType | string) =>
  ({ object: { type } }) as ValidationArguments;

describe('Customer document validator', () => {
  const validator = new IsDocumentConstraint();

  it.each([
    [ECustomerType.FI, '123.456.789-01', true],
    [ECustomerType.FI, '123', false],
    [ECustomerType.JU, '12.345.678/0001-90', true],
    [ECustomerType.JU, '123', false],
    ['unknown', '123', false],
    ['toString', '123', false],
    [undefined, '123', true],
    [ECustomerType.FI, '', true],
  ])('validates type %s and document %s as %p', (type, document, valid) => {
    expect(validator.validate(document, args(type))).toBe(valid);
  });

  it.each([
    [
      ECustomerType.FI,
      'O CPF (documento) para cliente físico deve conter 11 dígitos.',
    ],
    [
      ECustomerType.JU,
      'O CNPJ (documento) para cliente jurídico deve conter 14 dígitos.',
    ],
    ['unknown', 'Tipo de cliente inválido para validação do documento.'],
    ['toString', 'Tipo de cliente inválido para validação do documento.'],
    [undefined, 'Tipo de cliente inválido para validação do documento.'],
  ])('explains a rejected document for %s', (type, message) => {
    expect(validator.defaultMessage(args(type))).toBe(message);
  });

  it.each([
    [ECustomerType.FI, '1234567890', false],
    [ECustomerType.FI, '123456789012', false],
    [ECustomerType.JU, '1234567890123', false],
    [ECustomerType.JU, '123456789012345', false],
  ])(
    'rejects %s documents with one digit too few or too many (%s)',
    (type, document, valid) => {
      expect(validator.validate(document, args(type))).toBe(valid);
    },
  );
});
