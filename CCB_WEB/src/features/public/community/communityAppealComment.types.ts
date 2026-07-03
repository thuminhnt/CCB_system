export type CommunityAppealComment = {
  id: string;
  appealId: string;
  authorId: string;
  authorName: string;
  authorAvatarUrl?: string | null;
  authorIsVeteran?: boolean;
  authorIsVerified?: boolean;
  authorVeteranId?: string | null;
  content: string;
  parentCommentId?: string | null;
  createdAt: string;
};

export type CreateCommunityAppealCommentPayload = {
  content: string;
  parentCommentId?: string | null;
};
