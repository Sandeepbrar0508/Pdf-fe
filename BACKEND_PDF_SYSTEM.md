# Backend PDF Processing System

A complete backend-powered PDF page deletion system with chunked file uploads for handling large files efficiently.

## Features

- ✅ **Chunked File Upload**: Handle files up to 100MB in 2MB chunks
- ✅ **Server-side PDF Processing**: All PDF manipulation happens on the backend
- ✅ **Thumbnail Generation**: Automatic PDF page thumbnails using Canvas API
- ✅ **Progress Tracking**: Real-time upload and processing progress
- ✅ **Session Management**: Secure file session handling with UUIDs
- ✅ **Automatic Cleanup**: Temporary file cleanup with configurable retention
- ✅ **Download Management**: Secure PDF download with temporary URLs
- ✅ **Error Handling**: Comprehensive error handling and recovery
- ✅ **TypeScript Support**: Full TypeScript implementation

## Components

### Main Component
- `src/components/DeletePdfPagesBackend.tsx` - Main React component with chunked upload UI

### API Routes
- `/api/pdf/upload/init` - Initialize upload session
- `/api/pdf/upload/chunk` - Handle individual file chunks
- `/api/pdf/upload/finalize` - Process complete file and generate thumbnails
- `/api/pdf/delete-pages` - Delete selected pages from PDF
- `/api/pdf/download` - Prepare and serve modified PDFs
- `/api/pdf/cleanup` - Clean up temporary files and sessions
- `/api/pdf/status` - Get system and session status

## How It Works

### 1. File Upload Process

```typescript
// 1. Initialize upload session
const initResponse = await fetch('/api/pdf/upload/init', {
    method: 'POST',
    body: JSON.stringify({
        fileName: file.name,
        fileSize: file.size,
        fileType: file.type,
        totalChunks: Math.ceil(file.size / chunkSize)
    })
});

// 2. Upload file in chunks
for (let i = 0; i < totalChunks; i++) {
    const chunk = file.slice(i * chunkSize, (i + 1) * chunkSize);
    const formData = new FormData();
    formData.append('chunk', chunk);
    formData.append('fileId', fileId);
    formData.append('chunkIndex', i.toString());
    
    await fetch('/api/pdf/upload/chunk', {
        method: 'POST',
        body: formData
    });
}

// 3. Finalize upload and process PDF
const finalizeResponse = await fetch('/api/pdf/upload/finalize', {
    method: 'POST',
    body: JSON.stringify({ fileId })
});
```

### 2. PDF Processing

```typescript
// Delete selected pages
const deleteResponse = await fetch('/api/pdf/delete-pages', {
    method: 'POST',
    body: JSON.stringify({
        fileId,
        pagesToDelete: [1, 3, 5] // Page numbers to delete
    })
});

// Download modified PDF
const downloadResponse = await fetch('/api/pdf/download', {
    method: 'POST',
    body: JSON.stringify({ fileId })
});
```

### 3. File Structure

```
temp/
├── uploads/
│   └── {sessionId}/
│       ├── session.json      # Session metadata
│       ├── chunks/           # Uploaded chunks
│       ├── original.pdf      # Assembled original file
│       ├── modified.pdf      # Modified file (after page deletion)
│       └── thumbnails/       # Generated page thumbnails
│           ├── page-1.png
│           ├── page-2.png
│           └── ...
└── downloads/               # Temporary download files
    └── {fileId}_{timestamp}.pdf
```

## Configuration

### Upload Limits
- **Max File Size**: 100MB
- **Chunk Size**: 2MB
- **Supported Format**: PDF only

### File Retention
- **Upload Sessions**: 24 hours (configurable)
- **Download Files**: 1 hour (auto-cleanup)

### Thumbnail Settings
- **Format**: PNG
- **Quality**: High (Canvas-based rendering)
- **Size**: Optimized for preview

## API Reference

### Session Initialization

**POST** `/api/pdf/upload/init`

```typescript
interface InitRequest {
    fileName: string;
    fileSize: number;
    fileType: string;
    totalChunks: number;
}

interface InitResponse {
    success: boolean;
    fileId: string;
    message: string;
}
```

### Chunk Upload

**POST** `/api/pdf/upload/chunk`

```typescript
// FormData with:
// - chunk: File blob
// - fileId: string
// - chunkIndex: string (number)

interface ChunkResponse {
    success: boolean;
    message: string;
    chunkIndex: number;
}
```

### Finalization

**POST** `/api/pdf/upload/finalize`

```typescript
interface FinalizeRequest {
    fileId: string;
}

interface FinalizeResponse {
    success: boolean;
    message: string;
    totalPages: number;
    thumbnails: string[];
}
```

### Page Deletion

**POST** `/api/pdf/delete-pages`

```typescript
interface DeleteRequest {
    fileId: string;
    pagesToDelete: number[];
}

interface DeleteResponse {
    success: boolean;
    message: string;
    remainingPages: number;
}
```

### Download

**POST** `/api/pdf/download`

```typescript
interface DownloadRequest {
    fileId: string;
}

interface DownloadResponse {
    success: boolean;
    downloadUrl: string;
    fileName: string;
    message: string;
}
```

## Usage Example

```tsx
import DeletePdfPagesBackend from '@/components/DeletePdfPagesBackend';

function App() {
    return (
        <div>
            <h1>PDF Page Editor</h1>
            <DeletePdfPagesBackend />
        </div>
    );
}
```

## Dependencies

```json
{
    "pdf-lib": "^1.17.1",
    "canvas": "^2.11.2",
    "uuid": "^9.0.0"
}
```

## Installation

1. Install dependencies:
```bash
npm install pdf-lib canvas uuid
npm install --save-dev @types/uuid
```

2. Copy components and API routes to your Next.js project

3. Ensure temp directories exist or will be created automatically

## Error Handling

The system includes comprehensive error handling for:
- Invalid file types
- Upload interruptions
- Processing failures
- Session timeouts
- Download errors

## Security Considerations

- File sessions use secure UUIDs
- Automatic cleanup prevents file accumulation
- Server-side validation for all inputs
- Temporary download URLs with expiration

## Performance

- **Chunked Upload**: Handles large files without memory issues
- **Parallel Processing**: Efficient chunk handling
- **Memory Management**: Proper cleanup and garbage collection
- **Progress Tracking**: Real-time feedback for users

## Troubleshooting

### Common Issues

1. **Upload Fails**: Check file size limits and chunk size configuration
2. **Processing Errors**: Verify PDF file integrity and format
3. **Download Issues**: Check temporary file permissions and cleanup settings
4. **Memory Issues**: Adjust chunk size for your server configuration

### Debug Mode

Enable debug logging by setting environment variable:
```bash
DEBUG_PDF_PROCESSING=true
```

### Cleanup

Manual cleanup can be triggered:
```bash
curl -X POST /api/pdf/cleanup \
  -H "Content-Type: application/json" \
  -d '{"olderThan": 1}'
```

## Contributing

Feel free to submit issues and enhancement requests!

## License

MIT License - feel free to use in your projects.
