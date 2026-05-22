import { toast } from "sonner";
import { resolveToastMessage } from "@/lib/toastI18n";

/** Shared toast — messages via i18n keys or pre-translated text. */
export const appToast = {
  success(messageOrKey: string, params?: Record<string, string | number>) {
    toast.success(resolveToastMessage(messageOrKey, params));
  },
  error(messageOrKey: string, params?: Record<string, string | number>) {
    toast.error(resolveToastMessage(messageOrKey, params));
  },
  info(messageOrKey: string, params?: Record<string, string | number>) {
    toast.info(resolveToastMessage(messageOrKey, params));
  },
};
