import { createHash } from 'node:crypto';
import { Inject, Injectable, NotImplementedException } from '@nestjs/common';
import { DRIZZLE, type Database } from '../database/database.module.js';

export interface StoredResponse {
  status: number;
  body: unknown;
}

/** JSON dengan urutan key yang stabil, supaya {a,b} dan {b,a} menghasilkan hash yang sama. */
function stableStringify(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(stableStringify).join(',')}]`;
  if (value && typeof value === 'object') {
    const entries = Object.entries(value as Record<string, unknown>)
      .filter(([, v]) => v !== undefined)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([k, v]) => `${JSON.stringify(k)}:${stableStringify(v)}`);
    return `{${entries.join(',')}}`;
  }
  return JSON.stringify(value);
}

@Injectable()
export class IdempotencyService {
  constructor(@Inject(DRIZZLE) private readonly db: Database) {}

  hashRequest(body: unknown): string {
    return createHash('sha256').update(stableStringify(body)).digest('hex');
  }

  /**
   * TODO(kamu): jalankan `handler` paling banyak SEKALI per (endpoint, key). Level 3.
   *
   * Aturan dari QUESTS.md:
   * - key sama + payload sama → kembalikan respons yang tersimpan, TANPA menjalankan handler lagi.
   * - key sama + payload beda → tolak (UnprocessableEntityException, 422).
   *
   * Pertanyaan yang harus dijawab desainmu:
   * - Dua request dengan key sama datang BERSAMAAN. Keduanya cek "key belum ada" → keduanya jalan?
   *   Petunjuk: primary key (endpoint, key) di tabel idempotency_keys + INSERT ... ON CONFLICT.
   * - Request pertama masih diproses (response_status NULL), request kedua datang. Tunggu? Tolak (409)?
   * - Handler gagal (error). Key-nya dihapus supaya bisa dicoba lagi, atau disimpan sebagai gagal?
   * - Apakah handler dan penyimpanan respons perlu berada di transaksi yang sama?
   */
  async run<T>(
    endpoint: string,
    key: string,
    body: unknown,
    handler: () => Promise<T>,
  ): Promise<StoredResponse> {
    void endpoint;
    void key;
    void body;
    void handler;
    throw new NotImplementedException('TODO(kamu): IdempotencyService.run');
  }
}
