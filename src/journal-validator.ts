import { BadRequestException } from "@nestjs/common";
import { JournalEntryInput } from "./ledger/ledger.types.js";

export function validateJournal(input: JournalEntryInput): void {
    if (input.postings.length < 2) {
        throw new BadRequestException('Minimal 2 input');
    }

    let totalDebit = 0;
    let totalKredit = 0;

    for (const [index, post] of input.postings.entries()) {
        const baris = `Baris ${index + 1}`;

        if (!Number.isSafeInteger(post.debit) || !Number.isSafeInteger(post.kredit)) {
            throw new BadRequestException(`${baris}: debit dan kredit harus bilangan bulat rupiah`);
        }

        const satuSisi = (post.debit > 0 && post.kredit === 0) || (post.kredit > 0 && post.debit === 0);
        if (!satuSisi) {
            throw new BadRequestException(`${baris}: tepat satu sisi harus > 0, sisi lainnya 0`);
        }

        totalDebit += post.debit;
        totalKredit += post.kredit;
    }

    if (!Number.isSafeInteger(totalDebit) || !Number.isSafeInteger(totalKredit)) {
        throw new BadRequestException('Total jurnal terlalu besar');
    }

    if (totalDebit != totalKredit) {
        throw new BadRequestException(
            `Jurnal tidak seimbang: debit ${totalDebit}  ≠ kredit ${totalKredit}`
        );
    }
}