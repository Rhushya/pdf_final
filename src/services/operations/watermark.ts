import { PDFDocument, rgb, StandardFonts, degrees } from 'pdf-lib';

export async function addWatermark(
    pdfFile: File,
    text: string,
    opacity: number = 0.3,
    position: 'center' | 'diagonal' = 'diagonal'
): Promise<Uint8Array> {
    const bytes = await pdfFile.arrayBuffer();
    const pdf = await PDFDocument.load(bytes, { ignoreEncryption: true });
    const helveticaFont = await pdf.embedFont(StandardFonts.Helvetica);

    const pages = pdf.getPages();

    for (const page of pages) {
        const { width, height } = page.getSize();
        const fontSize = Math.min(width, height) / 10;
        const textWidth = helveticaFont.widthOfTextAtSize(text, fontSize);

        if (position === 'diagonal') {
            page.drawText(text, {
                x: (width - textWidth) / 2,
                y: height / 2,
                size: fontSize,
                font: helveticaFont,
                color: rgb(0.5, 0.5, 0.5),
                opacity,
                rotate: degrees(-45),
            });
        } else {
            page.drawText(text, {
                x: (width - textWidth) / 2,
                y: height / 2,
                size: fontSize,
                font: helveticaFont,
                color: rgb(0.5, 0.5, 0.5),
                opacity,
            });
        }
    }

    return await pdf.save();
}
