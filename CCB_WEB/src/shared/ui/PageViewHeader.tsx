import type { ReactNode } from "react";

type PageViewHeaderProps = {
  title: string;
  description?: string;
  actions?: ReactNode;
};

/** Tiêu đề page user/veteran — tiêu đề trái, `SegmentToggle` hoặc action phải. */
export function PageViewHeader({ title, description, actions }: PageViewHeaderProps) {
  return (
    <header className="mb-4 flex flex-wrap items-start justify-between gap-3">
      <div className="min-w-0 flex-1">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">{title}</h1>
        {description ? (
          <p className="mt-1 text-sm text-muted-foreground">{description}</p>
        ) : null}
      </div>
      {actions}
    </header>
  );
}
