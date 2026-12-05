"use client";
import { cx as e } from "../../internal/cx.js";
import { Mark as t } from "../../internal/Mark.js";
import { Checkbox as n } from "react-aria-components";
import { Fragment as r, jsx as i, jsxs as a } from "react/jsx-runtime";
// src/components/Checkbox/Checkbox.tsx
function o({ children: o, className: s, ...c }) {
	return /* @__PURE__ */ i(n, {
		...c,
		className: e("kit-checkbox", s),
		children: ({ isSelected: e, isIndeterminate: n }) => /* @__PURE__ */ a(r, { children: [/* @__PURE__ */ i("span", {
			className: "kit-checkbox__box",
			children: (e || n) && /* @__PURE__ */ i(t, {
				kind: n ? "dash" : "check",
				className: "kit-checkbox__mark"
			})
		}), /* @__PURE__ */ i("span", {
			className: "kit-checkbox__label",
			children: o
		})] })
	});
}
export { o as Checkbox };
