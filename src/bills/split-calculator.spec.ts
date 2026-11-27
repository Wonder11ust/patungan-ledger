// import { calculateSplit } from './split-calculator.js';

describe('calculateSplit (Level 2)', () => {
  describe('rata', () => {
    it.todo('Rp100.000 ke 3 orang → total bagian = Rp100.000 tepat');
    it.todo('hasil deterministik: input sama → output sama');
  });

  describe('per_item', () => {
    it.todo('A pesan kopi 25rb, B pesan makan 60rb, service 5% + pajak → total per orang pas dengan struk');
    it.todo('item yang dibagi berdua dibagi rata di antara keduanya');
    it.todo('pajak & service dibagi proporsional terhadap subtotal');
  });

  describe('manual', () => {
    it.todo('jumlah manualAmount ≠ totalAmount → ditolak');
  });

  describe('validasi', () => {
    it.todo('Σ item + pajak + service ≠ total struk → ditolak');
    it.todo('contactIds di item yang bukan peserta → ditolak');
  });

  describe('property-based', () => {
    it.todo('untuk 10.000 input acak, Σ shareAmount === totalAmount selalu');
  });
});
