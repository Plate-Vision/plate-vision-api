import 'reflect-metadata';
import { describe, expect, it, jest } from '@jest/globals';
import { QueryRunner } from 'typeorm';
import { FindOneCustomerProvider } from '@modules/customer/domain/services/providers/find-one-customer.provider';
import { CustomerEntity } from '@modules/customer/domain/entities/customer.entity';
import { CustomerRepository } from '@modules/customer/infra/repositories/customer.repository';

const customer = { id: 7 } as CustomerEntity;
const findOne = (result: CustomerEntity | null) =>
  jest
    .fn<(...args: unknown[]) => Promise<CustomerEntity | null>>()
    .mockResolvedValue(result);

const providerWith = (repositoryFindOne: ReturnType<typeof findOne>) =>
  new FindOneCustomerProvider({
    manager: { findOne: repositoryFindOne },
  } as unknown as CustomerRepository);

const queryRunnerWith = (managerFindOne: ReturnType<typeof findOne>) =>
  ({ manager: { findOne: managerFindOne } }) as unknown as QueryRunner;

describe('Customer lookup by id', () => {
  it('reads through the repository when no transaction is given', async () => {
    const repositoryFindOne = findOne(customer);

    await expect(
      providerWith(repositoryFindOne).executeById({ id: 7 }),
    ).resolves.toBe(customer);
    expect(repositoryFindOne).toHaveBeenCalledWith({ where: { id: 7 } });
  });

  it('reads inside the given transaction without touching the repository', async () => {
    const repositoryFindOne = findOne(null);
    const managerFindOne = findOne(customer);

    await expect(
      providerWith(repositoryFindOne).executeById({
        id: 7,
        queryRunner: queryRunnerWith(managerFindOne),
      }),
    ).resolves.toBe(customer);
    expect(managerFindOne).toHaveBeenCalledWith(CustomerEntity, {
      where: { id: 7 },
    });
    expect(repositoryFindOne).not.toHaveBeenCalled();
  });

  it.each([
    ['without a transaction', undefined],
    ['inside a transaction', queryRunnerWith(findOne(null))],
  ])(
    'answers 404 when the customer does not exist %s',
    async (_, queryRunner) => {
      await expect(
        providerWith(findOne(null)).executeById({ id: 99, queryRunner }),
      ).rejects.toMatchObject({
        status: 404,
        message: 'Cliente não encontrado',
      });
    },
  );
});

describe('Customer lookup by uuid', () => {
  it('answers 404 when a valid uuid has no customer', async () => {
    await expect(
      providerWith(findOne(null)).execute({
        uuid: '123e4567-e89b-42d3-a456-426614174000',
      }),
    ).rejects.toMatchObject({ status: 404, message: 'Cliente não encontrado' });
  });
});
