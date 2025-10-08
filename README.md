# PDF Editor & Converter - Frontend Application

A comprehensive, modern web-based PDF manipulation platform built with Next.js that provides professional-grade PDF editing, conversion, and management capabilities.

![PDF Editor](https://img.shields.io/badge/PDF-Editor-blue)
![Next.js](https://img.shields.io/badge/Next.js-15.3.4-black)
![React](https://img.shields.io/badge/React-19.0.0-blue)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38B2AC)

## 🚀 Features

### 📝 PDF Editing Tools
- **Rich Text Editor**: Add, edit, and format text with multiple font families
- **Digital Signatures**: Create signatures through typing, drawing, or camera capture
- **Interactive Forms**: Add text fields, checkboxes, radio buttons, dropdowns, and textareas
- **Image Management**: Upload and position images with drag-and-drop functionality
- **Annotations**: Add links, stamps, and whiteout tools
- **Page Operations**: Reorder, rotate, delete, and add pages seamlessly

### 🔄 Document Conversion
- **To PDF**: Convert Word documents, HTML, and JPG images to PDF
- **From PDF**: Export to Excel, Word, PowerPoint, JPG, PNG, and TXT formats
- **PDF Operations**: Merge multiple PDFs, split documents, and batch processing

### 👤 User Management
- **Authentication**: Secure login/signup system with email verification
- **Google OAuth**: One-click Google account integration
- **User Profiles**: Personalized user dashboard and settings
- **Subscription System**: Tiered pricing plans with feature access control

### 🎨 User Experience
- **Responsive Design**: Mobile-first approach with Tailwind CSS
- **Drag & Drop Interface**: Intuitive file handling and element positioning
- **Real-time Preview**: Live PDF rendering and editing feedback
- **Modern UI**: Clean, professional interface with smooth animations

## 🛠️ Technology Stack

### Frontend Framework
- **Next.js 15.3.4** - React framework with App Router
- **React 19.0.0** - UI library with latest features
- **TypeScript 5** - Type-safe development

### PDF Processing
- **pdf-lib** - Advanced PDF manipulation
- **pdfjs-dist** - PDF rendering and display
- **react-pdf** - React PDF viewer components
- **@react-pdf-viewer/core** - Enhanced PDF viewing

### UI/UX Libraries
- **Tailwind CSS 4** - Utility-first CSS framework
- **@hello-pangea/dnd** - Modern drag and drop
- **react-rnd** - Resizable and draggable components
- **lucide-react** - Modern icon library
- **react-toastify** - Elegant notifications

### Document Processing
- **docx & mammoth** - Word document handling
- **exceljs** - Excel file processing
- **pptxgenjs** - PowerPoint generation
- **html2canvas & html2pdf.js** - HTML to PDF conversion
- **jspdf** - Client-side PDF generation

### State & Data Management
- **@tanstack/react-query** - Server state management
- **axios** - HTTP client for API calls

## 📦 Installation

### Prerequisites
- Node.js 18+ 
- npm, yarn, pnpm, or bun package manager

### Setup Instructions

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd pdf-fe
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   yarn install
   # or
   pnpm install
   ```

3. **Environment Configuration**
   Create a `.env.local` file in the root directory:
   ```env
   NEXT_PUBLIC_BACKEND_API_URL=your_backend_api_url
   GOOGLE_CLIENT_ID=your_google_oauth_client_id
   GOOGLE_CLIENT_SECRET=your_google_oauth_client_secret
   ```

4. **Start the development server**
   ```bash
   npm run dev
   # or
   yarn dev
   # or
   pnpm dev
   ```

5. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 🚀 Available Scripts

```bash
# Development with Turbopack (faster builds)
npm run dev

# Production build
npm run build

# Start production server on port 9002
npm run start

# Lint code
npm run lint
```

## 📁 Project Structure

```
pdf-fe/
├── public/                     # Static assets
│   ├── uploads/               # Temporary file storage
│   └── *.svg                  # Icon assets
├── src/
│   ├── app/                   # Next.js App Router pages
│   │   ├── api/              # API routes
│   │   ├── auth/             # Authentication pages
│   │   ├── editor/           # PDF editor interface
│   │   ├── pdf-*/            # PDF tool pages
│   │   ├── profile/          # User profile
│   │   └── purchase-plans/   # Subscription management
│   ├── api/                  # API integration layer
│   │   ├── authApi.js        # Authentication APIs
│   │   ├── mergeApi.js       # PDF merge operations
│   │   ├── plans.js          # Subscription plans
│   │   └── subscription.js   # Subscription management
│   ├── components/           # Reusable React components
│   │   ├── PdfEditor.tsx     # Main PDF editor
│   │   ├── PdfEditorNew.tsx  # Enhanced PDF editor
│   │   ├── SignEditor.tsx    # Signature creation
│   │   ├── CustomPdfViewer.tsx
│   │   ├── FileUploader.jsx  # File upload handling
│   │   ├── *ToPdf.tsx        # Conversion components
│   │   └── pages/            # Page components
│   ├── hooks/                # Custom React hooks
│   │   ├── useAuth.js        # Authentication hook
│   │   ├── useLogin.js       # Login functionality
│   │   └── useGoogleLogin.js # Google OAuth
│   ├── styles/               # Global styles
│   └── types/                # TypeScript definitions
├── eslint.config.mjs         # ESLint configuration
├── next.config.ts            # Next.js configuration
├── postcss.config.mjs        # PostCSS configuration
├── tailwind.config.js        # Tailwind CSS configuration
└── tsconfig.json             # TypeScript configuration
```

## 🔧 Key Components

### PDF Editor (`PdfEditor.tsx`)
The main PDF editing interface providing:
- Text editing with font customization
- Digital signature creation and placement
- Form field insertion and management
- Image upload and positioning
- Annotation tools (links, stamps, whiteout)

### Signature Editor (`SignEditor.tsx`)
Specialized component for creating digital signatures:
- **Type**: Custom text with various cursive fonts
- **Draw**: Freehand drawing with color options
- **Camera**: Capture signature via webcam

### File Management Components
- `FileUploader.jsx` - Drag-and-drop file upload
- `FileDropZone.jsx` - Enhanced drop zone interface
- `PdfPreviewModal.jsx` - PDF preview functionality

### Conversion Components
- `WordToPdf.tsx` - Word document to PDF conversion
- `PdfToWord.tsx` - PDF to Word export
- `HtmlToPdf.tsx` - HTML to PDF conversion
- `JpgToPdf.tsx` - Image to PDF conversion
- And more format-specific converters

## 🔐 Authentication & Security

- **JWT-based Authentication**: Secure token-based user sessions
- **Google OAuth Integration**: One-click social login
- **Protected Routes**: Role-based access control
- **API Security**: CORS and request validation

## 💳 Subscription System

- **Tiered Plans**: Multiple subscription levels with feature restrictions
- **Payment Integration**: Secure payment processing
- **Usage Tracking**: Monitor user activity and limits
- **Plan Management**: Upgrade/downgrade functionality

## 🎨 Styling & UI

- **Tailwind CSS**: Utility-first styling approach
- **Responsive Design**: Mobile, tablet, and desktop optimized
- **Dark/Light Mode**: Theme switching capability
- **Accessibility**: WCAG compliant components

## 🔗 API Integration

The frontend integrates with backend APIs for:
- User authentication and management
- PDF processing and conversion
- File storage and retrieval
- Subscription and payment processing

## 📱 Browser Support

- Chrome (recommended)
- Firefox
- Safari
- Edge
- Mobile browsers (iOS Safari, Chrome Mobile)

## 🚀 Deployment

### Vercel (Recommended)
```bash
# Deploy to Vercel
npx vercel

# Or connect your GitHub repository to Vercel
```

### Other Platforms
The application can be deployed on:
- Netlify
- AWS Amplify
- DigitalOcean App Platform
- Traditional hosting with Node.js support

## 🧪 Testing

```bash
# Run tests (when configured)
npm test

# Run e2e tests
npm run test:e2e
```

## 📈 Performance Optimization

- **Turbopack**: Fast development builds
- **Code Splitting**: Automatic route-based splitting
- **Image Optimization**: Next.js built-in image optimization
- **Lazy Loading**: Component and route lazy loading
- **Caching**: Strategic caching for better performance

## 🛡️ Security Features

- **Input Validation**: Client and server-side validation
- **CSRF Protection**: Cross-site request forgery prevention
- **XSS Protection**: Cross-site scripting mitigation
- **Secure Headers**: Security-focused HTTP headers

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Contact the development team
- Check the documentation wiki

## 🗺️ Roadmap

- [ ] Enhanced collaboration features
- [ ] Advanced annotation tools
- [ ] Batch processing capabilities
- [ ] API rate limiting improvements
- [ ] Mobile app development
- [ ] Advanced OCR integration

## 🙏 Acknowledgments

- Next.js team for the amazing framework
- PDF.js community for PDF rendering capabilities
- React community for component ecosystem
- All contributors and testers

---

Built with ❤️ by the iTechnoLabs team using Next.js and modern web technologies.
