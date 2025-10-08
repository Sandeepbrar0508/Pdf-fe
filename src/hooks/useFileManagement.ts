import { useState, useCallback } from 'react';
import { validateFiles } from '@/utils/fileValidation';

// interface MessageState {
//   text: string;
//   type: string;
// }

interface UseFileManagementProps {
  showMessage: (text: string, type?: string) => void;
  isPurchaseButton: boolean;
}

export const useFileManagement = ({ showMessage }: UseFileManagementProps) => {
  const [files, setFiles] = useState<File[]>([]);
  const [isDragging, setIsDragging] = useState(false);

  const handleFiles = useCallback(
    (newFiles: FileList | File[]) => {
      const allFiles = Array.from(newFiles);
      const { valid: validFiles, invalid: invalidFiles } = validateFiles(allFiles);
      
      if (invalidFiles.length > 0) {
        const invalidNames = invalidFiles.map((f: File) => f.name).join(', ');
        showMessage(
          `Unsupported file types: ${invalidNames}. Supported formats: PDF, DOC, DOCX, TXT, JPG, JPEG, PNG`, 
          "error"
        );
        return;
      }

      if (validFiles.length === 0) {
        showMessage(
          "No valid files selected. Please select PDF, DOC, DOCX, TXT, JPG, JPEG, or PNG files.",
          "error"
        );
        return;
      }

      setFiles(validFiles);
      showMessage(`${validFiles.length} file(s) selected for merge`, "success");
    },
    [showMessage]
  );

  const addMoreFiles = useCallback(
    (newFiles: FileList | File[]) => {
      const allFiles = Array.from(newFiles);
      const { valid: validFiles, invalid: invalidFiles } = validateFiles(allFiles);
      
      if (invalidFiles.length > 0) {
        const invalidNames = invalidFiles.map((f: File) => f.name).join(', ');
        showMessage(
          `Unsupported file types: ${invalidNames}. Supported formats: PDF, DOC, DOCX, TXT, JPG, JPEG, PNG`, 
          "error"
        );
        // Don't return - still add valid files if any
      }

      if (validFiles.length === 0) {
        showMessage(
          "No valid files to add.",
          "error"
        );
        return;
      }

      setFiles((prevFiles) => {
        // Check for duplicate file names
        const existingNames = prevFiles.map(f => f.name);
        const uniqueNewFiles = validFiles.filter(file => !existingNames.includes(file.name));
        
        if (uniqueNewFiles.length === 0) {
          showMessage("All selected files are already added", "info");
          return prevFiles;
        }

        const updatedFiles = [...prevFiles, ...uniqueNewFiles];
        showMessage(`${uniqueNewFiles.length} additional file(s) added. Total: ${updatedFiles.length} files`, "success");
        return updatedFiles;
      });
    },
    [showMessage]
  );

  const clearFiles = useCallback(() => {
    setFiles([]);
    showMessage("Files cleared", "info");
  }, [showMessage]);

  const removeFile = useCallback(
    (index: number) => {
      setFiles((prev) => prev.filter((_, i) => i !== index));
      showMessage("File removed", "info");
    },
    [showMessage]
  );

  const reorderFiles = useCallback((startIndex: number, endIndex: number) => {
    console.log(`Reordering files from ${startIndex} to ${endIndex}`);
    setFiles((prev) => {
      console.log('Files before reorder:', prev.map(f => f.name));
      const result = Array.from(prev);
      const [removed] = result.splice(startIndex, 1);
      result.splice(endIndex, 0, removed);
      console.log('Files after reorder:', result.map(f => f.name));
      return result;
    });
  }, []);

  return {
    files,
    isDragging,
    setIsDragging,
    handleFiles,
    addMoreFiles,
    clearFiles,
    removeFile,
    reorderFiles,
    setFiles
  };
};
