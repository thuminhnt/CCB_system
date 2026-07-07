export type CommunityAppeal = {
  id: string;
  authorId: string;
  authorName: string;
  title: string;
  slug: string;
  content?: string | null;
  excerpt?: string | null;
  imageUrl?: string | null;
  appealType: string;
  organizationName?: string | null;
  bankName?: string | null;
  bankAccount?: string | null;
  bankImageUrl?: string | null;
  transferNote?: string | null;
  contactPhone?: string | null;
  contactEmail?: string | null;
  deadline?: string | null;
  status: string;
  viewCount: number;
  commentCount?: number;
  publishedAt?: string | null;
  createdAt: string;
  updatedAt?: string | null;
};

export const COMMUNITY_APPEAL_TYPES = [
  "charity",
  "community_activity",
] as const;

export const COMMUNITY_APPEAL_STATUSES = ["draft", "published", "archived"] as const;

export type CommunityAppealType = (typeof COMMUNITY_APPEAL_TYPES)[number];
export type CommunityAppealStatus = (typeof COMMUNITY_APPEAL_STATUSES)[number];
