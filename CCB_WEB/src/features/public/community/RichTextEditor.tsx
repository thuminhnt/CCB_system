import { useEffect, useRef } from "react";
import { Bold, Italic, Palette, Underline } from "lucide-react";
import { cn } from "@/lib/utils";
import { useI18n } from "@/i18n/I18nProvider";

/** Facebook/Word-style preset sizes (px). */
const FONT_SIZES = [
  "10px",
  "11px",
  "12px",
  "13px",
  "14px",
  "15px",
  "16px",
  "17px",
  "18px",
  "20px",
  "22px",
  "24px",
  "28px",
  "32px",
  "36px",
  "48px",
] as const;

const TEXT_COLORS = [
  { label: "Đen", value: "#1c1917" },
  { label: "Đỏ", value: "#7a1f1f" },
  { label: "Xanh", value: "#1d4ed8" },
  { label: "Xanh lá", value: "#15803d" },
  { label: "Cam", value: "#c2410c" },
  { label: "Tím", value: "#7e22ce" },
] as const;

type RichTextEditorProps = {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  className?: string;
};

function wrapSelectionWithStyle(
  range: Range,
  apply: (span: HTMLSpanElement) => void
) {
  const span = document.createElement("span");
  apply(span);

  if (range.collapsed) {
    span.appendChild(document.createTextNode("\u200b"));
    range.insertNode(span);
    const textNode = span.firstChild!;
    range.setStart(textNode, textNode.textContent?.length ?? 1);
    range.collapse(true);
    return range;
  }

  span.appendChild(range.extractContents());
  range.insertNode(span);
  range.selectNodeContents(span);
  range.collapse(false);
  return range;
}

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

  const focusEditor = () => editorRef.current?.focus();

  const exec = (command: string, commandValue?: string) => {
    focusEditor();
    document.execCommand("styleWithCSS", false, "true");
    document.execCommand(command, false, commandValue);
    emitChange();
  };

  const applyInlineStyle = (apply: (span: HTMLSpanElement) => void) => {
    const el = editorRef.current;
    if (!el) return;
    el.focus();
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return;

    const range = selection.getRangeAt(0);
    if (!el.contains(range.commonAncestorContainer)) return;

    const nextRange = wrapSelectionWithStyle(range, apply);
    selection.removeAllRanges();
    selection.addRange(nextRange);
    emitChange();
  };

  const applyFontSize = (px: string) => {
    applyInlineStyle((span) => {
      span.style.fontSize = px;
    });
  };

  const applyColor = (color: string) => {
    applyInlineStyle((span) => {
      span.style.color = color;
    });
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
        <button
          type="button"
          className="uc-rich-editor__btn"
          aria-label={t("public.community_appeals.editor_italic")}
          onClick={() => exec("italic")}
        >
          <Italic className="size-4" />
        </button>
        <button
          type="button"
          className="uc-rich-editor__btn"
          aria-label={t("public.community_appeals.editor_underline")}
          onClick={() => exec("underline")}
        >
          <Underline className="size-4" />
        </button>
        <select
          className="uc-rich-editor__size"
          defaultValue="16px"
          aria-label={t("public.community_appeals.editor_font_size")}
          onChange={(e) => applyFontSize(e.target.value)}
        >
          {FONT_SIZES.map((size) => (
            <option key={size} value={size}>
              {size}
            </option>
          ))}
        </select>
        <div className="uc-rich-editor__colors" role="group" aria-label={t("public.community_appeals.editor_color")}>
          {TEXT_COLORS.map((color) => (
            <button
              key={color.value}
              type="button"
              className="uc-rich-editor__color-swatch"
              title={color.label}
              style={{ backgroundColor: color.value }}
              onClick={() => applyColor(color.value)}
            />
          ))}
        </div>
        <button
          type="button"
          className="uc-rich-editor__btn"
          aria-label={t("public.community_appeals.editor_custom_color")}
          onClick={() => colorInputRef.current?.click()}
        >
          <Palette className="size-4" />
        </button>
        <input
          ref={colorInputRef}
          type="color"
          className="sr-only"
          defaultValue="#1c1917"
          onChange={(e) => applyColor(e.target.value)}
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
