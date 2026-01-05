import * as pdfjsLib from 'pdfjs-dist';

interface TextItem {
    str: string;
    transform: number[];
    width: number;
    height: number;
}

interface TableRow {
    cells: string[];
}

export async function extractTables(pdfFile: File): Promise<string> {
    const bytes = await pdfFile.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: bytes }).promise;
    let output = '';

    for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const content = await page.getTextContent();
        const items = content.items as TextItem[];

        if (items.length === 0) continue;

        // Group items by approximate Y position (rows)
        const rowTolerance = 5;
        const rows: Map<number, TextItem[]> = new Map();

        items.forEach(item => {
            const y = Math.round(item.transform[5] / rowTolerance) * rowTolerance;
            if (!rows.has(y)) {
                rows.set(y, []);
            }
            rows.get(y)!.push(item);
        });

        // Sort rows by Y position (descending - PDF coordinates)
        const sortedRows = Array.from(rows.entries())
            .sort((a, b) => b[0] - a[0]);

        // Convert to table format
        const tableRows: TableRow[] = sortedRows.map(([, items]) => {
            // Sort items by X position
            const sortedItems = items.sort((a, b) => a.transform[4] - b.transform[4]);
            return { cells: sortedItems.map(item => item.str.trim()).filter(s => s) };
        });

        if (tableRows.length > 0) {
            output += `\n--- Page ${i} ---\n\n`;

            // Output as markdown table if consistent column count
            const maxCols = Math.max(...tableRows.map(r => r.cells.length));

            if (maxCols > 1 && maxCols <= 10) {
                // Create markdown table
                tableRows.forEach((row, idx) => {
                    const paddedCells = [...row.cells];
                    while (paddedCells.length < maxCols) {
                        paddedCells.push('');
                    }
                    output += '| ' + paddedCells.join(' | ') + ' |\n';

                    // Add header separator after first row
                    if (idx === 0) {
                        output += '| ' + paddedCells.map(() => '---').join(' | ') + ' |\n';
                    }
                });
            } else {
                // Output as text
                tableRows.forEach(row => {
                    output += row.cells.join('\t') + '\n';
                });
            }
        }
    }

    return output || 'No table-like content detected in this PDF.';
}
