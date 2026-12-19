"use client";
// src/components/OneTimeCodeField/digits.ts
function e(e, t) {
	return e.replace(/\D/g, "").slice(0, t);
}
export { e as codeDigits };
