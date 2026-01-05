import * as pdfjsLib from 'pdfjs-dist';

export async function pdfToImages(
    pdfFile: File,
    dpi: number = 150,
    format: 'jpg' | 'png' = 'jpg',
    quality: number = 0.9
): Promise<Blob[]> {
    const bytes = await pdfFile.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: bytes }).promise;
    const scale = dpi / 72; // PDF default is 72 DPI
    const images: Blob[] = [];

    for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const viewport = page.getViewport({ scale });

        const canvas = document.createElement('canvas');
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        const ctx = canvas.getContext('2d');

        if (!ctx) {
            throw new Error('Could not get canvas context');
        }

        // Set white background for JPG
        if (format === 'jpg') {
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
        }

        await page.render({
            canvasContext: ctx,
            viewport
        }).promise;

        const mimeType = format === 'jpg' ? 'image/jpeg' : 'image/png';
        const blob = await new Promise<Blob>((resolve, reject) => {
            canvas.toBlob(
                (b) => {
                    if (b) {
                        resolve(b);
                    } else {
                        reject(new Error('Could not create image blob'));
                    }
                },
                mimeType,
                format === 'jpg' ? quality : undefined
            );
        });

        images.push(blob);
    }

    return images;
}
