export class Money {
    value: number;

    tambah(a: number, b: number): number {
        return a + b
    }

    kurang(a: number, b: number): number {
        return Math.abs(a - b)
    }

    /**
     * Membagi `totalValue` rupiah sesuai `vals` (rasio) dengan metode
     * largest remainder.
     *
     * Aturan sisa pembulatan:
     * 1. Setiap orang mendapat floor(total × rasio / jumlahRasio).
     * 2. Sisa (total − jumlah floor) dibagikan Rp1 per orang, mulai dari
     *    orang dengan pecahan terbuang terbesar.
     * 3. Jika pecahan seri, indeks lebih kecil didahulukan.
     *
     * Jaminan: hasil selalu integer, panjangnya = vals.length,
     * jumlahnya = totalValue, dan deterministik.
     */
    allocate(totalValue: number, vals: number[]): number[] {
        // --- Validasi input ---
        if (!Number.isSafeInteger(totalValue) || totalValue < 0) {
            throw new Error('totalValue harus integer rupiah >= 0');
        }
        if (vals.length === 0) {
            throw new Error('vals tidak boleh kosong');
        }
        for (const v of vals) {
            if (!Number.isSafeInteger(v) || v < 0) {
                throw new Error('setiap rasio harus integer >= 0');
            }
        }

        let sumVal = 0;
        for (const v of vals) {
            sumVal += v;
        }
        if (sumVal === 0) {
            throw new Error('jumlah rasio tidak boleh 0');
        }

        // --- Langkah 1-2: floor + catat pecahan terbuang ---
        // Pecahan terbuang disimpan sebagai SISA BAGI integer
        // ((total × v) % sumVal), bukan float (ideal − floor).
        // Urutannya identik, tapi tanpa risiko galat float.
        const result: number[] = [];
        const antrean: { index: number; pecahan: number }[] = [];
        let totalFloor = 0;

        for (const [index, v] of vals.entries()) {
            const pembilang = totalValue * v;
            if (!Number.isSafeInteger(pembilang)) {
                throw new Error('total × rasio terlalu besar untuk number');
            }
            const bagian = Math.floor(pembilang / sumVal);
            result.push(bagian);
            antrean.push({ index, pecahan: pembilang % sumVal });
            totalFloor += bagian;
        }

        // --- Langkah 3: sisa yang sebenarnya ---
        // Pasti 0 <= sisa < vals.length, karena setiap pecahan < 1 rupiah.
        const sisa = totalValue - totalFloor;

        // --- Langkah 4: urutkan antrean ---
        // Pecahan terbesar dulu. Jika seri, indeks kecil dulu (eksplisit,
        // tidak bergantung pada stabilitas sort).
        antrean.sort((a, b) => b.pecahan - a.pecahan || a.index - b.index);

        // --- Langkah 5: bagikan Rp1 per orang sesuai antrean ---
        for (let i = 0; i < sisa; i++) {
            result[antrean[i].index] += 1;
        }

        // --- Penjaga invariant 4 ---
        const jumlah = result.reduce((a, b) => a + b, 0);
        if (jumlah !== totalValue) {
            throw new Error(`invariant dilanggar: ${jumlah} !== ${totalValue}`);
        }

        return result;
    }

    //allocate(5,[1,1]) -> [3,2]
    //allocate(2,[1,1,1]) -> [1,1,0]
    //allocate(100,[1,3]) -> [25,75]
    allocate2(totalValue: number, vals: number[]): number[] {

        if (!Number.isSafeInteger(totalValue) || totalValue < 0) {
            throw new Error('totalValue harus integer rupiah >= 0');
        }

        if (vals.length === 0) {
            throw new Error('vals tidak boleh kosong');
        }
        let result: number[] = []
        let sumVal = 0;
        let sisa = 0;
        let totalFloor = 0;
        let antrian: { index: number, pecahan: number }[] = [];
        for (const v of vals) {
            if (!Number.isSafeInteger(v) || v < 0) {
                throw new Error('setiap rasio harus integer > 0')
            }
            sumVal += v;
        }

        if (sumVal === 0) {
            throw new Error('jumlah rasio tidak boleh 0')
        }

        for (const [i, v] of vals.entries()) {
            let pembilang = totalValue * v;
            if (!Number.isSafeInteger(pembilang)) {
                throw new Error('total × rasio terlalu besar untuk number');
            }
            const bagian = Math.floor(pembilang / sumVal);
            result.push(bagian);
            const pecahan = pembilang % sumVal;
            antrian.push({
                index: i,
                pecahan: pecahan
            })
            totalFloor += bagian;
        }
        antrian.sort((a, b) => b.pecahan - a.pecahan || a.index - b.index)

        sisa = totalValue - totalFloor;
        for (let i = 0; i < sisa; i++) {
            result[antrian[i].index] += 1
        }

        const jumlah = result.reduce((acc, val) => acc + val, 0)

        if (jumlah !== totalValue) {
            throw new Error('jumlah tidak sama')
        }

        return result
    }
}