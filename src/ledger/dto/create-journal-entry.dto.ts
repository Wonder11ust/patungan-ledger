import { Type } from 'class-transformer';
import {
  IsArray,
  IsInt,
  IsISO8601,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  ValidateNested,
} from 'class-validator';

/**
 * DTO hanya memvalidasi BENTUK data (tipe, wajib/opsional).
 * Aturan domain (seimbang, satu sisi per baris, minimal berapa baris)
 * divalidasi di LedgerService, karena jalur split bill & pelunasan
 * juga menulis jurnal tanpa melewati DTO ini.
 */
export class PostingInputDto {
  @IsInt()
  accountId: number;

  @IsOptional()
  @IsInt()
  debit: number = 0;

  @IsOptional()
  @IsInt()
  kredit: number = 0;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  memo?: string;
}

export class CreateJournalEntryDto {
  @IsISO8601({ strict: true })
  entryDate: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  description: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PostingInputDto)
  postings: PostingInputDto[];
}

export class ReverseJournalEntryDto {
  @IsISO8601({ strict: true })
  entryDate: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  description?: string;
}
