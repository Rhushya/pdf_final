import { PDFDocument } from 'pdf-lib';

export async function protectPDF(
    pdfFile: File,
    userPassword: string,
    ownerPassword?: string
): Promise<Uint8Array> {
    const bytes = await pdfFile.arrayBuffer();
    const pdf = await PDFDocument.load(bytes, { ignoreEncryption: true });

    return await pdf.save({
        userPassword: userPassword,
        ownerPassword: ownerPassword || userPassword,
    });
}
