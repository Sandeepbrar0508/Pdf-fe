// Constants
const BACKEND_API_URL = process.env.NEXT_PUBLIC_BACKEND_API_URL;

// Types
export type ProgressStatus =
  | "progress"
  | "processing"
  | "completed"
  | "error"
  | "success"
  | "failed";

export interface ProgressData {
  status: ProgressStatus;
  percentage?: number;
  message?: string;
  currentStep?: string;
  phase?: string; // Three-phase progress: 'merge', 'upload', 'prepare'
  currentFile?: string;
  totalFiles?: number;
  processedFiles?: number;
  file?: {
    _id?: string;
    downloadUrl?: string;
    url?: string;
    [key: string]: any;
  };
  downloadUrl?: string;
  previewUrl?: string;
}

interface S3UploadData {
  uploadId: string;
  s3Key: string;
  presignedUrls: Array<{
    partNumber: number;
    url: string;
  }>;
  partSize: number;
}

interface UploadedFile {
  s3Key: string;
  originalName: string;
  size: number;
  type: string;
}

/**
 * PDF Merge with Progress Tracking
 * 
 * Supports two processing approaches:
 * 1. Memory-based processing (Default, Recommended):
 *    - Files processed in memory without permanent storage
 *    - Faster, more secure, cost-effective
 *    - Only merged result is stored in S3
 * 
 * 2. S3 direct upload (Advanced):
 *    - Files uploaded to S3 first, then processed
 *    - For very large files or audit requirements
 *    - Input files remain stored in S3
 * 
 * Flow: initialization -> file processing -> merge -> progress tracking
 */
export class PDFMergeWithProgress {
  private progressSessionId: string | null = null;
  private eventSource: EventSource | null = null;

  // Callback handlers
  public onProgress: ((data: ProgressData) => void) | null = null;
  public onComplete: ((data: ProgressData) => void) | null = null;
  public onError: ((data: ProgressData) => void) | null = null;

  /**
   * Initialize merge session with the backend
   */
  async initializeMerge(token: string): Promise<string> {
    if (!BACKEND_API_URL) {
      throw new Error("Backend API URL is not configured");
    }

    try {
      const response = await fetch(`${BACKEND_API_URL}/api/merge/initialize`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();

      if (!result.success) {
        throw new Error(result.error || "Failed to initialize merge");
      }

      this.progressSessionId = result.sessionId;
      console.log("Merge session initialized:", this.progressSessionId);

      // Start listening for progress immediately
      this.startProgressTracking(token);

      return this.progressSessionId!;
    } catch (error) {
      console.error("Failed to initialize merge:", error);
      throw error instanceof Error
        ? error
        : new Error("Unknown error occurred");
    }
  }

  /**
   * Memory-based merge (Recommended - Default approach)
   * Files are processed in memory and only the merged result is stored in S3
   */
  async uploadAndMergeMemory(files: FileList | File[], token: string): Promise<any> {
    if (!this.progressSessionId) {
      throw new Error("Must call initializeMerge() first");
    }

    const formData = new FormData();
    
    // Add session ID for progress tracking
    formData.append('sessionId', this.progressSessionId);
    console.log("📤 Sending sessionId to backend:", this.progressSessionId);
    
    // Add files to form data (these will be processed in memory only)
    for (let i = 0; i < files.length; i++) {
      formData.append('files', files[i]);
      console.log(`📄 Added file ${i + 1}:`, files[i].name, `(${files[i].size} bytes)`);
    }

    console.log("🚀 Starting memory-based merge request...");

    try {
      const response = await fetch(`${BACKEND_API_URL}/api/merge/start`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });

      if (!response.ok) {
        throw new Error(`Failed to start merge: ${response.status}`);
      }

      const result = await response.json();
      
      if (!result.success) {
        throw new Error(result.error || 'Failed to start merge');
      }

      console.log('Memory-based merge started:', result.message);
      return result;
      
    } catch (error) {
      console.error('Memory merge error:', error);
      this.stopProgressTracking();
      throw error;
    }
  }

  /**
   * S3 direct upload and merge (Advanced approach - kept for backward compatibility)
   * Files are uploaded to S3 first, then merged
   */
  async uploadAndMerge(files: FileList | File[], token: string): Promise<any> {
    if (!this.progressSessionId) {
      throw new Error("Must call initializeMerge() first");
    }

    try {
      const uploadedFiles = await this.uploadFilesToS3(files, token);
      const result = await this.startMergeProcess(uploadedFiles, token);

      console.log("S3-based merge started successfully");
      return result;
    } catch (error) {
      console.error("Upload and merge failed:", error);
      this.stopProgressTracking();
      throw error;
    }
  }

