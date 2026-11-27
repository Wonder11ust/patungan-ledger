import { Type } from 'class-transformer';
import {
  ArrayNotEmpty,
  IsArray,
  IsIn,
  IsInt,
  IsISO8601,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  ValidateNested,
} from 'class-validator';
import { splitMethod } from '../../database/schema.js';
import type { SplitMethod } from '../split-calculator.js';

export class BillParticipantDto {
  @IsInt()
  contactId: number;

  /** Wajib untuk metode 'manual' (divalidasi di logika, bukan di DTO). */
  @IsOptional()
  @IsInt()
  manualAmount?: number;
}

export class BillItemDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name: string;

  /** Harga baris (sudah dikali qty), sebelum pajak & service. */
  @IsInt()
  amount: number;

  /** Kontak yang ikut menanggung item ini (dibagi rata di antara mereka). */
  @IsArray()
  @ArrayNotEmpty()
  @IsInt({ each: true })
  contactIds: number[];
}

export class CreateBillDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  description: string;

  @IsISO8601({ strict: true })
  billDate: string;

  @IsIn(splitMethod.enumValues)
  splitMethod: SplitMethod;

  /** Siapa yang membayar ke kasir (id kontak; dirimu = kontak "Saya"). */
  @IsInt()
  paidByContactId: number;

  /** Akunmu yang dipakai membayar. Wajib jika kamu yang membayar. */
  @IsOptional()
  @IsInt()
  paymentAccountId?: number;

  /** Akun beban untuk bagianmu, mis. "Pengeluaran: Nongkrong". */
  @IsInt()
  expenseAccountId: number;

  @IsOptional()
  @IsInt()
  taxAmount: number = 0;

  @IsOptional()
  @IsInt()
  serviceAmount: number = 0;

  /** Total di struk: sumber kebenaran. */
  @IsInt()
  totalAmount: number;

  @IsArray()
  @ArrayNotEmpty()
  @ValidateNested({ each: true })
  @Type(() => BillParticipantDto)
  participants: BillParticipantDto[];

  /** Wajib untuk metode 'per_item'. */
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => BillItemDto)
  items: BillItemDto[] = [];
}

export class VoidBillDto {
  @IsISO8601({ strict: true })
  voidDate: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  reason?: string;
}
