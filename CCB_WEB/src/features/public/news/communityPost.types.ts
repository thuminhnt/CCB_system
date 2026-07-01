export type CommunityPost = {
  id: string;
  authorId: string;
  authorName: string;
  authorAvatarUrl?: string | null;
  authorIsVeteran?: boolean;
  authorIsVerified?: boolean;
  authorVeteranId?: string | null;
  content: string;
  imageUrl?: string | null;
  likeCount: number;
  commentCount: number;
  likedByCurrentUser: boolean;
  createdAt: string;
  updatedAt?: string | null;
};

export type CommunityPostComment = {
  id: string;
  postId: string;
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

export type CreateCommunityPostPayload = {
  content: string;
  imageUrl?: string | null;
};

export type CreateCommunityPostCommentPayload = {
  content: string;
  parentCommentId?: string | null;
};