  /**
   * Upload multiple files to S3 using direct upload
   */
  private async uploadFilesToS3(
    files: FileList | File[],
    token: string
  ): Promise<UploadedFile[]> {
    const uploadedFiles: UploadedFile[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const uploadedFile = await this.uploadSingleFileToS3(file, token);
      uploadedFiles.push(uploadedFile);
    }

    return uploadedFiles;
  }

  /**
   * Upload a single file to S3 using multipart upload
   */
  private async uploadSingleFileToS3(
    file: File,
    token: string
  ): Promise<UploadedFile> {
    // Initialize S3 direct upload
    const uploadData = await this.initializeS3Upload(file, token);

    // Upload file parts
    const parts = await this.uploadFileParts(file, uploadData);

    // Complete multipart upload
    await this.completeS3Upload(uploadData, parts, file, token);

    return {
      s3Key: uploadData.s3Key,
      originalName: file.name,
      size: file.size,
      type: file.type,
    };
  }

  /**
   * Initialize S3 multipart upload
   */
  private async initializeS3Upload(
    file: File,
    token: string
  ): Promise<S3UploadData> {
    const response = await fetch(`${BACKEND_API_URL}/api/s3-direct/init`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        fileName: file.name,
        fileSize: file.size,
        fileType: file.type,
      }),
    });

    if (!response.ok) {
      throw new Error(`Failed to initialize S3 upload: ${response.status}`);
    }

    const result = await response.json();
    if (!result.success) {
      throw new Error(
        `Failed to initialize upload for ${file.name}: ${
          result.error || "Unknown error"
        }`
      );
    }

    return result.data;
  }

  /**
   * Upload file parts to S3
   */
  private async uploadFileParts(file: File, uploadData: S3UploadData) {
    const parts = [];

    for (const { partNumber, url } of uploadData.presignedUrls) {
      const start = (partNumber - 1) * uploadData.partSize;
      const end = Math.min(start + uploadData.partSize, file.size);
      const chunk = file.slice(start, end);

      const uploadResponse = await fetch(url, {
        method: "PUT",
        body: chunk,
      });

      if (!uploadResponse.ok) {
        throw new Error(
          `Failed to upload part ${partNumber} for ${file.name}: ${uploadResponse.status}`
        );
      }

      const etag = uploadResponse.headers.get("ETag");
      if (!etag) {
        throw new Error(`Missing ETag for part ${partNumber} of ${file.name}`);
      }

      parts.push({
        PartNumber: partNumber,
        ETag: etag,
      });
    }

    return parts;
  }

  /**
   * Complete S3 multipart upload
   */
  private async completeS3Upload(
    uploadData: S3UploadData,
    parts: Array<{ PartNumber: number; ETag: string }>,
    file: File,
    token: string
  ): Promise<void> {
    const response = await fetch(`${BACKEND_API_URL}/api/s3-direct/complete`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        uploadId: uploadData.uploadId,
        s3Key: uploadData.s3Key,
        parts,
        fileName: file.name,
        fileSize: file.size,
        fileType: file.type,
      }),
    });

    if (!response.ok) {
      throw new Error(`Failed to complete S3 upload: ${response.status}`);
    }

    const result = await response.json();
    if (!result.success) {
      throw new Error(
        `Failed to complete upload for ${file.name}: ${
          result.error || "Unknown error"
        }`
      );
    }
  }

  /**
   * Start the PDF merge process with uploaded S3 files
   */
  private async startMergeProcess(
    uploadedFiles: UploadedFile[],
    token: string
  ): Promise<any> {
    const response = await fetch(`${BACKEND_API_URL}/api/merge/start`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        sessionId: this.progressSessionId,
        fileKeys: uploadedFiles,
      }),
    });

    if (!response.ok) {
      throw new Error(`Failed to start merge: ${response.status}`);
    }

    const result = await response.json();

    if (!result.success) {
      throw new Error(result.error || "Merge failed");
    }

    return result;
  }

  /**
   * Start Server-Sent Events connection for progress tracking (Optimized)
   */
  startProgressTracking(token: string): void {
    if (!this.progressSessionId || !BACKEND_API_URL) {
      console.error("Missing session ID or backend URL");
      return;
    }

    // Close existing connection if any
    this.stopProgressTracking();

    const url = `${BACKEND_API_URL}/api/progress/${this.progressSessionId}?token=${encodeURIComponent(token)}`;
    this.eventSource = new EventSource(url);

    this.eventSource.onopen = () => {
      console.log("✅ SSE connection established");
    };

    this.eventSource.onmessage = (event: MessageEvent) => {
      try {
        const data = JSON.parse(event.data);
        // Only log critical events to reduce console overhead
        if (data.status === 'completed' || data.status === 'error') {
          console.log("Critical update:", data.status, data.message);
        }

        const normalizedData = this.normalizeProgressData(data);
        this.handleProgressUpdate(normalizedData);
      } catch (error) {
        console.error("SSE parse error:", error);
        this.handleError({
          status: "error",
          message: "Failed to parse progress data",
        });
      }
    };

    this.eventSource.onerror = (error: Event) => {
      console.error("❌ SSE connection error",error);
      if (this.onError) {
        this.onError({ status: "error", message: "Connection lost" });
      }
    };
  }

  /**
   * Stop progress tracking and clean up EventSource
   */
  stopProgressTracking(): void {
    if (this.eventSource) {
      this.eventSource.close();
      this.eventSource = null;
      console.log("Progress tracking stopped");
    }
  }

  /**
   * Normalize progress data from various backend formats
   */
  private normalizeProgressData(data: any): ProgressData {
    return {
      status: data.status || "progress",
      percentage: data.percentage || data.progress || 0,
      message:
        data.message ||
        data.statusMessage ||
        `${data.percentage || data.progress || 0}% complete`,
      currentStep: data.currentStep || data.step || "",
      phase: data.phase || "", // Don't use currentStep as phase - it's a number, not a phase name
      currentFile: data.currentFile || data.fileName || "",
      totalFiles: data.totalFiles || data.total || 0,
      processedFiles: data.processedFiles || data.processed || 0,
      file: data.file || data.result,
      downloadUrl:
        data.downloadUrl || (data.result && data.result.download_url),
      previewUrl: data.previewUrl || data.preview_url,
    };
  }

  /**
   * Handle progress updates based on status
   */
  private handleProgressUpdate(data: ProgressData): void {
    const isProgressStatus =
      data.status === "progress" || data.status === "processing";
    const isCompletedStatus =
      data.status === "completed" || data.status === "success";
    const isErrorStatus = data.status === "error" || data.status === "failed";

    // Always try to call onProgress for both progress and completion status
    // This ensures we update progress bars even when status is "completed"
    if ((isProgressStatus || isCompletedStatus) && this.onProgress) {
      this.onProgress(data);
    }

    // Handle final completion detection separately
    if (isCompletedStatus) {
      const currentPhase = data.phase || data.currentStep;
      console.log("Received completion status for phase:", currentPhase, "Data:", data);
      
      // Determine the phase from the message if phase is empty
      let detectedPhase = currentPhase;
      if (!detectedPhase && data.message) {
        const msg = data.message.toLowerCase();
        if (msg.includes('merge')) {
          detectedPhase = 'merge';
        } else if (msg.includes('upload')) {
          detectedPhase = 'upload';
        } else if (msg.includes('prepare') || msg.includes('preview') || msg.includes('ready')) {
          detectedPhase = 'prepare';
        }
      }
      
      // If still no detected phase and we have completion status, assume it's the final prepare phase
      if (!detectedPhase && data.percentage === 100) {
        detectedPhase = 'prepare';
        console.log("Assuming final completion is 'prepare' phase");
      }
      
      // Check for final completion - either with file data OR prepare phase completion
      const isFinalCompletion = 
        (data.file && data.file._id) || // Has file data
        (detectedPhase === 'prepare' && data.percentage === 100) || // Prepare phase at 100%
        (data.message && data.message.toLowerCase().includes('ready for preview')); // Ready for preview message
      
      if (isFinalCompletion) {
        console.log("Final completion detected, calling onComplete:", data);
        if (this.onComplete) {
          this.onComplete(data);
        }
        this.stopProgressTracking();
      } else {
        console.log("Phase completion received but not final - continuing to track progress");
      }
    } else if (isErrorStatus) {
      this.handleError(data);
    } else if (!isProgressStatus && !isCompletedStatus) {
      console.warn("Unknown progress status:", data.status, "Data:", data);
    }
  }

  /**
   * Handle error scenarios
   */
  private handleError(data: ProgressData): void {
    console.error("Merge error:", data);
    if (this.onError) {
      this.onError(data);
    }
    this.stopProgressTracking();
  }

  /**
   * Complete method that handles both initialization and processing
   * @param files - Files to process and merge
   * @param token - JWT token for authentication
   * @param approach - 'memory' (default) or 's3' for processing approach
   * @returns Promise with final result
   */
  async mergeFilesWithProgress(
    files: FileList | File[],
    token: string,
    approach: 'memory' | 's3' = 'memory'
  ): Promise<any> {
    try {
      // Step 1: Initialize merge session
      await this.initializeMerge(token);

      // Step 2: Choose processing approach
      let result;
      if (approach === 'memory') {
        // Recommended: Memory-based processing (faster, more secure)
        result = await this.uploadAndMergeMemory(files, token);
      } else {
        // Advanced: S3 direct upload approach
        result = await this.uploadAndMerge(files, token);
      }

      return result;
    } catch (error) {
      console.error("Merge with progress failed:", error);
      this.stopProgressTracking();
      throw error;
    }
  }
}
