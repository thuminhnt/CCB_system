/** Public veteran profile route when author has a linked CCB record. */
export function communityAuthorProfilePath(authorVeteranId?: string | null) {
  if (!authorVeteranId) return null;
  return `/veterans/${authorVeteranId}`;
}
