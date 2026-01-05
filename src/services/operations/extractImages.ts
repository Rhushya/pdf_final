import * as pdfjsLib from 'pdfjs-dist';

export async function extractImages(pdfFile: File): Promise<Blob[]> {
    const bytes = await pdfFile.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: bytes }).promise;
    const images: Blob[] = [];

    for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const operatorList = await page.getOperatorList();

        for (let j = 0; j < operatorList.fnArray.length; j++) {
            if (
                operatorList.fnArray[j] === pdfjsLib.OPS.paintImageXObject ||
                operatorList.fnArray[j] === pdfjsLib.OPS.paintJpegXObject
            ) {
                try {
                    const imgName = operatorList.argsArray[j][0];
                    const commonObjs = page.commonObjs;
                    const objs = page.objs;

                    let imgData: ImageBitmap | undefined;

                    try {
                        imgData = await commonObjs.get(imgName) as ImageBitmap | undefined;
                    } catch {
                        try {
                            imgData = await objs.get(imgName) as ImageBitmap | undefined;
                        } catch {
                            continue;
                        }
                    }

                    if (imgData && 'width' in imgData && 'height' in imgData) {
                        const canvas = document.createElement('canvas');
                        canvas.width = imgData.width;
                        canvas.height = imgData.height;
                        const ctx = canvas.getContext('2d');

                        if (ctx) {
                            ctx.drawImage(imgData, 0, 0);
                            const blob = await new Promise<Blob>((resolve) =>
                                canvas.toBlob((b) => resolve(b!), 'image/png')
                            );
                            images.push(blob);
                        }
                    }
                } catch {
                    // Skip problematic images
                    continue;
                }
            }
        }
    }

    // If no embedded images found, convert pages to images
    if (images.length === 0) {
        for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);
            const viewport = page.getViewport({ scale: 1.5 });

            const canvas = document.createElement('canvas');
            canvas.width = viewport.width;
            canvas.height = viewport.height;
            const ctx = canvas.getContext('2d');

            if (ctx) {
                await page.render({
                    canvasContext: ctx,
                    viewport
                }).promise;

                const blob = await new Promise<Blob>((resolve) =>
                    canvas.toBlob((b) => resolve(b!), 'image/png')
                );
                images.push(blob);
            }
        }
    }

    return images;
}
