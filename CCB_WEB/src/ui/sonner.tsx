import { Toaster as Sonner } from "sonner";
import { useTheme } from "@/theme/ThemeProvider";
import "@/lib/appToastTheme.css";
import "@/features/user/_shared/shell/userToast.css";

export function AppToaster() {
  const { resolvedTheme } = useTheme();

  return (
    <Sonner
      theme={resolvedTheme}
      richColors={false}
      position="top-right"
      closeButton
      duration={4000}
    />
  );
}
