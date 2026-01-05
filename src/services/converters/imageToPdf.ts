import { PDFDocument } from 'pdf-lib';

export async function imagesToPDF(imageFiles: File[]): Promise<Uint8Array> {
    const pdf = await PDFDocument.create();

    for (const file of imageFiles) {
        const bytes = await file.arrayBuffer();
        let image;

        if (file.type === 'image/png') {
            image = await pdf.embedPng(bytes);
        } else if (file.type === 'image/jpeg' || file.type === 'image/jpg') {
            image = await pdf.embedJpg(bytes);
        } else {
            // For other formats, convert to PNG using canvas
            const blob = await convertToSupportedFormat(file);
            const convertedBytes = await blob.arrayBuffer();
            image = await pdf.embedPng(convertedBytes);
        }

        // Create page with image dimensions
        const page = pdf.addPage([image.width, image.height]);
        page.drawImage(image, {
            x: 0,
            y: 0,
            width: image.width,
            height: image.height,
        });
    }

    return await pdf.save();
}

async function convertToSupportedFormat(file: File): Promise<Blob> {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => {
            const canvas = document.createElement('canvas');
            canvas.width = img.width;
            canvas.height = img.height;
            const ctx = canvas.getContext('2d');

            if (!ctx) {
                reject(new Error('Could not get canvas context'));
                return;
            }

            ctx.drawImage(img, 0, 0);
            canvas.toBlob(
                (blob) => {
                    if (blob) {
                        resolve(blob);
                    } else {
                        reject(new Error('Could not convert image'));
                    }
                },
                'image/png'
            );
        };

        img.onerror = () => reject(new Error('Could not load image'));
        img.src = URL.createObjectURL(file);
    });
}
