import { HttpException, HttpStatus } from '@nestjs/common';

import { CustomerRepository } from '@modules/customer/infra/repositories/customer.repository';
import { CustomerEntity } from '../../entities/customer.entity';
import { QueryRunner } from 'typeorm';
import { validate as isUUID } from 'uuid';

const CUSTOMER_NOT_FOUND = 'Cliente não encontrado';

export class FindOneCustomerProvider {
  public constructor(private readonly customerRepository: CustomerRepository) {}

  public async execute(data: { uuid: string }): Promise<CustomerEntity> {
    if (!isUUID(data.uuid)) {
      throw this.notFound();
    }

    const customer = await this.customerRepository.manager.findOne({
      where: {
        uuid: data.uuid,
      },
      relations: ['userCreated', 'userUpdated'],
    });

    return this.existing(customer);
  }

  public async executeById(data: {
    id: number;
    queryRunner?: QueryRunner;
  }): Promise<CustomerEntity> {
    const customer = await this.findById(data.id, data.queryRunner);
    return this.existing(customer);
  }

  private findById(
    id: number,
    queryRunner?: QueryRunner,
  ): Promise<CustomerEntity | null> {
    if (queryRunner) {
      return queryRunner.manager.findOne(CustomerEntity, { where: { id } });
    }
    return this.customerRepository.manager.findOne({ where: { id } });
  }

  private existing(customer: CustomerEntity | null): CustomerEntity {
    if (!customer) {
      throw this.notFound();
    }
    return customer;
  }

  private notFound(): HttpException {
    return new HttpException(CUSTOMER_NOT_FOUND, HttpStatus.NOT_FOUND);
  }
}
