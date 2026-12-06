"use client";
import { cx as e } from "../../internal/cx.js";
import { jsx as t, jsxs as n } from "react/jsx-runtime";
// src/components/Badge/Badge.tsx
function r({ label: r, status: i = "neutral", icon: a, className: o, ref: s }) {
	return /* @__PURE__ */ n("span", {
		ref: s,
		className: e("kit-badge", o),
		"data-status": i,
		children: [a && /* @__PURE__ */ t("span", {
			className: "kit-badge__icon",
			"aria-hidden": "true",
			children: a
		}), /* @__PURE__ */ t("span", {
			className: "kit-badge__label",
			children: r
		})]
	});
}
export { r as Badge };
