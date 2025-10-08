/**
 * Utilities for handling file chunking operations
 */

/**
 * Calculate optimal chunk size based on file size
 * Larger files use bigger chunks for better performance
 * 
 * @param fileSize - Size of the file in bytes
 * @returns Optimal chunk size in bytes
 */
export function calculateOptimalChunkSize(fileSize: number): number {
    if (fileSize < 50 * 1024 * 1024) {        // < 50MB
        return 2 * 1024 * 1024;               // 2MB chunks
    } else if (fileSize < 500 * 1024 * 1024) { // < 500MB  
        return 5 * 1024 * 1024;               // 5MB chunks
    } else if (fileSize < 2 * 1024 * 1024 * 1024) { // < 2GB
        return 10 * 1024 * 1024;              // 10MB chunks
    } else {
        return 25 * 1024 * 1024;              // 25MB chunks for very large files
    }
}

