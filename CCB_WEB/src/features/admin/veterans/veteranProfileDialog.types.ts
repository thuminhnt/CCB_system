export type VeteranForm = {
  fullName: string;
  birthYear: string;
  deathYear: string;
  hometown: string;
  achievements: string;
  status: string;
};

export type VeteranFieldErrors = Partial<Record<keyof VeteranForm, string>>;

export const emptyVeteranForm: VeteranForm = {
  fullName: "",
  birthYear: "",
  deathYear: "",
  hometown: "",
  achievements: "",
  status: "active",
};

export type VeteranProfileDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  userId?: string | null;
  veteranId?: string | null;
  onSaved?: () => void;
};
