// services/S3DirectUploader.js
class S3DirectUploader {
    constructor(apiBaseUrl, authToken = null) {
        this.apiBaseUrl = apiBaseUrl;
        this.authToken = authToken;
        this.onProgress = null;
        this.onError = null;
        this.onComplete = null;
    }

    async uploadFile(file) {
        try {
            console.log(`🚀 Starting S3 direct upload for: ${file.name} (${this.formatFileSize(file.size)})`);
            
            // Step 1: Initialize upload with backend
            const uploadData = await this.initializeUpload(file);
            
            // Step 2: Upload parts directly to S3
            const parts = await this.uploadParts(file, uploadData);
            
            // Step 3: Complete upload and get file info
            const result = await this.completeUpload(uploadData, parts, file);
            
            console.log('🎉 S3 upload completed successfully!', result);
            if (this.onComplete) this.onComplete(result);
            
            return result;
            
        } catch (error) {
            console.error('❌ S3 upload failed:', error);
            if (this.onError) this.onError(error);
            throw error;
        }
    }

    async initializeUpload(file) {
        console.log('📡 Initializing S3 upload with backend...');
        
        const response = await fetch(`${this.apiBaseUrl}/api/s3-direct/init`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${this.authToken}`
            },
            body: JSON.stringify({
                fileName: file.name,
                fileSize: file.size,
                fileType: file.type
            })
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(`Failed to initialize upload: ${response.statusText} - ${errorData.message || 'Unknown error'}`);
        }

        const { data } = await response.json();
        console.log(`✅ Upload initialized: ${data.totalParts} parts, ${this.formatFileSize(data.partSize)} per part`);
        
        return data;
    }

    async uploadParts(file, uploadData) {
        const { presignedUrls, partSize } = uploadData;
        let uploadedBytes = 0;

        console.log(`📦 Starting upload of ${presignedUrls.length} parts to S3...`);

        // Upload parts in parallel (but limit concurrency to avoid overwhelming browser)
        const concurrencyLimit = 5;
        const parts = [];
        
        for (let i = 0; i < presignedUrls.length; i += concurrencyLimit) {
            const batch = presignedUrls.slice(i, i + concurrencyLimit);
            
            const batchPromises = batch.map(async (urlData) => {
                const partNumber = urlData.partNumber;
                const start = (partNumber - 1) * partSize;
                const end = Math.min(start + partSize, file.size);
                const chunk = file.slice(start, end);

                // Upload directly to S3 using presigned URL
                const response = await fetch(urlData.url, {
                    method: 'PUT',
                    body: chunk,
                    headers: {
                        'Content-Type': file.type
                    }
                });

                if (!response.ok) {
                    throw new Error(`Failed to upload part ${partNumber} to S3: ${response.statusText}`);
                }

                uploadedBytes += chunk.size;
                const progress = (uploadedBytes / file.size) * 100;
                
                console.log(`✅ Part ${partNumber} uploaded to S3 (${progress.toFixed(1)}%)`);
                if (this.onProgress) this.onProgress(progress);

                return {
                    PartNumber: partNumber,
                    ETag: response.headers.get('ETag')
                };
            });

            const batchResults = await Promise.all(batchPromises);
            parts.push(...batchResults);
        }

        return parts.sort((a, b) => a.PartNumber - b.PartNumber);
    }

    async completeUpload(uploadData, parts, file) {
        console.log('🔄 Completing multipart upload...');
        
        const response = await fetch(`${this.apiBaseUrl}/api/s3-direct/complete`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${this.authToken}`
            },
            body: JSON.stringify({
                uploadId: uploadData.uploadId,
                s3Key: uploadData.s3Key,
                parts: parts,
                fileName: file.name,
                fileSize: file.size,
                fileType: file.type
            })
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(`Failed to complete upload: ${response.statusText} - ${errorData.message || 'Unknown error'}`);
        }

        const { data } = await response.json();
        console.log('✅ Upload completed and registered in backend');
        return data;
    }

    // Add retry logic for failed parts
    async uploadPartWithRetry(url, chunk, partNumber, maxRetries = 3) {
        for (let attempt = 1; attempt <= maxRetries; attempt++) {
            try {
                const response = await fetch(url, {
                    method: 'PUT',
                    body: chunk
                });

                if (response.ok) {
                    return {
                        PartNumber: partNumber,
                        ETag: response.headers.get('ETag')
                    };
                }
                
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
                
            } catch (error) {
                if (attempt === maxRetries) {
                    throw error;
                }
                
                console.warn(`Part ${partNumber} upload attempt ${attempt} failed, retrying...`);
                await new Promise(resolve => setTimeout(resolve, 1000 * attempt)); // Exponential backoff
            }
        }
    }

    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }
}

export default S3DirectUploader;
