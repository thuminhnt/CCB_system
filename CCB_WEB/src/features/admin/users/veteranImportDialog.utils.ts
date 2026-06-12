export function saveBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

export function importStatusLabel(t: (key: string) => string, status: string) {
  const key = `users.import.status.${status.toLowerCase()}`;
  const translated = t(key);
  return translated === key ? status : translated;
}
