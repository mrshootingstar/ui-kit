"use client";
import { cx as e } from "../../internal/cx.js";
import { FieldLabel as t, FieldSupport as n, focusFromContainer as r } from "../../internal/Field.js";
import { browserFocus as i } from "../../adapters/index.js";
import { Input as a, TextField as o } from "react-aria-components";
import { jsx as s, jsxs as c } from "react/jsx-runtime";
import { useId as l, useRef as u } from "react";
// src/components/TextField/TextField.tsx
var d = {
	label: "kit-text-field__label",
	required: "kit-text-field__required",
	description: "kit-text-field__description",
	error: "kit-text-field__error"
};
function f({ label: f, description: p, error: m, placeholder: h, prefix: g, trailing: _, requiredLabel: v = "required", className: y, isInvalid: b, autoCapitalize: x, autoCorrect: S, spellCheck: C, ...w }) {
	let T = u(null), E = l(), D = [g !== void 0 && E, w["aria-describedby"]].filter(Boolean).join(" ") || void 0, O = /* @__PURE__ */ s(a, {
		ref: T,
		className: "kit-text-field__input",
		placeholder: h,
		autoCapitalize: x,
		autoCorrect: S,
		spellCheck: C
	}), k = /* @__PURE__ */ c("div", {
		className: e("kit-text-field__container", "kit-field__container"),
		onMouseDown: (e) => r(e, T.current, i),
		children: [f !== void 0 && /* @__PURE__ */ s(t, {
			classes: d,
			isRequired: w.isRequired,
			requiredLabel: v,
			children: f
		}), g === void 0 ? O : /* @__PURE__ */ c("div", {
			className: "kit-text-field__row",
			children: [/* @__PURE__ */ s("span", {
				id: E,
				className: "kit-text-field__prefix",
				children: g
			}), O]
		})]
	});
	return /* @__PURE__ */ c(o, {
		...w,
		"aria-describedby": D,
		isInvalid: b || !!m || void 0,
		className: e("kit-text-field", "kit-field", y),
		children: [_ === void 0 ? k : /* @__PURE__ */ c("div", {
			className: "kit-text-field__frame",
			children: [k, /* @__PURE__ */ s("div", {
				className: "kit-text-field__trailing",
				children: _
			})]
		}), /* @__PURE__ */ s(n, {
			classes: d,
			description: p,
			error: m
		})]
	});
}
export { f as TextField };
