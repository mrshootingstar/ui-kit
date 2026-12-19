"use client";
import { cx as e } from "../../internal/cx.js";
import { focusFromContainer as t } from "../../internal/Field.js";
import { Mark as n } from "../../internal/Mark.js";
import { browserFocus as r, browserPicker as i } from "../../adapters/index.js";
import { fieldClasses as a } from "./fieldClasses.js";
import { jsx as o, jsxs as s } from "react/jsx-runtime";
import { useId as c, useRef as l } from "react";
// src/components/Select/NativeSelect.tsx
var u = (e) => e ? "true" : void 0;
function d({ label: d, description: f, error: p, children: m, value: h, defaultValue: g, onChange: _, isDisabled: v, isRequired: y, isInvalid: b, name: x, id: S, requiredLabel: C, className: w, ref: T, "aria-label": E, "aria-labelledby": D }) {
	let O = c(), k = S ?? O, A = `${k}-description`, j = `${k}-error`, M = !!(b || p), N = [f ? A : "", M && p ? j : ""].filter(Boolean).join(" ") || void 0, P = l(null);
	return /* @__PURE__ */ s("div", {
		ref: T,
		className: e("kit-select", "kit-field", w),
		"data-native": "true",
		"data-disabled": u(v),
		"data-invalid": u(M),
		"data-required": u(y),
		children: [
			/* @__PURE__ */ s("div", {
				className: e("kit-select__container", "kit-field__container"),
				onMouseDown: (e) => {
					e.target !== P.current && (t(e, P.current, r), v || i.open(P.current));
				},
				children: [d !== void 0 && /* @__PURE__ */ s("label", {
					className: e("kit-field__label", a.label),
					htmlFor: k,
					children: [
						d,
						y && " ",
						y && /* @__PURE__ */ o("span", {
							className: e("kit-field__required", a.required),
							role: "img",
							"aria-label": C,
							children: "*"
						})
					]
				}), /* @__PURE__ */ s("div", {
					className: "kit-select__trigger",
					children: [/* @__PURE__ */ o("select", {
						ref: P,
						id: k,
						className: "kit-select__native",
						name: x,
						value: h,
						defaultValue: g,
						onChange: _ && ((e) => _(e.target.value)),
						disabled: v,
						required: y,
						"aria-invalid": M || void 0,
						"aria-label": E,
						"aria-labelledby": D,
						"aria-describedby": N,
						children: m
					}), /* @__PURE__ */ o(n, {
						kind: "chevron",
						className: "kit-select__chevron"
					})]
				})]
			}),
			f && /* @__PURE__ */ o("div", {
				id: A,
				className: e("kit-field__description", a.description),
				children: f
			}),
			M && p && /* @__PURE__ */ o("div", {
				id: j,
				className: e("kit-field__error", a.error),
				children: p
			})
		]
	});
}
function f({ requiredLabel: e = "required", ...t }) {
	return /* @__PURE__ */ o(d, {
		...t,
		requiredLabel: e
	});
}
function p({ value: e, children: t, isDisabled: n, lang: r }) {
	return /* @__PURE__ */ o("option", {
		value: e,
		disabled: n,
		lang: r,
		children: t
	});
}
var m = /*#__PURE__*/ Object.assign(f, { Option: p });
export { m as NativeSelect, d as NativeSelectField, p as SelectOption };
