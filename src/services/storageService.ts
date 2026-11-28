import { getFirebaseStorage, isFirebaseConfigured } from "./firebase/app";
import { inferMimeTypeFromFileName } from "@/lib/downloadFile";
import {
  ref,
  uploadBytesResumable,
  getDownloadURL,
  deleteObject,
  uploadBytes,
} from "firebase/storage";

export interface UploadOptions {
  maxSizeMb?: number;
  allowedTypes?: string[];
  onProgress?: (progress: number) => void;
  asAttachment?: boolean;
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

export class FirebaseStorageService implements IStorageService {
  async uploadFile(file: File, folder: string, options?: UploadOptions): Promise<UploadResult> {
    const maxSize = (options?.maxSizeMb || 25) * 1024 * 1024;
    if (file.size > maxSize) {
      throw new Error(`File size exceeds maximum permitted limit of ${options?.maxSizeMb || 25} MB.`);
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

    const storage = getFirebaseStorage();
    if (!storage) {
      return mockStorageService.uploadFile(file, folder, options);
    }

    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const timestamp = Date.now();
    const cleanFolder = folder.replace(/^\/+|\/+$/g, "");
    const storagePath = `${cleanFolder}/${timestamp}_${safeName}`;
    const fileRef = ref(storage, storagePath);
    const resolvedContentType = file.type || inferMimeTypeFromFileName(file.name);
    const uploadMetadata = {
      contentType: resolvedContentType,
      ...(options?.asAttachment
        ? { contentDisposition: `attachment; filename="${safeName}"` }
        : {}),
    };

    if (options?.onProgress) {
      const uploadTask = uploadBytesResumable(fileRef, file, uploadMetadata);

      await new Promise<void>((resolve, reject) => {
        uploadTask.on(
          "state_changed",
          (snapshot) => {
            const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
            options.onProgress?.(Math.round(progress));
          },
          (error) => reject(error),
          () => resolve()
        );
      });
    } else {
      await uploadBytes(fileRef, file, uploadMetadata);
    }

    const downloadUrl = await getDownloadURL(fileRef);

    return {
      fileUrl: downloadUrl,
      fileName: file.name,
      fileSize: file.size,
    };
  }

  async getDownloadUrl(filePath: string): Promise<string> {
    if (filePath.startsWith("http://") || filePath.startsWith("https://")) {
      return filePath;
    }
    const storage = getFirebaseStorage();
    if (!storage) return filePath;
    try {
      const fileRef = ref(storage, filePath);
      return await getDownloadURL(fileRef);
    } catch {
      return filePath;
    }
  }

  async deleteFile(filePath: string): Promise<boolean> {
    const storage = getFirebaseStorage();
    if (!storage) return true;
    try {
      const fileRef = ref(storage, filePath);
      await deleteObject(fileRef);
      return true;
    } catch {
      return false;
    }
  }
}

export const mockStorageService: IStorageService = new MockStorageService();
export const firebaseStorageService: IStorageService = new FirebaseStorageService();

export const storageService: IStorageService =
  typeof window !== "undefined" && isFirebaseConfigured()
    ? firebaseStorageService
    : mockStorageService;
