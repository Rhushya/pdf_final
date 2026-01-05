import * as pdfjsLib from 'pdfjs-dist';
import { Document, Packer, Paragraph, TextRun } from 'docx';

interface TextItem {
    str: string;
    transform: number[];
}

export async function pdfToWord(pdfFile: File): Promise<Blob> {
    const bytes = await pdfFile.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: bytes }).promise;

    const paragraphs: Paragraph[] = [];

    for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const content = await page.getTextContent();
        const items = content.items as TextItem[];

        // Add page header
        paragraphs.push(
            new Paragraph({
                children: [
                    new TextRun({
                        text: `Page ${i}`,
                        bold: true,
                        size: 28,
                    }),
                ],
                spacing: { before: 400, after: 200 },
            })
        );

        // Group text by lines (similar Y position)
        const rowTolerance = 5;
        const lines: Map<number, TextItem[]> = new Map();

        items.forEach(item => {
            if (!item.str.trim()) return;
            const y = Math.round(item.transform[5] / rowTolerance) * rowTolerance;
            if (!lines.has(y)) {
                lines.set(y, []);
            }
            lines.get(y)!.push(item);
        });

        // Sort lines by Y position (descending for PDF)
        const sortedLines = Array.from(lines.entries())
            .sort((a, b) => b[0] - a[0]);

        // Create paragraphs from lines
        sortedLines.forEach(([, lineItems]) => {
            const sortedItems = lineItems.sort((a, b) => a.transform[4] - b.transform[4]);
            const lineText = sortedItems.map(item => item.str).join(' ');

            if (lineText.trim()) {
                paragraphs.push(
                    new Paragraph({
                        children: [
                            new TextRun({
                                text: lineText,
                                size: 24,
                            }),
                        ],
                        spacing: { after: 120 },
                    })
                );
            }
        });

        // Add page break between pages (except last page)
        if (i < pdf.numPages) {
            paragraphs.push(
                new Paragraph({
                    children: [],
                    pageBreakBefore: true,
                })
            );
        }
    }

    const doc = new Document({
        sections: [
            {
                properties: {},
                children: paragraphs,
            },
        ],
    });

    return await Packer.toBlob(doc);
}
