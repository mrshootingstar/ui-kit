"use client";
import { cx as e } from "../../internal/cx.js";
import { FieldLabel as t, FieldSupport as n } from "../../internal/Field.js";
import { Radio as r, RadioGroup as i } from "react-aria-components";
import { jsx as a, jsxs as o } from "react/jsx-runtime";
// src/components/RadioGroup/RadioGroup.tsx
var s = {
	label: "kit-radio-group__label",
	required: "kit-radio-group__required",
	description: "kit-radio-group__description",
	error: "kit-radio-group__error"
};
function c({ label: r, description: c, error: l, children: u, requiredLabel: d = "required", className: f, isInvalid: p, ...m }) {
	return /* @__PURE__ */ o(i, {
		...m,
		isInvalid: p || !!l || void 0,
		className: e("kit-radio-group", f),
		children: [
			/* @__PURE__ */ a(t, {
				classes: s,
				isRequired: m.isRequired,
				requiredLabel: d,
				children: r
			}),
			/* @__PURE__ */ a("div", {
				className: "kit-radio-group__items",
				children: u
			}),
			/* @__PURE__ */ a(n, {
				classes: s,
				description: c,
				error: l
			})
		]
	});
}
function l({ children: t, leading: n, className: i, ...s }) {
	return /* @__PURE__ */ o(r, {
		...s,
		className: e("kit-radio", i),
		children: [
			/* @__PURE__ */ a("span", {
				className: "kit-radio__control",
				children: /* @__PURE__ */ a("span", { className: "kit-radio__dot" })
			}),
			n !== void 0 && /* @__PURE__ */ a("span", {
				className: "kit-radio__leading",
				"aria-hidden": "true",
				children: n
			}),
			/* @__PURE__ */ a("span", {
				className: "kit-radio__label",
				children: t
			})
		]
	});
}
var u = /*#__PURE__*/ Object.assign(c, { Item: l });
export { u as RadioGroup };
