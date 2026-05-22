import type { ReactNode } from "react";
import {
  EyeIcon,
  MoreHorizontalIcon,
  PencilIcon,
  Trash2Icon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useI18n } from "@/i18n/I18nProvider";

export type RowAction = {
  label: string;
  onClick: () => void;
};

type TableRowActionsProps = {
  entityName?: string;
  onView?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  moreActions?: RowAction[];
};

export function TableRowActions({
  entityName,
  onView,
  onEdit,
  onDelete,
  moreActions = [],
}: TableRowActionsProps) {
  const { t } = useI18n();
  const name = entityName ?? "";

  const iconBtn = (
    label: string,
    onClick: () => void,
    icon: ReactNode,
    destructive = false
  ) => (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={onClick}
          aria-label={label}
          className={
            destructive
              ? "text-destructive hover:bg-destructive/10 hover:text-destructive"
              : undefined
          }
        >
          {icon}
        </Button>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );

  return (
    <div className="flex items-center justify-end gap-0.5">
      {onView
        ? iconBtn(`${t("common.view")} ${name}`.trim(), onView, <EyeIcon />)
        : null}
      {onEdit
        ? iconBtn(`${t("common.edit")} ${name}`.trim(), onEdit, <PencilIcon />)
        : null}
      {onDelete
        ? iconBtn(
            `${t("common.delete")} ${name}`.trim(),
            onDelete,
            <Trash2Icon />,
            true
          )
        : null}
      {moreActions.length > 0 ? (
        <DropdownMenu>
          <Tooltip>
            <TooltipTrigger asChild>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label={t("common.more_actions")}
                >
                  <MoreHorizontalIcon />
                </Button>
              </DropdownMenuTrigger>
            </TooltipTrigger>
            <TooltipContent>{t("common.more_actions")}</TooltipContent>
          </Tooltip>
          <DropdownMenuContent align="end">
            {moreActions.map((action, i) => (
              <DropdownMenuItem key={i} onClick={action.onClick}>
                {action.label}
              </DropdownMenuItem>
            ))}
            {onDelete ? (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  className="text-destructive focus:text-destructive"
                  onClick={onDelete}
                >
                  {t("common.delete")}
                </DropdownMenuItem>
              </>
            ) : null}
          </DropdownMenuContent>
        </DropdownMenu>
      ) : null}
    </div>
  );
}
