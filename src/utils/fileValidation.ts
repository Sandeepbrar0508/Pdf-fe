// Supported file types for memory-based processing
export const SUPPORTED_FILE_EXTENSIONS = ['.pdf', '.doc', '.docx', '.txt', '.jpg', '.jpeg', '.png'];

// Supported MIME types (if needed for future validation)
export const SUPPORTED_MIME_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'text/plain',
  'image/jpeg',
  'image/jpg', 
  'image/png'
];

export interface FileValidationResult {
  valid: File[];
  invalid: File[];
}

/**
 * Validates files based on supported extensions
 * @param fileList - Array or FileList of files to validate
 * @returns Object containing valid and invalid files
 */
export const validateFiles = (fileList: File[] | FileList): FileValidationResult => {
  const valid: File[] = [];
  const invalid: File[] = [];

  const files = Array.from(fileList);
  
  files.forEach((file: File) => {
    const extension = file.name.toLowerCase().slice(file.name.lastIndexOf("."));
    if (SUPPORTED_FILE_EXTENSIONS.includes(extension)) {
      valid.push(file);
    } else {
      invalid.push(file);
    }
  });

  return { valid, invalid };
};

/**
 * Gets file extension from file name
 * @param fileName - Name of the file
 * @returns File extension in lowercase
 */
export const getFileExtension = (fileName: string): string => {
  return fileName.toLowerCase().slice(fileName.lastIndexOf("."));
};

/**
 * Checks if a file type is supported
 * @param fileName - Name of the file
 * @returns True if file type is supported
 */
export const isFileTypeSupported = (fileName: string): boolean => {
  const extension = getFileExtension(fileName);
  return SUPPORTED_FILE_EXTENSIONS.includes(extension);
};

/**
 * Formats file size to human readable format
 * @param bytes - File size in bytes
 * @returns Formatted file size string
 */
export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

/**
 * Checks if file size exceeds the preview limit (200MB)
 * @param fileSize - File size in bytes
 * @returns True if file exceeds preview limit
 */
export const exceedsPreviewLimit = (fileSize: number): boolean => {
  const SIZE_LIMIT = 200 * 1024 * 1024; // 200MB in bytes
  return fileSize > SIZE_LIMIT;
};
