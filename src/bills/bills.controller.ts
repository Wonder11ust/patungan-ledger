import { Body, Controller, Get, Param, ParseIntPipe, Post } from '@nestjs/common';
import { BillsService } from './bills.service.js';
import { CreateBillDto, VoidBillDto } from './dto/create-bill.dto.js';

@Controller('bills')
export class BillsController {
  constructor(private readonly bills: BillsService) {}

  @Post()
  create(@Body() dto: CreateBillDto) {
    return this.bills.create(dto);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.bills.findOne(id);
  }

  @Post(':id/void')
  void(@Param('id', ParseIntPipe) id: number, @Body() dto: VoidBillDto) {
    return this.bills.void(id, dto);
  }
}
