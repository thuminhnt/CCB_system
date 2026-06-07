export const MEDIA_FILE_TYPES = ["image", "video", "document"] as const;

export type MediaFile = {
  id: string;
  uploadedBy: string;
  uploaderName: string;
  fileUrl: string;
  fileType: string;
  originalName: string;
  fileSize: number;
  entityType: string | null;
  entityId: string | null;
  createdAt: string;
};
