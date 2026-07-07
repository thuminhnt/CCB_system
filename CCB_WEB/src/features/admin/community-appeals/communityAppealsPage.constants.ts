export type CommunityAppealForm = {
  title: string;
  content: string;
  excerpt: string;
  imageUrl: string;
  appealType: string;
  organizationName: string;
  bankName: string;
  bankAccount: string;
  bankImageUrl: string;
  transferNote: string;
  contactPhone: string;
  contactEmail: string;
  deadline: string;
};

export const emptyCommunityAppealForm: CommunityAppealForm = {
  title: "",
  content: "",
  excerpt: "",
  imageUrl: "",
  appealType: "community_activity",
  organizationName: "",
  bankName: "",
  bankAccount: "",
  bankImageUrl: "",
  transferNote: "",
  contactPhone: "",
  contactEmail: "",
  deadline: "",
};

export function toCommunityAppealPayload(form: CommunityAppealForm) {
  return {
    title: form.title.trim(),
    content: form.content.trim() || null,
    excerpt: form.excerpt.trim() || null,
    imageUrl: form.imageUrl.trim() || null,
    appealType: form.appealType,
    organizationName: form.organizationName.trim() || null,
    bankName: form.bankName.trim() || null,
    bankAccount: form.bankAccount.trim() || null,
    bankImageUrl: form.bankImageUrl.trim() || null,
    transferNote: form.transferNote.trim() || null,
    contactPhone: form.contactPhone.trim() || null,
    contactEmail: form.contactEmail.trim() || null,
    deadline: form.deadline.trim() || null,
  };
}
