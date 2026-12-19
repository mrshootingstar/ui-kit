"use client";
import { cx as e } from "../../internal/cx.js";
import { Separator as t } from "react-aria-components";
import { jsx as n } from "react/jsx-runtime";
// src/components/Divider/Divider.tsx
function r({ orientation: r = "horizontal", inset: i = !1, className: a, ref: o }) {
	return /* @__PURE__ */ n(t, {
		ref: o,
		orientation: r,
		className: e("kit-divider", a),
		"data-orientation": r,
		"data-inset": i || void 0
	});
}
export { r as Divider };
