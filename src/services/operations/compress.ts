import { PDFDocument } from 'pdf-lib';

export async function compressPDF(
    pdfFile: File,
    _level: 'low' | 'medium' | 'high' = 'medium'
): Promise<Uint8Array> {
    const bytes = await pdfFile.arrayBuffer();
    const pdf = await PDFDocument.load(bytes, { ignoreEncryption: true });

    // pdf-lib doesn't have advanced compression, but we can:
    // 1. Remove redundant data
    // 2. Re-encode the PDF which sometimes reduces size

    // Create a new PDF and copy pages (this can help reduce size)
    const compressedPdf = await PDFDocument.create();
    const pages = await compressedPdf.copyPages(pdf, pdf.getPageIndices());
    pages.forEach(page => compressedPdf.addPage(page));

    // Copy metadata
    compressedPdf.setTitle(pdf.getTitle() || '');
    compressedPdf.setAuthor(pdf.getAuthor() || '');
    compressedPdf.setSubject(pdf.getSubject() || '');

    return await compressedPdf.save({
        useObjectStreams: true, // This helps with compression
    });
}
