import { useState, useCallback } from "react";
import client from "@/api/client";

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB
const ALLOWED_TYPES = [
  "image/png",
  "image/jpeg",
  "image/gif",
  "image/webp",
  "image/svg+xml",
];

/**
 * Hook for uploading files to the backend and managing pending attachments.
 *
 * Usage:
 *   const { pendingFiles, addFiles, removeFile, clearFiles, uploading, error } = useFileUpload();
 *
 * pendingFiles: Array of { file_id, filename, content_type, url, previewUrl }
 *   - previewUrl is a local blob URL for thumbnail previews
 */
export function useFileUpload() {
  const [pendingFiles, setPendingFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);

  /**
   * Upload one or more File objects to the backend.
   * Successfully uploaded files are added to pendingFiles.
   */
  const addFiles = useCallback(async (files) => {
    const fileArray = Array.from(files);
    if (fileArray.length === 0) return;

    setError(null);

    // Validate before uploading
    for (const file of fileArray) {
      if (!ALLOWED_TYPES.includes(file.type)) {
        setError(`Unsupported file type: ${file.type || file.name}`);
        return;
      }
      if (file.size > MAX_FILE_SIZE) {
        setError(`File too large: ${file.name} (max 10 MB)`);
        return;
      }
    }

    setUploading(true);
    const uploaded = [];

    try {
      for (const file of fileArray) {
        const formData = new FormData();
        formData.append("file", file);

        const res = await client.post("/files/upload", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });

        const data = res.data;
        uploaded.push({
          file_id: data.file_id,
          filename: data.filename,
          content_type: data.content_type,
          url: data.url,
          previewUrl: URL.createObjectURL(file),
        });
      }

      setPendingFiles((prev) => [...prev, ...uploaded]);
    } catch (err) {
      const detail =
        err.response?.data?.detail || err.message || "Upload failed";
      setError(detail);
    } finally {
      setUploading(false);
    }
  }, []);

  /** Remove a pending file by file_id. Revokes blob URL. */
  const removeFile = useCallback((fileId) => {
    setPendingFiles((prev) => {
      const file = prev.find((f) => f.file_id === fileId);
      if (file?.previewUrl) {
        URL.revokeObjectURL(file.previewUrl);
      }
      return prev.filter((f) => f.file_id !== fileId);
    });
  }, []);

  /** Clear all pending files. Revokes all blob URLs. */
  const clearFiles = useCallback(() => {
    setPendingFiles((prev) => {
      prev.forEach((f) => {
        if (f.previewUrl) URL.revokeObjectURL(f.previewUrl);
      });
      return [];
    });
  }, []);

  /** Get attachment data for sending with a chat message (no previewUrl). */
  const getAttachments = useCallback(() => {
    if (pendingFiles.length === 0) return null;
    return pendingFiles.map(({ file_id, filename, content_type, url }) => ({
      file_id,
      filename,
      content_type,
      url,
    }));
  }, [pendingFiles]);

  /**
   * Add already-uploaded file metadata directly (e.g. from Figma export).
   * Accepts an object with { file_id, filename, content_type, url }.
   */
  const addFileMeta = useCallback((meta) => {
    setPendingFiles((prev) => [
      ...prev,
      {
        file_id: meta.file_id,
        filename: meta.filename,
        content_type: meta.content_type,
        url: meta.url,
        previewUrl: meta.url, // Served from GridFS
      },
    ]);
  }, []);

  return {
    pendingFiles,
    addFiles,
    addFileMeta,
    removeFile,
    clearFiles,
    getAttachments,
    uploading,
    error,
    setError,
  };
}
