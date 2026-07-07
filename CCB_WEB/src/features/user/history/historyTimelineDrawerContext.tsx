import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

type HistoryTimelineDrawerContextValue = {
  open: boolean;
  setOpen: (open: boolean) => void;
  openDrawer: () => void;
  closeDrawer: () => void;
  toggleDrawer: () => void;
};

const HistoryTimelineDrawerContext =
  createContext<HistoryTimelineDrawerContextValue | null>(null);

export function HistoryTimelineDrawerProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);

  const openDrawer = useCallback(() => setOpen(true), []);
  const closeDrawer = useCallback(() => setOpen(false), []);
  const toggleDrawer = useCallback(() => setOpen((value) => !value), []);

  const value = useMemo(
    () => ({
      open,
      setOpen,
      openDrawer,
      closeDrawer,
      toggleDrawer,
    }),
    [open, openDrawer, closeDrawer, toggleDrawer]
  );

  return (
    <HistoryTimelineDrawerContext.Provider value={value}>
      {children}
    </HistoryTimelineDrawerContext.Provider>
  );
}

export function useHistoryTimelineDrawer() {
  const context = useContext(HistoryTimelineDrawerContext);
  if (context == null) {
    throw new Error("useHistoryTimelineDrawer must be used within HistoryTimelineDrawerProvider");
  }
  return context;
}

export function useHistoryTimelineDrawerOptional() {
  return useContext(HistoryTimelineDrawerContext);
}
