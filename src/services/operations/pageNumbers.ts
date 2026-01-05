import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';

type Position = 'top-left' | 'top-center' | 'top-right' | 'bottom-left' | 'bottom-center' | 'bottom-right';

export async function addPageNumbers(
    pdfFile: File,
    position: Position = 'bottom-center',
    format: string = 'Page {n} of {total}'
): Promise<Uint8Array> {
    const bytes = await pdfFile.arrayBuffer();
    const pdf = await PDFDocument.load(bytes, { ignoreEncryption: true });
    const helveticaFont = await pdf.embedFont(StandardFonts.Helvetica);

    const pages = pdf.getPages();
    const totalPages = pages.length;
    const fontSize = 10;
    const margin = 30;

    pages.forEach((page, index) => {
        const { width, height } = page.getSize();
        const pageNumber = index + 1;

        const text = format
            .replace('{n}', pageNumber.toString())
            .replace('{total}', totalPages.toString());

        const textWidth = helveticaFont.widthOfTextAtSize(text, fontSize);

        let x: number;
        let y: number;

        // Calculate X position
        if (position.includes('left')) {
            x = margin;
        } else if (position.includes('right')) {
            x = width - textWidth - margin;
        } else {
            x = (width - textWidth) / 2;
        }

        // Calculate Y position
        if (position.includes('top')) {
            y = height - margin;
        } else {
            y = margin;
        }

        page.drawText(text, {
            x,
            y,
            size: fontSize,
            font: helveticaFont,
            color: rgb(0.3, 0.3, 0.3),
        });
    });

    return await pdf.save();
}
