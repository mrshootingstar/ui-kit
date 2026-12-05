"use client";
import { cx as e } from "../../internal/cx.js";
import { Mark as t } from "../../internal/Mark.js";
import { Switch as n } from "react-aria-components";
import { Fragment as r, jsx as i, jsxs as a } from "react/jsx-runtime";
// src/components/Switch/Switch.tsx
function o({ children: o, className: s, ...c }) {
	return /* @__PURE__ */ i(n, {
		...c,
		className: e("kit-switch", s),
		children: ({ isSelected: e }) => /* @__PURE__ */ a(r, { children: [/* @__PURE__ */ i("span", {
			className: "kit-switch__label",
			children: o
		}), /* @__PURE__ */ i("span", {
			className: "kit-switch__track",
			children: /* @__PURE__ */ i("span", {
				className: "kit-switch__handle",
				children: e && /* @__PURE__ */ i(t, {
					kind: "check",
					className: "kit-switch__icon"
				})
			})
		})] })
	});
}
export { o as Switch };
