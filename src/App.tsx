import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { saveAs } from 'file-saver';
import JSZip from 'jszip';
import {
    Merge,
    Scissors,
    RotateCw,
    Minimize2,
    Droplets,
    Hash,
    FileText,
    Image,
    Table,
    Lock,
    Unlock,
    ImagePlus,
    FileImage,
    FileType,
    X,
    Upload,
    Trash2,
    ArrowRight,
    Shield,
    Zap,
    Globe,
    Download,
    Sparkles,
    ChevronDown,
    Check,
    AlertCircle,
    Layers,
    Wand2,
    FileOutput,
    FolderOpen,
} from 'lucide-react';
import type { Tool, PDFOperation, ToastMessage, ProcessingOptions } from './types/pdf';
import * as pdfService from './services/pdfService';

// Tool definitions
const tools: Tool[] = [
    // Organize
    { id: 'merge', name: 'Merge PDFs', description: 'Combine multiple PDFs into one document', icon: 'Merge', category: 'organize', acceptMultiple: true },
    { id: 'split', name: 'Split PDF', description: 'Extract specific pages from a PDF', icon: 'Scissors', category: 'organize' },
    { id: 'rotate', name: 'Rotate Pages', description: 'Rotate pages by 90°, 180°, or 270°', icon: 'RotateCw', category: 'organize' },

    // Enhance
    { id: 'compress', name: 'Compress PDF', description: 'Reduce file size while maintaining quality', icon: 'Minimize2', category: 'enhance' },
    { id: 'watermark', name: 'Add Watermark', description: 'Add custom text watermarks to pages', icon: 'Droplets', category: 'enhance' },
    { id: 'pageNumbers', name: 'Page Numbers', description: 'Insert page numbers at any position', icon: 'Hash', category: 'enhance' },

    // Extract
    { id: 'extractText', name: 'Extract Text', description: 'Export text content to TXT file', icon: 'FileText', category: 'extract' },
    { id: 'extractImages', name: 'Extract Images', description: 'Pull all embedded images as ZIP', icon: 'Image', category: 'extract' },
    { id: 'extractTables', name: 'Extract Tables', description: 'Export tables as markdown format', icon: 'Table', category: 'extract' },

    // Convert
    { id: 'imageToPdf', name: 'Image to PDF', description: 'Convert JPG, PNG images to PDF', icon: 'ImagePlus', category: 'convert', acceptMultiple: true, acceptedTypes: ['image/*'] },
    { id: 'pdfToImage', name: 'PDF to Images', description: 'Convert PDF pages to JPG/PNG', icon: 'FileImage', category: 'convert' },
    { id: 'pdfToWord', name: 'PDF to Word', description: 'Convert PDF to editable DOCX', icon: 'FileType', category: 'convert' },

    // Security
    { id: 'protect', name: 'Protect PDF', description: 'Password-protect your PDF files', icon: 'Lock', category: 'security' },
    { id: 'unlock', name: 'Unlock PDF', description: 'Remove password from PDF files', icon: 'Unlock', category: 'security' },
];

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
    Merge,
    Scissors,
    RotateCw,
    Minimize2,
    Droplets,
    Hash,
    FileText,
    Image,
    Table,
    ImagePlus,
    FileImage,
    FileType,
    Lock,
    Unlock,
};

const categoryIcons: Record<string, React.ComponentType<{ className?: string }>> = {
    organize: Layers,
    enhance: Wand2,
    extract: FileOutput,
    convert: FolderOpen,
    security: Shield,
};

const categoryNames: Record<string, string> = {
    organize: 'Organize',
    enhance: 'Enhance',
    extract: 'Extract',
    convert: 'Convert',
    security: 'Security',
};

