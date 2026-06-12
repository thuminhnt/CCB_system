import { Toaster as Sonner } from "sonner";
import { useIsUserAppShell } from "@/features/user/_shared/shell/useIsUserAppShell";
import { useTheme } from "@/theme/ThemeProvider";
import "@/features/user/_shared/shell/userToast.css";

export function AppToaster() {
  const { resolvedTheme } = useTheme();
  const isUserPortal = useIsUserAppShell();

  return (
    <Sonner
      theme={resolvedTheme}
      richColors={!isUserPortal}
      position="top-right"
      closeButton
      duration={4000}
    />
  );
}
