import { Module } from '@nestjs/common';
import { BillsModule } from '../bills/bills.module.js';
import { IdempotencyService } from '../common/idempotency.service.js';
import { ContactsModule } from '../contacts/contacts.module.js';
import { LedgerModule } from '../ledger/ledger.module.js';
import { SettlementsController } from './settlements.controller.js';
import { SettlementsService } from './settlements.service.js';

@Module({
  imports: [LedgerModule, BillsModule, ContactsModule],
  controllers: [SettlementsController],
  providers: [SettlementsService, IdempotencyService],
})
export class SettlementsModule {}
