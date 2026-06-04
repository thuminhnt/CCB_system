import { Toaster as Sonner } from "sonner";
import { useTheme } from "@/theme/ThemeProvider";

export function AppToaster() {
  const { resolvedTheme } = useTheme();

  return (
    <Sonner
      theme={resolvedTheme}
      richColors
      position="top-right"
      closeButton
      duration={4000}
    />
  );
}
