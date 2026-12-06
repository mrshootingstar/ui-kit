"use client";
import { cx as e } from "../../internal/cx.js";
import { Mark as t } from "../../internal/Mark.js";
import { Checkbox as n } from "react-aria-components";
import { Fragment as r, jsx as i, jsxs as a } from "react/jsx-runtime";
import { useId as o } from "react";
// src/components/Checkbox/Checkbox.tsx
function s({ children: s, description: c, className: l, ...u }) {
	let d = o(), f = c != null && c !== !1 && c !== "", p = /* @__PURE__ */ i(n, {
		...u,
		"aria-describedby": f ? d : void 0,
		className: e("kit-checkbox", l),
		children: ({ isSelected: e, isIndeterminate: n }) => /* @__PURE__ */ a(r, { children: [/* @__PURE__ */ i("span", {
			className: "kit-checkbox__box",
			children: (e || n) && /* @__PURE__ */ i(t, {
				kind: n ? "dash" : "check",
				className: "kit-checkbox__mark"
			})
		}), /* @__PURE__ */ i("span", {
			className: "kit-checkbox__label",
			children: s
		})] })
	});
	return f ? /* @__PURE__ */ a("div", {
		className: "kit-checkbox-field",
		"data-disabled": u.isDisabled || void 0,
		children: [p, /* @__PURE__ */ i("span", {
			id: d,
			className: "kit-checkbox-field__description",
			children: c
		})]
	}) : p;
}
export { s as Checkbox };
