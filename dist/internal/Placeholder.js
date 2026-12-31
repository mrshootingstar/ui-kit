"use client";
import { cx as e } from "./cx.js";
import { VisuallyHidden as t } from "react-aria-components";
import { jsx as n } from "react/jsx-runtime";
// src/internal/Placeholder.tsx
function r({ className: t, style: r }) {
	return /* @__PURE__ */ n("span", {
		className: e("kit-placeholder", t),
		style: r,
		"aria-hidden": "true"
	});
}
function i({ words: e }) {
	return /* @__PURE__ */ n(t, {
		elementType: "span",
		role: "status",
		children: e
	});
}
export { i as LoadingStatus, r as Placeholder };
