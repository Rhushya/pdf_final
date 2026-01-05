import * as pdfjsLib from 'pdfjs-dist';

interface TextItem {
    str: string;
    transform: number[];
}

export async function extractText(pdfFile: File): Promise<string> {
    const bytes = await pdfFile.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: bytes }).promise;
    let fullText = '';

    for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const content = await page.getTextContent();
        const pageText = content.items
            .map((item) => (item as TextItem).str)
            .join(' ');
        fullText += `--- Page ${i} ---\n${pageText}\n\n`;
    }

    return fullText;
}
