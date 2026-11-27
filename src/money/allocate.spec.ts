import { Money } from './money.js';   // perhatikan: .js, bukan .ts

describe('allocate', () => {            // kelompok test
  it('case positif', () => {   // satu kasus
    // 1. Arrange: siapkan input

    // 2. Act: panggil yang diuji
    const hasil = new Money().allocate(100, [1, 3]);

    // 3. Assert: cek hasilnya
    expect(hasil).toStrictEqual([25, 75]);
  });

  it('edge case', () => {
    const hasil = new Money().allocate(2, [1, 1, 1]);

    // 3. Assert: cek hasilnya
    expect(hasil).toStrictEqual([1, 1, 0]);
  });

  it('edge case 2', () => {
    const hasil = new Money().allocate(5, [1, 1]);

    // 3. Assert: cek hasilnya
    expect(hasil).toStrictEqual([3, 2]);
  });

  it('negatif case', () => {
    expect(() => new Money().allocate(-300, [1, 1, 1])).toThrow();
  });
});
describe('allocate (tambahan)', () => {
  const allocate = (total: number, ratios: number[]) =>
    new Money().allocate(total, ratios);
  const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);

  it.each([
    [10, [1, 1, 1], [4, 3, 3]],
    [100_000, [1, 1, 1], [33_334, 33_333, 33_333]],
    [10, [1, 2, 4], [1, 3, 6]], // sisa jatuh ke indeks 1 & 2, bukan 0
    [1_000, [25_000, 60_000], [294, 706]],
    [10, [2, 2, 2], [4, 3, 3]], // skala rasio tidak mengubah hasil
    [1, [1, 1, 1], [1, 0, 0]],
    [0, [1, 2], [0, 0]],
    [7, [0, 1], [0, 7]], // rasio 0 boleh, asal tidak semuanya 0
  ])('allocate(%d, %j) → %j', (total, ratios, expected) => {
    const hasil = allocate(total, ratios);
    expect(hasil).toStrictEqual(expected);
    expect(sum(hasil)).toBe(total);
  });

  it('deterministik: input sama → output sama', () => {
    expect(allocate(1_000, [3, 7, 11])).toStrictEqual(
      allocate(1_000, [3, 7, 11]),
    );
  });

  it.each([
    ['total pecahan', 10.5, [1, 1]],
    ['rasio kosong', 10, []],
    ['semua rasio 0', 10, [0, 0]],
    ['rasio negatif', 10, [1, -1]],
    ['rasio pecahan', 10, [0.5, 0.5]],
    ['overflow', Number.MAX_SAFE_INTEGER, [2, 1]],
  ])('menolak %s', (_label, total, ratios) => {
    expect(() => allocate(total as number, ratios as number[])).toThrow();
  });
});

describe('allocate2', () => {
  it('allocate2', () => {
    const hasil = new Money().allocate(100, [1, 3]);

    // 3. Assert: cek hasilnya
    expect(hasil).toStrictEqual([25, 75]);
  })
})