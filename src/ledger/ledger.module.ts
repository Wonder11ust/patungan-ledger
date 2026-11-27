import { Module } from '@nestjs/common';
import { AccountsController } from './accounts.controller.js';
import { AccountsService } from './accounts.service.js';
import { JournalEntriesController } from './journal-entries.controller.js';
import { LedgerService } from './ledger.service.js';

@Module({
  controllers: [AccountsController, JournalEntriesController],
  providers: [AccountsService, LedgerService],
  exports: [AccountsService, LedgerService],
})
export class LedgerModule {}
