export type ToastTranslateFn = (
  key: string,
  params?: Record<string, string | number>
) => string;

let translate: ToastTranslateFn | null = null;

export function setToastTranslator(t: ToastTranslateFn) {
  translate = t;
}

export function getToastTranslator(): ToastTranslateFn | null {
  return translate;
}

/** Resolve i18n key at toast show time (follows current locale). */
export function resolveToastMessage(
  messageOrKey: string,
  params?: Record<string, string | number>
): string {
  if (!translate) return messageOrKey;
  const text = translate(messageOrKey, params);
  return text !== messageOrKey ? text : messageOrKey;
}
