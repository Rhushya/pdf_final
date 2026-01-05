import { PDFDocument, degrees } from 'pdf-lib';

export async function rotatePDF(
    pdfFile: File,
    angle: 90 | 180 | 270,
    pageNumbers?: number[]
): Promise<Uint8Array> {
    const bytes = await pdfFile.arrayBuffer();
    const pdf = await PDFDocument.load(bytes, { ignoreEncryption: true });
    const pages = pdf.getPages();

    const pagesToRotate = pageNumbers
        ? pageNumbers.map(p => p - 1).filter(p => p >= 0 && p < pages.length)
        : pages.map((_, i) => i);

    pagesToRotate.forEach(pageIndex => {
        const page = pages[pageIndex];
        const currentRotation = page.getRotation().angle;
        page.setRotation(degrees(currentRotation + angle));
    });

    return await pdf.save();
}
