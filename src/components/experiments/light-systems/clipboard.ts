export type ClipboardWriter = Pick<Clipboard, 'writeText'>;

export async function copyToClipboard(
  text: string,
  clipboard: ClipboardWriter | undefined =
    typeof navigator === 'undefined' ? undefined : navigator.clipboard
): Promise<void> {
  if (!clipboard?.writeText) {
    throw new Error('Clipboard access is unavailable in this browser.');
  }
  await clipboard.writeText(text);
}
