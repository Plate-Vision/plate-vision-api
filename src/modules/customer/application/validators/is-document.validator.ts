import {
  ValidatorConstraint,
  ValidatorConstraintInterface,
  ValidationArguments,
} from 'class-validator';
import { ECustomerType } from '../../domain/enums/customer-type.enum';
import { CreateCustomerDTO } from '../../domain/dtos/create-customer.dto';

interface DocumentRule {
  digits: number;
  message: string;
}

const CPF_DIGITS = 11;
const CNPJ_DIGITS = 14;

const DOCUMENT_RULES = new Map<string, DocumentRule>([
  [
    ECustomerType.FI,
    {
      digits: CPF_DIGITS,
      message: `O CPF (documento) para cliente físico deve conter ${CPF_DIGITS} dígitos.`,
    },
  ],
  [
    ECustomerType.JU,
    {
      digits: CNPJ_DIGITS,
      message: `O CNPJ (documento) para cliente jurídico deve conter ${CNPJ_DIGITS} dígitos.`,
    },
  ],
]);

const INVALID_TYPE_MESSAGE =
  'Tipo de cliente inválido para validação do documento.';

@ValidatorConstraint({ name: 'isDocument', async: false })
export class IsDocumentConstraint implements ValidatorConstraintInterface {
  validate(document: string, args: ValidationArguments) {
    const type = this.customerType(args);

    if (!type || !document) {
      return true;
    }

    const rule = DOCUMENT_RULES.get(type);
    if (!rule) {
      return false;
    }

    return document.replace(/\D/g, '').length === rule.digits;
  }

  defaultMessage(args: ValidationArguments) {
    const rule = DOCUMENT_RULES.get(this.customerType(args));
    return rule ? rule.message : INVALID_TYPE_MESSAGE;
  }

  private customerType(args: ValidationArguments) {
    return (args.object as CreateCustomerDTO).type;
  }
}
