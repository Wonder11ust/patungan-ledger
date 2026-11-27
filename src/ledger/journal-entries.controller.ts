import { Body, Controller, Get, Param, ParseIntPipe, Post } from '@nestjs/common';
import { CreateJournalEntryDto, ReverseJournalEntryDto } from './dto/create-journal-entry.dto.js';
import { LedgerService } from './ledger.service.js';

/** Sengaja tidak ada @Put / @Patch / @Delete (kriteria Level 1). */
@Controller('journal-entries')
export class JournalEntriesController {
  constructor(private readonly ledger: LedgerService) {}

  @Post()
  create(@Body() dto: CreateJournalEntryDto) {
    return this.ledger.createJournalEntry({ ...dto, source: 'manual' });
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.ledger.findJournalEntry(id);
  }

  @Post(':id/reverse')
  reverse(@Param('id', ParseIntPipe) id: number, @Body() dto: ReverseJournalEntryDto) {
    return this.ledger.reverseJournalEntry(id, dto);
  }
}
