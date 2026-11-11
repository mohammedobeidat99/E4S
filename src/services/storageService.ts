export interface UploadOptions {
  maxSizeMb?: number;
  allowedTypes?: string[];
  onProgress?: (progress: number) => void;
}

export interface UploadResult {
  fileUrl: string;
  fileName: string;
  fileSize: number;
}

export interface IStorageService {
  uploadFile(file: File, folder: string, options?: UploadOptions): Promise<UploadResult>;
  getDownloadUrl(filePath: string): Promise<string>;
  deleteFile(filePath: string): Promise<boolean>;
}

class MockStorageService implements IStorageService {
  async uploadFile(file: File, folder: string, options?: UploadOptions): Promise<UploadResult> {
    const maxSize = (options?.maxSizeMb || 10) * 1024 * 1024;
    if (file.size > maxSize) {
      throw new Error(`File size exceeds maximum permitted limit of ${options?.maxSizeMb || 10} MB.`);
    }

    if (options?.allowedTypes && options.allowedTypes.length > 0) {
      const extension = file.name.split(".").pop()?.toLowerCase();
      const isTypeAllowed = options.allowedTypes.some((type) => {
        if (type.startsWith(".")) {
          return extension === type.replace(".", "").toLowerCase();
        }
        return file.type.includes(type);
      });

      if (!isTypeAllowed) {
        throw new Error(`Invalid file type. Allowed formats: ${options.allowedTypes.join(", ")}`);
      }
    }

    // Simulate upload progress
    if (options?.onProgress) {
      for (let p = 20; p <= 100; p += 20) {
        await new Promise((r) => setTimeout(r, 60));
        options.onProgress(p);
      }
    }

    // In mock mode, generate an object URL or data placeholder
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const fakeUrl = `/uploads/${folder}/${Date.now()}_${safeName}`;

    return {
      fileUrl: fakeUrl,
      fileName: file.name,
      fileSize: file.size,
    };
  }

  async getDownloadUrl(filePath: string): Promise<string> {
    return filePath;
  }

  async deleteFile(filePath: string): Promise<boolean> {
    return true;
  }
}

export const storageService: IStorageService = new MockStorageService();
