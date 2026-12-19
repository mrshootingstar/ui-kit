"use client";
import { cx as e } from "../../internal/cx.js";
import { Button as t } from "react-aria-components";
import { jsx as n } from "react/jsx-runtime";
// src/components/PressTarget/PressTarget.tsx
function r({ children: r, "aria-label": i, isDisabled: a, onPress: o, onHoverChange: s, onFocusChange: c, className: l, style: u, ref: d }) {
	return /* @__PURE__ */ n(t, {
		ref: d,
		"aria-label": i,
		isDisabled: a,
		onPress: o,
		onHoverChange: s,
		onFocusChange: c,
		className: e("kit-press-target", l),
		style: u,
		children: r
	});
}
export { r as PressTarget };
