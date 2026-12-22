"use client";
import { cx as e } from "../../internal/cx.js";
import { FieldLabel as t, FieldSupport as n } from "../../internal/Field.js";
import { CheckboxGroup as r } from "react-aria-components";
import { jsx as i, jsxs as a } from "react/jsx-runtime";
// src/components/CheckboxGroup/CheckboxGroup.tsx
var o = {
	label: "kit-checkbox-group__label",
	required: "kit-checkbox-group__required",
	description: "kit-checkbox-group__description",
	error: "kit-checkbox-group__error"
};
function s({ label: s, description: c, error: l, children: u, requiredLabel: d = "required", className: f, isInvalid: p, orientation: m = "vertical", ...h }) {
	return /* @__PURE__ */ a(r, {
		...h,
		isInvalid: p || !!l || void 0,
		className: e("kit-checkbox-group", f),
		"data-orientation": m,
		children: [
			/* @__PURE__ */ i(t, {
				classes: o,
				isRequired: h.isRequired,
				requiredLabel: d,
				children: s
			}),
			/* @__PURE__ */ i("div", {
				className: "kit-checkbox-group__items",
				children: u
			}),
			/* @__PURE__ */ i(n, {
				classes: o,
				description: c,
				error: l
			})
		]
	});
}
export { s as CheckboxGroup };
