export function appScopedKey(document: Document, key: string): string {
  return `${key}:${new URL(document.baseURI).pathname}`;
}
