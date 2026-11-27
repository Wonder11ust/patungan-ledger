import {
  BadRequestException,
  Body,
  Controller,
  Headers,
  Post,
  Res,
} from '@nestjs/common';
import type { Response } from 'express';
import { IdempotencyService } from '../common/idempotency.service.js';
import { CreateSettlementDto } from './dto/create-settlement.dto.js';
import { SettlementsService } from './settlements.service.js';

@Controller('settlements')
export class SettlementsController {
  constructor(
    private readonly settlements: SettlementsService,
    private readonly idempotency: IdempotencyService,
  ) {}

  /**
   * Header `Idempotency-Key` wajib. Klien membuat key unik (mis. UUID) per
   * aksi pelunasan, dan MENGIRIM KEY YANG SAMA saat retry.
   */
  @Post()
  async create(
    @Headers('idempotency-key') key: string | undefined,
    @Body() dto: CreateSettlementDto,
    @Res() res: Response,
  ) {
    if (!key) {
      throw new BadRequestException('Header Idempotency-Key wajib diisi');
    }
    const stored = await this.idempotency.run('POST /settlements', key, dto, () =>
      this.settlements.create(dto),
    );
    res.status(stored.status).json(stored.body);
  }
}
