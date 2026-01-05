export type PDFOperation =
    | 'merge'
    | 'split'
    | 'rotate'
    | 'compress'
    | 'watermark'
    | 'pageNumbers'
    | 'extractText'
    | 'extractImages'
    | 'extractTables'
    | 'protect'
    | 'unlock'
    | 'imageToPdf'
    | 'pdfToImage'
    | 'pdfToWord';

export interface Tool {
    id: PDFOperation;
    name: string;
    description: string;
    icon: string;
    category: 'organize' | 'enhance' | 'extract' | 'convert' | 'security';
    acceptMultiple?: boolean;
    acceptedTypes?: string[];
}

export interface ProcessingOptions {
    // Rotate options
    rotateAngle?: 90 | 180 | 270;

    // Split options
    splitPages?: number[];
    splitMode?: 'pages' | 'range' | 'all';

    // Watermark options
    watermarkText?: string;
    watermarkOpacity?: number;
    watermarkPosition?: 'center' | 'diagonal';

    // Page numbers options
    pageNumberPosition?: 'top-left' | 'top-center' | 'top-right' | 'bottom-left' | 'bottom-center' | 'bottom-right';
    pageNumberFormat?: string;

    // Compress options
    compressionLevel?: 'low' | 'medium' | 'high';

    // Image conversion options
    imageFormat?: 'jpg' | 'png';
    imageDpi?: number;
    imageQuality?: number;

    // Protection options
    password?: string;

    // Unlock options
    unlockPassword?: string;
}

export interface ProcessingResult {
    success: boolean;
    data?: Uint8Array | Blob | Blob[] | string;
    filename?: string;
    error?: string;
}

export interface ToastMessage {
    id: string;
    type: 'success' | 'error';
    message: string;
}
