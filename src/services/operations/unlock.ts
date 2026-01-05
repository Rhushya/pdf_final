import { PDFDocument } from 'pdf-lib';

export async function unlockPDF(
    pdfFile: File,
    password: string
): Promise<Uint8Array> {
    const bytes = await pdfFile.arrayBuffer();

    // Load with the password
    const pdf = await PDFDocument.load(bytes, {
        password: password,
        ignoreEncryption: false
    });

    // Save without encryption
    return await pdf.save();
}
