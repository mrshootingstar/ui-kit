"use client";
import { cx as e } from "../../internal/cx.js";
import { Mark as t } from "../../internal/Mark.js";
import { Checkbox as n } from "react-aria-components";
import { Fragment as r, jsx as i, jsxs as a } from "react/jsx-runtime";
import { useId as o, useState as s } from "react";
// src/components/Checkbox/Checkbox.tsx
function c({ children: c, description: l, className: u, ...d }) {
	let f = o(), [p, m] = s(!1), h = (e) => {
		m(!0), d.onChange?.(e);
	}, g = l != null && l !== !1 && l !== "", _ = /* @__PURE__ */ i(n, {
		...d,
		onChange: h,
		"aria-describedby": g ? f : void 0,
		className: e("kit-checkbox", u),
		children: ({ isSelected: e, isIndeterminate: n }) => /* @__PURE__ */ a(r, { children: [/* @__PURE__ */ i("span", {
			className: "kit-checkbox__box",
			"data-drawn": p || void 0,
			children: (e || n) && /* @__PURE__ */ i(t, {
				kind: n ? "dash" : "check",
				className: "kit-checkbox__mark"
			})
		}), /* @__PURE__ */ i("span", {
			className: "kit-checkbox__label",
			children: c
		})] })
	});
	return g ? /* @__PURE__ */ a("div", {
		className: "kit-checkbox-field",
		"data-disabled": d.isDisabled || void 0,
		children: [_, /* @__PURE__ */ i("span", {
			id: f,
			className: "kit-checkbox-field__description",
			children: l
		})]
	}) : _;
}
export { c as Checkbox };
