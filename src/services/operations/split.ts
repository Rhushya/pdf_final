import { PDFDocument } from 'pdf-lib';

export async function splitPDF(
    pdfFile: File,
    pageNumbers: number[],
    mode: 'pages' | 'range' | 'all' = 'pages'
): Promise<Uint8Array[]> {
    const bytes = await pdfFile.arrayBuffer();
    const pdf = await PDFDocument.load(bytes, { ignoreEncryption: true });
    const totalPages = pdf.getPageCount();
    const results: Uint8Array[] = [];

    let pagesToExtract: number[] = [];

    if (mode === 'all') {
        pagesToExtract = Array.from({ length: totalPages }, (_, i) => i + 1);
    } else if (mode === 'range' && pageNumbers.length === 2) {
        const start = Math.max(1, pageNumbers[0]);
        const end = Math.min(totalPages, pageNumbers[1]);
        for (let i = start; i <= end; i++) {
            pagesToExtract.push(i);
        }
    } else {
        pagesToExtract = pageNumbers.filter(p => p >= 1 && p <= totalPages);
    }

    for (const pageNum of pagesToExtract) {
        const newPdf = await PDFDocument.create();
        const [page] = await newPdf.copyPages(pdf, [pageNum - 1]);
        newPdf.addPage(page);
        results.push(await newPdf.save());
    }

    return results;
}

export async function splitPDFToSingle(pdfFile: File): Promise<Uint8Array[]> {
    const bytes = await pdfFile.arrayBuffer();
    const pdf = await PDFDocument.load(bytes, { ignoreEncryption: true });
    const totalPages = pdf.getPageCount();
    const results: Uint8Array[] = [];

    for (let i = 0; i < totalPages; i++) {
        const newPdf = await PDFDocument.create();
        const [page] = await newPdf.copyPages(pdf, [i]);
        newPdf.addPage(page);
        results.push(await newPdf.save());
    }

    return results;
}
