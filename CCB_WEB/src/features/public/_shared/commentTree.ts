export type CommentTreeItem = {
  id: string;
  authorName: string;
  authorAvatarUrl?: string | null;
  authorIsVeteran?: boolean;
  authorIsVerified?: boolean;
  authorVeteranId?: string | null;
  content: string;
  parentCommentId?: string | null;
  createdAt: string;
};

export type CommentNode<T extends CommentTreeItem = CommentTreeItem> = T & {
  replies: CommentNode<T>[];
};

export function buildCommentTree<T extends CommentTreeItem>(comments: T[]): CommentNode<T>[] {
  const nodes = new Map<string, CommentNode<T>>();

  for (const comment of comments) {
    nodes.set(comment.id, { ...comment, replies: [] });
  }

  const roots: CommentNode<T>[] = [];

  for (const comment of comments) {
    const node = nodes.get(comment.id);
    if (!node) continue;

    if (comment.parentCommentId && nodes.has(comment.parentCommentId)) {
      nodes.get(comment.parentCommentId)!.replies.push(node);
    } else {
      roots.push(node);
    }
  }

  return roots;
}
