# PDFMaster - Pure Frontend PDF Tools

**Transform. Organize. Accelerate.** 🚀

A powerful, privacy-focused PDF manipulation application built entirely with React.js. **All processing happens in your browser** - no server uploads, no data leaves your device.

![PDFMaster](https://img.shields.io/badge/PDFMaster-v1.0.0-orange) ![License](https://img.shields.io/badge/license-MIT-blue) ![React](https://img.shields.io/badge/React-19-61dafb)

---

## ✨ Key Features

- 🔒 **100% Private** - Files never leave your device
- ⚡ **Lightning Fast** - No upload/download delays
- 🌐 **Works Offline** - Use without internet connection
- 💰 **Zero Cost** - No server hosting required
- 📱 **Mobile Friendly** - Works on any device

---

## 🛠️ Available Tools (14 Total)

### Organize
| Tool | Description |
|------|-------------|
| **Merge PDFs** | Combine multiple PDFs into one document |
| **Split PDF** | Extract all pages as individual PDFs |
| **Rotate Pages** | Rotate pages by 90°, 180°, or 270° |

### Enhance
| Tool | Description |
|------|-------------|
| **Compress PDF** | Reduce file size while maintaining quality |
| **Add Watermark** | Add custom text watermarks with opacity control |
| **Page Numbers** | Insert page numbers at any position |

### Extract
| Tool | Description |
|------|-------------|
| **Extract Text** | Export text content to TXT file |
| **Extract Images** | Pull all embedded images as ZIP |
| **Extract Tables** | Export tables as markdown format |

### Convert
| Tool | Description |
|------|-------------|
| **Image to PDF** | Convert JPG, PNG images to PDF |
| **PDF to Images** | Convert PDF pages to JPG/PNG |
| **PDF to Word** | Convert PDF to editable DOCX |

### Security
| Tool | Description |
|------|-------------|
| **Protect PDF** | Password-protect your PDFs |
| **Unlock PDF** | Remove password from PDFs |

---

## 🚀 Quick Start

### Prerequisites
- **Node.js 18+**: [Download here](https://nodejs.org/)

### Installation

```bash
# Clone the repository
git clone https://github.com/Rhushya/pdf_final.git
cd pdf_final

# Install dependencies
npm install

# Start development server
npm run dev
```

Open **http://localhost:5173** in your browser.

### Production Build

```bash
npm run build
npm run preview
```

---

## 📦 Technology Stack

| Library | Purpose |
|---------|---------|
| **React 19** | UI Framework |
| **TypeScript** | Type Safety |
| **Vite** | Build Tool |
| **pdf-lib** | PDF manipulation (merge, split, rotate, watermark, protect) |
| **pdfjs-dist** | PDF rendering & text extraction |
| **docx** | Word document generation |
| **jszip** | ZIP file creation |
| **file-saver** | File downloads |
| **framer-motion** | Smooth animations |
| **lucide-react** | Icons |

---

## 🎨 UI Features

- **Animated Background** - Floating gradient orbs with blur effects
- **Glassmorphism** - Frosted glass navbar on scroll
- **Smooth Animations** - Pop-out hover effects, scroll animations
- **Drag & Drop** - Easy file upload
- **Toast Notifications** - Success/error feedback
- **Responsive Design** - Works on mobile and tablet

---

## 🔒 Privacy & Security

- **Zero Server Contact** - No files are ever uploaded
- **Local Processing** - All operations in browser memory
- **No Telemetry** - No tracking or analytics
- **Open Source** - Full transparency

---

## 📁 Project Structure

```
src/
├── App.tsx                 # Main application component
├── index.css              # Design system & animations
├── main.tsx               # Entry point with PDF.js config
├── types/
│   └── pdf.ts             # TypeScript types
└── services/
    ├── pdfService.ts      # Main service exports
    ├── operations/        # PDF operations (11 files)
    └── converters/        # Format converters (3 files)
```

---

## 🌐 Deployment

Deploy the `dist` folder to any static hosting:
- **Vercel**: `vercel --prod`
- **Netlify**: `netlify deploy --prod --dir=dist`
- **GitHub Pages**: Push `dist` to `gh-pages` branch

---

## 📄 License

MIT License - feel free to use in your own projects!

---

**PDFMaster** - Transform. Organize. Accelerate. 🚀
