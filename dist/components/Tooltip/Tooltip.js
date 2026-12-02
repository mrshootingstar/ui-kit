"use client";
import { cx as e } from "../../internal/cx.js";
import { Tooltip as t, TooltipTrigger as n } from "react-aria-components";
import { jsx as r, jsxs as i } from "react/jsx-runtime";
// src/components/Tooltip/Tooltip.tsx
function a({ label: a, children: o, placement: s = "top", delay: c, className: l }) {
	return /* @__PURE__ */ i(n, {
		delay: c,
		children: [o, /* @__PURE__ */ r(t, {
			placement: s,
			className: e("kit-tooltip", l),
			children: a
		})]
	});
}
export { a as Tooltip };
