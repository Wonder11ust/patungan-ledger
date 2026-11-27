import { IsIn, IsInt, IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';
import { accountType } from '../../database/schema.js';
import type { AccountType } from '../ledger.types.js';

export class CreateAccountDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name: string;

  @IsIn(accountType.enumValues)
  type: AccountType;

  @IsOptional()
  @IsInt()
  contactId?: number;
}
