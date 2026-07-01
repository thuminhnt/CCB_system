export type VeteranMemoryPhoto = {
  id: string;
  albumId: string;
  mediaFileId: string;
  fileUrl: string;
  reflection: string | null;
  sortOrder: number;
};

export type VeteranMemoryAlbum = {
  id: string;
  veteranId: string;
  title: string;
  sortOrder: number;
  coverUrl: string | null;
  photoCount: number;
  photos: VeteranMemoryPhoto[];
};
