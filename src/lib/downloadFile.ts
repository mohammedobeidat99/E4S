/**
 * Shared file download and URL validation helpers.
 * Ensures files always download in their original uploaded format & filename
 * and prevents empty or mock URLs from downloading the current HTML page.
 */

export function isValidFileUrl(url?: string | null): boolean {
  if (!url || typeof url !== "string") return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (
    trimmed.startsWith("/mock-papers/") ||
    trimmed.startsWith("/mock-files/") ||
    trimmed.startsWith("/uploads/")
  ) {
    return false;
  }
  return (
    trimmed.startsWith("https://") ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("data:") ||
    trimmed.startsWith("blob:")
  );
}

export function inferMimeTypeFromFileName(fileName: string): string {
  const ext = fileName.split(".").pop()?.toLowerCase();
  switch (ext) {
    case "pdf":
      return "application/pdf";
    case "doc":
      return "application/msword";
    case "docx":
      return "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
    case "zip":
      return "application/zip";
    case "png":
      return "image/png";
    case "jpg":
    case "jpeg":
      return "image/jpeg";
    case "webp":
      return "image/webp";
    case "tex":
      return "application/x-tex";
    default:
      return "application/octet-stream";
  }
}

export function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
      } else {
        reject(new Error("Failed to read file contents."));
      }
    };
    reader.onerror = () => reject(new Error("Failed to read file contents."));
    reader.readAsDataURL(file);
  });
}

/**
 * Triggers a browser file download preserving the exact original fileName & extension.
 */
export async function triggerFileDownload(fileUrl: string, fileName: string): Promise<void> {
  if (!isValidFileUrl(fileUrl)) {
    throw new Error("No valid file is attached for download.");
  }

  const safeFileName = fileName?.trim() || "document";

  // Data URLs or Blob URLs download directly with exact filename & format
  if (fileUrl.startsWith("data:") || fileUrl.startsWith("blob:")) {
    const link = document.createElement("a");
    link.href = fileUrl;
    link.download = safeFileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    return;
  }

  // Remote URL (e.g., Firebase Storage): fetch as Blob so cross-origin `download`
  // attribute is honored and the exact uploaded filename/extension is preserved.
  try {
    const response = await fetch(fileUrl);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const contentType = response.headers.get("content-type") || "";
    if (contentType.includes("text/html")) {
      throw new Error("File URL returned an HTML page instead of a document.");
    }
    const blob = await response.blob();
    const blobUrl = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = blobUrl;
    link.download = safeFileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(blobUrl), 15_000);
  } catch (err: any) {
    // If the error was explicitly an HTML response, surface it instead of downloading HTML
    if (err?.message?.includes("HTML page")) {
      throw err;
    }
    // CORS fallback: open the Firebase Storage URL directly (which carries
    // Content-Disposition: attachment; filename="..." metadata from upload)
    const link = document.createElement("a");
    link.href = fileUrl;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.download = safeFileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
}
