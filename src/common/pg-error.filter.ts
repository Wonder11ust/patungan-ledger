import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { Response } from 'express';

/**
 * Menerjemahkan error constraint PostgreSQL menjadi respons HTTP yang jelas,
 * supaya pelanggaran CHECK/FK/UNIQUE tidak muncul sebagai 500.
 *
 * Kode error: https://www.postgresql.org/docs/current/errcodes-appendix.html
 */
const PG_ERRORS: Record<string, { status: HttpStatus; message: string }> = {
  '23514': { status: HttpStatus.UNPROCESSABLE_ENTITY, message: 'Melanggar CHECK constraint' },
  '23503': { status: HttpStatus.UNPROCESSABLE_ENTITY, message: 'Data yang dirujuk tidak ada atau masih dipakai' },
  '23505': { status: HttpStatus.CONFLICT, message: 'Data sudah ada (duplikat)' },
  '23502': { status: HttpStatus.UNPROCESSABLE_ENTITY, message: 'Kolom wajib tidak boleh kosong' },
};

interface PgLikeError {
  code?: string;
  constraint?: string;
  detail?: string;
}

/** Drizzle membungkus error pg di `cause`; cek keduanya. */
function findPgError(err: unknown): PgLikeError | undefined {
  let current: unknown = err;
  for (let depth = 0; depth < 3 && current; depth++) {
    const candidate = current as PgLikeError & { cause?: unknown };
    if (typeof candidate.code === 'string' && candidate.code in PG_ERRORS) {
      return candidate;
    }
    current = candidate.cause;
  }
  return undefined;
}

@Catch()
export class PgErrorFilter implements ExceptionFilter {
  private readonly logger = new Logger(PgErrorFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const res = host.switchToHttp().getResponse<Response>();

    if (exception instanceof HttpException) {
      res.status(exception.getStatus()).json(exception.getResponse());
      return;
    }

    const pgError = findPgError(exception);
    if (pgError?.code) {
      const mapped = PG_ERRORS[pgError.code];
      res.status(mapped.status).json({
        statusCode: mapped.status,
        message: mapped.message,
        constraint: pgError.constraint,
        detail: pgError.detail,
      });
      return;
    }

    this.logger.error(exception);
    res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      message: 'Internal server error',
    });
  }
}
