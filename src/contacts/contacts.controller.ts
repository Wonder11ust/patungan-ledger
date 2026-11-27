import { Body, Controller, Get, Post } from '@nestjs/common';
import { ContactsService } from './contacts.service.js';
import { CreateContactDto } from './dto/create-contact.dto.js';

@Controller('contacts')
export class ContactsController {
  constructor(private readonly contacts: ContactsService) {}

  @Post()
  create(@Body() dto: CreateContactDto) {
    return this.contacts.create(dto);
  }

  @Get()
  findAll() {
    return this.contacts.findAll();
  }

  /** Siapa berutang berapa ke saya. */
  @Get('balances')
  getBalances() {
    return this.contacts.getBalances();
  }
}
