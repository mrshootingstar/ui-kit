"use client";
import { cx as e } from "../../internal/cx.js";
import { Button as t } from "react-aria-components";
import { jsx as n } from "react/jsx-runtime";
// src/components/PressTarget/PressTarget.tsx
function r({ children: r, "aria-label": i, "aria-current": a, isDisabled: o, onPress: s, onHoverChange: c, onFocusChange: l, className: u, style: d, ref: f }) {
	return /* @__PURE__ */ n(t, {
		ref: f,
		"aria-label": i,
		"aria-current": a,
		isDisabled: o,
		onPress: s,
		onHoverChange: c,
		onFocusChange: l,
		className: e("kit-press-target", u),
		style: d,
		children: r
	});
}
export { r as PressTarget };