function App() {
    const [scrolled, setScrolled] = useState(false);
    const [selectedTool, setSelectedTool] = useState<Tool | null>(null);
    const [files, setFiles] = useState<File[]>([]);
    const [processing, setProcessing] = useState(false);
    const [options, setOptions] = useState<ProcessingOptions>({});
    const [toasts, setToasts] = useState<ToastMessage[]>([]);
    const [dragActive, setDragActive] = useState(false);
    const toolsSectionRef = useRef<HTMLElement>(null);

    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 50);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const addToast = useCallback((type: 'success' | 'error', message: string) => {
        const id = Date.now().toString();
        setToasts(prev => [...prev, { id, type, message }]);
        setTimeout(() => {
            setToasts(prev => prev.filter(t => t.id !== id));
        }, 4000);
    }, []);

    const scrollToTools = () => {
        toolsSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    const handleDrag = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === 'dragenter' || e.type === 'dragover') {
            setDragActive(true);
        } else if (e.type === 'dragleave') {
            setDragActive(false);
        }
    }, []);

    const handleDrop = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);

        const droppedFiles = Array.from(e.dataTransfer.files);
        if (droppedFiles.length > 0) {
            if (selectedTool?.acceptMultiple) {
                setFiles(prev => [...prev, ...droppedFiles]);
            } else {
                setFiles(droppedFiles.slice(0, 1));
            }
        }
    }, [selectedTool]);

    const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFiles = Array.from(e.target.files || []);
        if (selectedFiles.length > 0) {
            if (selectedTool?.acceptMultiple) {
                setFiles(prev => [...prev, ...selectedFiles]);
            } else {
                setFiles(selectedFiles.slice(0, 1));
            }
        }
        e.target.value = '';
    }, [selectedTool]);

    const removeFile = useCallback((index: number) => {
        setFiles(prev => prev.filter((_, i) => i !== index));
    }, []);

    const clearFiles = useCallback(() => {
        setFiles([]);
    }, []);

    const closeModal = useCallback(() => {
        setSelectedTool(null);
        setFiles([]);
        setOptions({});
    }, []);

    const formatFileSize = (bytes: number): string => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

    const processFiles = async () => {
        if (!selectedTool || files.length === 0) return;

        setProcessing(true);
        try {
            let result: Uint8Array | Blob | Blob[] | string;
            let filename: string;

            switch (selectedTool.id as PDFOperation) {
                case 'merge':
                    result = await pdfService.mergePDFs(files);
                    filename = 'merged.pdf';
                    saveAs(new Blob([result], { type: 'application/pdf' }), filename);
                    break;

                case 'split':
                    const splitResult = await pdfService.splitPDFToSingle(files[0]);
                    if (splitResult.length === 1) {
                        saveAs(new Blob([splitResult[0]], { type: 'application/pdf' }), 'page_1.pdf');
                    } else {
                        const zip = new JSZip();
                        splitResult.forEach((pdf, i) => {
                            zip.file(`page_${i + 1}.pdf`, pdf);
                        });
                        const zipBlob = await zip.generateAsync({ type: 'blob' });
                        saveAs(zipBlob, 'split_pages.zip');
                    }
                    break;

                case 'rotate':
                    result = await pdfService.rotatePDF(files[0], options.rotateAngle || 90);
                    filename = 'rotated.pdf';
                    saveAs(new Blob([result], { type: 'application/pdf' }), filename);
                    break;

                case 'compress':
                    result = await pdfService.compressPDF(files[0], options.compressionLevel || 'medium');
                    filename = 'compressed.pdf';
                    saveAs(new Blob([result], { type: 'application/pdf' }), filename);
                    break;

                case 'watermark':
                    result = await pdfService.addWatermark(
                        files[0],
                        options.watermarkText || 'WATERMARK',
                        options.watermarkOpacity || 0.3,
                        options.watermarkPosition || 'diagonal'
                    );
                    filename = 'watermarked.pdf';
                    saveAs(new Blob([result], { type: 'application/pdf' }), filename);
                    break;

                case 'pageNumbers':
                    result = await pdfService.addPageNumbers(
                        files[0],
                        options.pageNumberPosition || 'bottom-center',
                        options.pageNumberFormat || 'Page {n} of {total}'
                    );
                    filename = 'numbered.pdf';
                    saveAs(new Blob([result], { type: 'application/pdf' }), filename);
                    break;

                case 'extractText':
                    const text = await pdfService.extractText(files[0]);
                    saveAs(new Blob([text], { type: 'text/plain' }), 'extracted_text.txt');
                    break;

                case 'extractImages':
                    const images = await pdfService.extractImages(files[0]);
                    if (images.length === 1) {
                        saveAs(images[0], 'image_1.png');
                    } else {
                        const imgZip = new JSZip();
                        images.forEach((img, i) => {
                            imgZip.file(`image_${i + 1}.png`, img);
                        });
                        const imgZipBlob = await imgZip.generateAsync({ type: 'blob' });
                        saveAs(imgZipBlob, 'extracted_images.zip');
                    }
                    break;

                case 'extractTables':
                    const tables = await pdfService.extractTables(files[0]);
                    saveAs(new Blob([tables], { type: 'text/markdown' }), 'extracted_tables.md');
                    break;

                case 'protect':
                    if (!options.password) {
                        addToast('error', 'Please enter a password');
                        setProcessing(false);
                        return;
                    }
                    result = await pdfService.protectPDF(files[0], options.password);
                    filename = 'protected.pdf';
                    saveAs(new Blob([result], { type: 'application/pdf' }), filename);
                    break;

                case 'unlock':
                    if (!options.unlockPassword) {
                        addToast('error', 'Please enter the PDF password');
                        setProcessing(false);
                        return;
                    }
                    result = await pdfService.unlockPDF(files[0], options.unlockPassword);
                    filename = 'unlocked.pdf';
                    saveAs(new Blob([result], { type: 'application/pdf' }), filename);
                    break;

                case 'imageToPdf':
                    result = await pdfService.imagesToPDF(files);
                    filename = 'images.pdf';
                    saveAs(new Blob([result], { type: 'application/pdf' }), filename);
                    break;

                case 'pdfToImage':
                    const pdfImages = await pdfService.pdfToImages(
                        files[0],
                        options.imageDpi || 150,
                        options.imageFormat || 'jpg',
                        options.imageQuality || 0.9
                    );
                    if (pdfImages.length === 1) {
                        saveAs(pdfImages[0], `page_1.${options.imageFormat || 'jpg'}`);
                    } else {
                        const pdfImgZip = new JSZip();
                        pdfImages.forEach((img, i) => {
                            pdfImgZip.file(`page_${i + 1}.${options.imageFormat || 'jpg'}`, img);
                        });
                        const pdfImgZipBlob = await pdfImgZip.generateAsync({ type: 'blob' });
                        saveAs(pdfImgZipBlob, 'pdf_images.zip');
                    }
                    break;

                case 'pdfToWord':
                    const docxBlob = await pdfService.pdfToWord(files[0]);
                    saveAs(docxBlob, 'converted.docx');
                    break;
            }

            addToast('success', 'Processing complete! Download started.');
            closeModal();
        } catch (error) {
            console.error('Processing error:', error);
            addToast('error', error instanceof Error ? error.message : 'An error occurred during processing');
        } finally {
            setProcessing(false);
        }
    };

    const renderOptions = () => {
        if (!selectedTool) return null;

        switch (selectedTool.id as PDFOperation) {
            case 'rotate':
                return (
                    <div className="form-group">
                        <label className="form-label">Rotation Angle</label>
                        <select
                            className="form-select"
                            value={options.rotateAngle || 90}
                            onChange={(e) => setOptions({ ...options, rotateAngle: parseInt(e.target.value) as 90 | 180 | 270 })}
                        >
                            <option value={90}>90° Clockwise</option>
                            <option value={180}>180°</option>
                            <option value={270}>270° Clockwise (90° Counter-clockwise)</option>
                        </select>
                    </div>
                );

            case 'compress':
                return (
                    <div className="form-group">
                        <label className="form-label">Compression Level</label>
                        <select
                            className="form-select"
                            value={options.compressionLevel || 'medium'}
                            onChange={(e) => setOptions({ ...options, compressionLevel: e.target.value as 'low' | 'medium' | 'high' })}
                        >
                            <option value="low">Low (Better Quality)</option>
                            <option value="medium">Medium (Balanced)</option>
                            <option value="high">High (Smaller Size)</option>
                        </select>
                    </div>
                );

            case 'watermark':
                return (
                    <>
                        <div className="form-group">
                            <label className="form-label">Watermark Text</label>
                            <input
                                type="text"
                                className="form-input"
                                placeholder="Enter watermark text..."
                                value={options.watermarkText || ''}
                                onChange={(e) => setOptions({ ...options, watermarkText: e.target.value })}
                            />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Opacity ({Math.round((options.watermarkOpacity || 0.3) * 100)}%)</label>
                            <input
                                type="range"
                                className="range-slider"
                                min="0.1"
                                max="1"
                                step="0.1"
                                value={options.watermarkOpacity || 0.3}
                                onChange={(e) => setOptions({ ...options, watermarkOpacity: parseFloat(e.target.value) })}
                            />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Position</label>
                            <select
                                className="form-select"
                                value={options.watermarkPosition || 'diagonal'}
                                onChange={(e) => setOptions({ ...options, watermarkPosition: e.target.value as 'center' | 'diagonal' })}
                            >
                                <option value="diagonal">Diagonal</option>
                                <option value="center">Center</option>
                            </select>
                        </div>
                    </>
                );

            case 'pageNumbers':
                return (
                    <>
                        <div className="form-group">
                            <label className="form-label">Position</label>
                            <select
                                className="form-select"
                                value={options.pageNumberPosition || 'bottom-center'}
                                onChange={(e) => setOptions({ ...options, pageNumberPosition: e.target.value as ProcessingOptions['pageNumberPosition'] })}
                            >
                                <option value="bottom-left">Bottom Left</option>
                                <option value="bottom-center">Bottom Center</option>
                                <option value="bottom-right">Bottom Right</option>
                                <option value="top-left">Top Left</option>
                                <option value="top-center">Top Center</option>
                                <option value="top-right">Top Right</option>
                            </select>
                        </div>
                        <div className="form-group">
                            <label className="form-label">Format</label>
                            <input
                                type="text"
                                className="form-input"
                                placeholder="Page {n} of {total}"
                                value={options.pageNumberFormat || ''}
                                onChange={(e) => setOptions({ ...options, pageNumberFormat: e.target.value })}
                            />
                            <p className="form-hint">Use {'{n}'} for page number and {'{total}'} for total pages</p>
                        </div>
                    </>
                );

            case 'protect':
                return (
                    <div className="form-group">
                        <label className="form-label">Password</label>
                        <input
                            type="password"
                            className="form-input"
                            placeholder="Enter password to protect PDF..."
                            value={options.password || ''}
                            onChange={(e) => setOptions({ ...options, password: e.target.value })}
                        />
                    </div>
                );

            case 'unlock':
                return (
                    <div className="form-group">
                        <label className="form-label">Current Password</label>
                        <input
                            type="password"
                            className="form-input"
                            placeholder="Enter current PDF password..."
                            value={options.unlockPassword || ''}
                            onChange={(e) => setOptions({ ...options, unlockPassword: e.target.value })}
                        />
                    </div>
                );

            case 'pdfToImage':
                return (
                    <>
                        <div className="form-group">
                            <label className="form-label">Image Format</label>
                            <select
                                className="form-select"
                                value={options.imageFormat || 'jpg'}
                                onChange={(e) => setOptions({ ...options, imageFormat: e.target.value as 'jpg' | 'png' })}
                            >
                                <option value="jpg">JPEG</option>
                                <option value="png">PNG</option>
                            </select>
                        </div>
                        <div className="form-group">
                            <label className="form-label">Quality/DPI</label>
                            <select
                                className="form-select"
                                value={options.imageDpi || 150}
                                onChange={(e) => setOptions({ ...options, imageDpi: parseInt(e.target.value) })}
                            >
                                <option value={72}>72 DPI (Web)</option>
                                <option value={150}>150 DPI (Standard)</option>
                                <option value={300}>300 DPI (Print Quality)</option>
                            </select>
                        </div>
                    </>
                );

            default:
                return null;
        }
    };

    const groupedTools = tools.reduce((acc, tool) => {
        if (!acc[tool.category]) {
            acc[tool.category] = [];
        }
        acc[tool.category].push(tool);
        return acc;
    }, {} as Record<string, Tool[]>);

    return (
        <>
            {/* Animated Background */}
            <div className="animated-background">
                <div className="gradient-orb gradient-orb-1" />
                <div className="gradient-orb gradient-orb-2" />
                <div className="gradient-orb gradient-orb-3" />
                <div className="gradient-orb gradient-orb-4" />
                <div className="grid-pattern" />
                <div className="floating-dots">
                    <div className="dot" />
                    <div className="dot accent-yellow" />
                    <div className="dot accent-pink" />
                    <div className="dot accent-peach" />
                    <div className="dot" />
                    <div className="dot accent-yellow" />
                </div>
            </div>

            {/* Navbar */}
            <nav className={`navbar ${scrolled ? 'scrolled' : ''}`}>
                <div className="navbar-content">
                    <a href="#" className="logo">pdfmaster</a>
                    <div className="nav-links">
                        <a href="#tools" className="nav-link" onClick={(e) => { e.preventDefault(); scrollToTools(); }}>Tools</a>
                        <a href="#features" className="nav-link">Features</a>
                        <button className="btn btn-primary" onClick={scrollToTools}>
                            Get Started
                        </button>
                    </div>
                </div>
            </nav>

            {/* Hero Section */}
            <section className="hero">
                <div className="hero-content">
                    <motion.div
                        className="hero-text"
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, ease: 'easeOut' }}
                    >
                        <div className="hero-badge">
                            <span className="hero-badge-dot" />
                            <span className="hero-badge-text">Free & Open Source</span>
                        </div>

                        <h1 className="hero-title">
                            <span className="hero-title-line">TRANSFORM.</span>
                            <span className="hero-title-line hero-title-gradient">ORGANIZE.</span>
                            <span className="hero-title-line">ACCELERATE.</span>
                        </h1>

                        <p className="hero-tagline">PDF Tools Built for Speed. Wired for Simplicity.</p>

                        <p className="hero-description">
                            PDFMaster puts powerful PDF tools at your fingertips. Forget clunky software and online limits -
                            this is PDF processing with a turbo boost. From merge to convert in seconds, PDFMaster is your productivity powerhouse.
                        </p>

                        <div className="hero-cta">
                            <motion.button
                                className="btn btn-secondary"
                                onClick={scrollToTools}
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                            >
                                Go From Files to Done <ArrowRight size={18} />
                            </motion.button>
                            <motion.a
                                href="#features"
                                className="btn btn-outline"
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                            >
                                Learn More <ChevronDown size={18} />
                            </motion.a>
                        </div>
                    </motion.div>

                    <div className="hero-visual">
                        <div className="floating-cards-container">
                            {/* Connection Lines SVG */}
                            <svg className="connection-lines" viewBox="0 0 400 500">
                                <motion.path
                                    className="connection-line"
                                    d="M 200 100 Q 160 180 200 250"
                                    initial={{ pathLength: 0 }}
                                    animate={{ pathLength: 1 }}
                                    transition={{ duration: 1.5, delay: 0.5 }}
                                />
                                <motion.path
                                    className="connection-line"
                                    d="M 200 250 Q 260 320 200 380"
                                    initial={{ pathLength: 0 }}
                                    animate={{ pathLength: 1 }}
                                    transition={{ duration: 1.5, delay: 1 }}
                                />
                                <motion.circle
                                    className="connection-dot"
                                    cx="200"
                                    cy="175"
                                    r="8"
                                    initial={{ scale: 0 }}
                                    animate={{ scale: 1 }}
                                    transition={{ duration: 0.5, delay: 1 }}
                                />
                                <motion.circle
                                    className="connection-dot"
                                    cx="200"
                                    cy="315"
                                    r="8"
                                    initial={{ scale: 0 }}
                                    animate={{ scale: 1 }}
                                    transition={{ duration: 0.5, delay: 1.5 }}
                                />
                            </svg>

                            {/* Floating Cards */}
                            <motion.div
                                className="floating-card card-merge"
                                initial={{ opacity: 0, x: 50 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ duration: 0.6, delay: 0.3 }}
                                whileHover={{ scale: 1.08, y: -5 }}
                                onClick={() => setSelectedTool(tools.find(t => t.id === 'merge')!)}
                            >
                                <Merge className="floating-card-icon" />
                                <span className="floating-card-text">Merge</span>
                            </motion.div>

                            <motion.div
                                className="floating-card card-split"
                                initial={{ opacity: 0, x: 50 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ duration: 0.6, delay: 0.5 }}
                                whileHover={{ scale: 1.08, y: -5 }}
                                onClick={() => setSelectedTool(tools.find(t => t.id === 'split')!)}
                            >
                                <Scissors className="floating-card-icon" />
                                <span className="floating-card-text">Split</span>
                            </motion.div>

                            <motion.div
                                className="floating-card card-protect"
                                initial={{ opacity: 0, x: 50 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ duration: 0.6, delay: 0.7 }}
                                whileHover={{ scale: 1.08, y: -5 }}
                                onClick={() => setSelectedTool(tools.find(t => t.id === 'protect')!)}
                            >
                                <Lock className="floating-card-icon" />
                                <span className="floating-card-text">Protect</span>
                            </motion.div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Tools Section */}
            <section className="tools-section" id="tools" ref={toolsSectionRef}>
                <div className="container">
                    <div className="section-header">
                        <div className="section-badge">
                            <Sparkles size={16} />
                            <span className="section-badge-text">Powerful Tools</span>
                        </div>
                        <h2 className="section-title">Everything You Need for PDFs</h2>
                        <p className="section-description">
                            14 powerful tools to transform, organize, and accelerate your PDF workflow.
                            All processing happens in your browser - 100% private.
                        </p>
                    </div>

                    {Object.entries(groupedTools).map(([category, categoryTools]) => {
                        const CategoryIcon = categoryIcons[category];
                        return (
                            <div className="tool-category" key={category}>
                                <h3 className="category-title">
                                    <CategoryIcon className="category-icon" />
                                    {categoryNames[category]}
                                </h3>
                                <div className="tools-grid">
                                    {categoryTools.map((tool, index) => {
                                        const Icon = iconMap[tool.icon];
                                        return (
                                            <motion.div
                                                key={tool.id}
                                                className="tool-card"
                                                initial={{ opacity: 0, y: 20 }}
                                                whileInView={{ opacity: 1, y: 0 }}
                                                viewport={{ once: true }}
                                                transition={{ duration: 0.4, delay: index * 0.1 }}
                                                whileHover={{ y: -8 }}
                                                onClick={() => setSelectedTool(tool)}
                                            >
                                                <div className="tool-card-icon">
                                                    <Icon />
                                                </div>
                                                <h4 className="tool-card-title">{tool.name}</h4>
                                                <p className="tool-card-description">{tool.description}</p>
                                            </motion.div>
                                        );
                                    })}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </section>

            {/* Features Section */}
            <section className="features-section" id="features">
                <div className="container">
                    <div className="section-header">
                        <h2 className="section-title">Why Choose PDFMaster?</h2>
                        <p className="section-description">
                            Built for privacy, speed, and simplicity. No uploads, no limits, no compromises.
                        </p>
                    </div>

                    <div className="features-grid">
                        <motion.div
                            className="feature-card"
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.5 }}
                        >
                            <div className="feature-icon">
                                <Shield />
                            </div>
                            <h3 className="feature-title">100% Private</h3>
                            <p className="feature-description">
                                Your files never leave your device. All processing happens directly in your browser using WebAssembly technology.
                            </p>
                        </motion.div>

                        <motion.div
                            className="feature-card"
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.5, delay: 0.1 }}
                        >
                            <div className="feature-icon">
                                <Zap />
                            </div>
                            <h3 className="feature-title">Lightning Fast</h3>
                            <p className="feature-description">
                                No upload or download delays. Process PDFs instantly without waiting for server responses.
                            </p>
                        </motion.div>

                        <motion.div
                            className="feature-card"
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.5, delay: 0.2 }}
                        >
                            <div className="feature-icon">
                                <Globe />
                            </div>
                            <h3 className="feature-title">Works Offline</h3>
                            <p className="feature-description">
                                Use PDFMaster anywhere, anytime. Once loaded, it works without internet connection.
                            </p>
                        </motion.div>

                        <motion.div
                            className="feature-card"
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.5, delay: 0.3 }}
                        >
                            <div className="feature-icon">
                                <Download />
                            </div>
                            <h3 className="feature-title">No Limits</h3>
                            <p className="feature-description">
                                Process unlimited files of any size. No daily limits, no file size restrictions, no premium tiers.
                            </p>
                        </motion.div>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="footer">
                <p className="footer-text">
                    Made with <span className="footer-heart">♥</span> by PDFMaster Team · Open Source on GitHub
                </p>
            </footer>

            {/* Modal */}
            <AnimatePresence>
                {selectedTool && (
                    <motion.div
                        className="modal-overlay"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={(e) => e.target === e.currentTarget && closeModal()}
                    >
                        <motion.div
                            className="modal"
                            initial={{ opacity: 0, scale: 0.9, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9, y: 20 }}
                            transition={{ type: 'spring', duration: 0.5 }}
                        >
                            {!processing ? (
                                <>
                                    <div className="modal-header">
                                        <h2 className="modal-title">
                                            {(() => {
                                                const Icon = iconMap[selectedTool.icon];
                                                return Icon ? <Icon /> : null;
                                            })()}
                                            {selectedTool.name}
                                        </h2>
                                        <button className="modal-close" onClick={closeModal}>
                                            <X size={20} />
                                        </button>
                                    </div>

                                    <div className="modal-body">
                                        {/* Dropzone */}
                                        <div
                                            className={`dropzone ${dragActive ? 'active' : ''}`}
                                            onDragEnter={handleDrag}
                                            onDragLeave={handleDrag}
                                            onDragOver={handleDrag}
                                            onDrop={handleDrop}
                                            onClick={() => document.getElementById('file-input')?.click()}
                                        >
                                            <Upload className="dropzone-icon" />
                                            <p className="dropzone-text">
                                                Drag & drop your {selectedTool.acceptedTypes?.[0] === 'image/*' ? 'images' : 'PDF files'} here
                                            </p>
                                            <p className="dropzone-hint">
                                                or click to browse • {selectedTool.acceptMultiple ? 'Multiple files allowed' : 'Single file only'}
                                            </p>
                                            <input
                                                id="file-input"
                                                type="file"
                                                multiple={selectedTool.acceptMultiple}
                                                accept={selectedTool.acceptedTypes?.join(',') || '.pdf,application/pdf'}
                                                onChange={handleFileSelect}
                                                style={{ display: 'none' }}
                                            />
                                        </div>

                                        {/* File List */}
                                        {files.length > 0 && (
                                            <div className="file-list">
                                                {files.map((file, index) => (
                                                    <motion.div
                                                        key={`${file.name}-${index}`}
                                                        className="file-item"
                                                        initial={{ opacity: 0, x: -20 }}
                                                        animate={{ opacity: 1, x: 0 }}
                                                        exit={{ opacity: 0, x: 20 }}
                                                    >
                                                        <div className="file-icon">
                                                            <FileText size={20} />
                                                        </div>
                                                        <div className="file-info">
                                                            <div className="file-name">{file.name}</div>
                                                            <div className="file-size">{formatFileSize(file.size)}</div>
                                                        </div>
                                                        <button className="file-remove" onClick={() => removeFile(index)}>
                                                            <X size={16} />
                                                        </button>
                                                    </motion.div>
                                                ))}

                                                <button className="clear-all-btn" onClick={clearFiles}>
                                                    <Trash2 size={16} />
                                                    Clear All Files
                                                </button>
                                            </div>
                                        )}

                                        {/* Tool-specific Options */}
                                        {files.length > 0 && renderOptions()}
                                    </div>

                                    <div className="modal-footer">
                                        <button className="btn btn-outline" onClick={closeModal}>
                                            Cancel
                                        </button>
                                        <motion.button
                                            className="btn btn-primary"
                                            onClick={processFiles}
                                            disabled={files.length === 0}
                                            whileHover={{ scale: 1.02 }}
                                            whileTap={{ scale: 0.98 }}
                                        >
                                            Process {files.length > 0 && `(${files.length} file${files.length > 1 ? 's' : ''})`}
                                        </motion.button>
                                    </div>
                                </>
                            ) : (
                                <div className="progress-container">
                                    <div className="progress-spinner" />
                                    <p className="progress-text">Processing your files...</p>
                                    <p className="progress-subtext">This may take a moment for large files</p>
                                </div>
                            )}
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Toast Notifications */}
            <div className="toast-container">
                <AnimatePresence>
                    {toasts.map(toast => (
                        <motion.div
                            key={toast.id}
                            className={`toast toast-${toast.type}`}
                            initial={{ opacity: 0, x: 100 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 100 }}
                        >
                            {toast.type === 'success' ? (
                                <Check className="toast-icon" />
                            ) : (
                                <AlertCircle className="toast-icon" />
                            )}
                            <span className="toast-message">{toast.message}</span>
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>
        </>
    );
}

export default App;
