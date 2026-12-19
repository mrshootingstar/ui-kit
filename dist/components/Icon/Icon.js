"use client";
import { cx as e } from "../../internal/cx.js";
import { jsx as t } from "react/jsx-runtime";
// src/components/Icon/Icon.tsx
function n({ glyph: n, label: r, className: i, ref: a }) {
	return /* @__PURE__ */ t("span", {
		...r ? {
			role: "img",
			"aria-label": r
		} : { "aria-hidden": !0 },
		ref: a,
		className: e("kit-icon", i),
		children: n
	});
}
export { n as Icon };
