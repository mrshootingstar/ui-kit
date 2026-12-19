"use client";
import { cx as e } from "../../internal/cx.js";
import { FieldLabel as t, FieldSupport as n, focusFromContainer as r } from "../../internal/Field.js";
import { browserFocus as i } from "../../adapters/index.js";
import { TextArea as a, TextField as o } from "react-aria-components";
import { jsx as s, jsxs as c } from "react/jsx-runtime";
import { useRef as l, useState as u } from "react";
// src/components/TextField/TextArea.tsx
var d = {
	label: "kit-text-area__label",
	required: "kit-text-area__required",
	description: "kit-text-area__description",
	error: "kit-text-area__error"
};
function f({ label: f, description: p, error: m, placeholder: h, rows: g = 3, autoGrow: _ = !1, maxRows: v, requiredLabel: y = "required", className: b, isInvalid: x, autoCapitalize: S, autoCorrect: C, spellCheck: w, ...T }) {
	let E = l(null), [D, O] = u(T.defaultValue ?? ""), k = T.value ?? D, A = (e) => {
		O(e), T.onChange?.(e);
	}, j = /* @__PURE__ */ s(a, {
		ref: E,
		className: "kit-text-area__input",
		placeholder: h,
		rows: g,
		autoCapitalize: S,
		autoCorrect: C,
		spellCheck: w
	});
	return /* @__PURE__ */ c(o, {
		...T,
		onChange: A,
		isInvalid: x || !!m || void 0,
		className: e("kit-text-area", "kit-field", b),
		children: [/* @__PURE__ */ c("div", {
			className: e("kit-text-area__container", "kit-field__container"),
			onMouseDown: (e) => r(e, E.current, i),
			children: [f !== void 0 && /* @__PURE__ */ s(t, {
				classes: d,
				isRequired: T.isRequired,
				requiredLabel: y,
				children: f
			}), _ ? /* @__PURE__ */ c("div", {
				className: "kit-text-area__grow",
				style: v ? { "--_kit-text-area-max-rows": v } : void 0,
				children: [j, /* @__PURE__ */ s("span", {
					className: "kit-text-area__mirror",
					"aria-hidden": "true",
					children: `${k || h || ""} `
				})]
			}) : j]
		}), /* @__PURE__ */ s(n, {
			classes: d,
			description: p,
			error: m
		})]
	});
}
export { f as TextArea };
