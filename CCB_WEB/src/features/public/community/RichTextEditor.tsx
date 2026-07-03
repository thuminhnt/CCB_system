import { useEffect, useRef } from "react";
import { Bold, Palette } from "lucide-react";
import { cn } from "@/lib/utils";
import { useI18n } from "@/i18n/I18nProvider";

const FONT_SIZES = [
  { labelKey: "public.community_appeals.editor_size_small", value: "14px" },
  { labelKey: "public.community_appeals.editor_size_normal", value: "16px" },
  { labelKey: "public.community_appeals.editor_size_large", value: "20px" },
  { labelKey: "public.community_appeals.editor_size_xlarge", value: "24px" },
] as const;

type RichTextEditorProps = {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  className?: string;
};

export function RichTextEditor({ value, onChange, placeholder, className }: RichTextEditorProps) {
  const { t } = useI18n();
  const editorRef = useRef<HTMLDivElement>(null);
  const colorInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const el = editorRef.current;
    if (!el) return;
    if (el.innerHTML !== value) {
      el.innerHTML = value;
    }
  }, [value]);

  const emitChange = () => {
    const el = editorRef.current;
    if (!el) return;
    onChange(el.innerHTML);
  };

  const exec = (command: string, commandValue?: string) => {
    editorRef.current?.focus();
    document.execCommand(command, false, commandValue);
    emitChange();
  };

  const applyFontSize = (px: string) => {
    const el = editorRef.current;
    if (!el) return;
    el.focus();
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) {
      el.style.fontSize = px;
      emitChange();
      return;
    }

    const range = selection.getRangeAt(0);
    if (range.collapsed) {
      el.style.fontSize = px;
      emitChange();
      return;
    }

    const span = document.createElement("span");
    span.style.fontSize = px;
    span.appendChild(range.extractContents());
    range.insertNode(span);
    selection.removeAllRanges();
    emitChange();
  };

  return (
    <div className={cn("uc-rich-editor", className)}>
      <div className="uc-rich-editor__toolbar">
        <button
          type="button"
          className="uc-rich-editor__btn"
          aria-label={t("public.community_appeals.editor_bold")}
          onClick={() => exec("bold")}
        >
          <Bold className="size-4" />
        </button>
        <select
          className="uc-rich-editor__size"
          defaultValue="16px"
          aria-label={t("public.community_appeals.editor_font_size")}
          onChange={(e) => applyFontSize(e.target.value)}
        >
          {FONT_SIZES.map((size) => (
            <option key={size.value} value={size.value}>
              {t(size.labelKey)}
            </option>
          ))}
        </select>
        <button
          type="button"
          className="uc-rich-editor__btn"
          aria-label={t("public.community_appeals.editor_color")}
          onClick={() => colorInputRef.current?.click()}
        >
          <Palette className="size-4" />
        </button>
        <input
          ref={colorInputRef}
          type="color"
          className="sr-only"
          defaultValue="#7a1f1f"
          onChange={(e) => exec("foreColor", e.target.value)}
        />
      </div>
      <div
        ref={editorRef}
        className="uc-rich-editor__surface"
        contentEditable
        role="textbox"
        aria-multiline="true"
        data-placeholder={placeholder}
        onInput={emitChange}
        onBlur={emitChange}
        suppressContentEditableWarning
      />
    </div>
  );
}
