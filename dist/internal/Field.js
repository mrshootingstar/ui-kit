"use client";
import { cx as e } from "./cx.js";
import { FieldError as t, Label as n, Text as r } from "react-aria-components";
import { Fragment as i, jsx as a, jsxs as o } from "react/jsx-runtime";
// src/internal/Field.tsx
function s({ classes: t, children: r, isRequired: i, requiredLabel: s }) {
	return /* @__PURE__ */ o(n, {
		className: e("kit-field__label", t.label),
		children: [
			r,
			i && " ",
			i && /* @__PURE__ */ a("span", {
				className: e("kit-field__required", t.required),
				role: "img",
				"aria-label": s,
				children: "*"
			})
		]
	});
}
function c({ classes: n, description: s, error: c }) {
	return /* @__PURE__ */ o(i, { children: [s && /* @__PURE__ */ a(r, {
		slot: "description",
		className: e("kit-field__description", n.description),
		children: s
	}), /* @__PURE__ */ a(t, {
		className: e("kit-field__error", n.error),
		children: c
	})] });
}
function l(e, t, n) {
	n.pressFocuses(t, e.target) && (e.preventDefault(), n.moveTo(t));
}
export { s as FieldLabel, c as FieldSupport, l as focusFromContainer };
