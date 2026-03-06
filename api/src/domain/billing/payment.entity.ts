import { DomainEntity } from '@/common/domain';

export type PaymentMethod = 'cash' | 'card' | 'transfer';

export class Payment extends DomainEntity {
  constructor(
    id: string,
    public appointmentId: string,
    public amount: number,
    public method: PaymentMethod,
    public paidAt: Date | undefined,
    public receiptUrl: string | undefined,
    createdAt: Date,
    updatedAt: Date,
  ) {
    super(id, createdAt, updatedAt);
  }
}
