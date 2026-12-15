"use client";
// src/internal/assignRef.ts
function e(e, t) {
	typeof e == "function" ? e(t) : e && (e.current = t);
}
export { e as assignRef };
