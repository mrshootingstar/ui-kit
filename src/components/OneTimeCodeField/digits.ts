/** The digits of typed or pasted text, at most `length` of them: "123 456" and "123-456" both give "123456". Pure. */
export function codeDigits(text: string, length: number): string {
  return text.replace(/\D/g, '').slice(0, length);
}
