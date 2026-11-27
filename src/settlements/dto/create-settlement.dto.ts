import { IsInt, IsISO8601 } from 'class-validator';

export class CreateSettlementDto {
  @IsInt()
  billId: number;

  /** Teman yang melunasi (atau yang kamu lunasi, jika dia yang menalangi). */
  @IsInt()
  contactId: number;

  @IsInt()
  amount: number;

  /** Akunmu tempat uang masuk/keluar, mis. Rekening Bank. */
  @IsInt()
  accountId: number;

  @IsISO8601({ strict: true })
  settledOn: string;
}
