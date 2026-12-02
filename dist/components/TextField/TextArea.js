"use client";
import { cx as e } from "../../internal/cx.js";
import { FieldLabel as t, FieldSupport as n, focusFromContainer as r } from "../../internal/Field.js";
import { browserFocus as i } from "../../adapters/index.js";
import { TextArea as a, TextField as o } from "react-aria-components";
import { jsx as s, jsxs as c } from "react/jsx-runtime";
import { useRef as l } from "react";
// src/components/TextField/TextArea.tsx
var u = {
	label: "kit-text-area__label",
	required: "kit-text-area__required",
	description: "kit-text-area__description",
	error: "kit-text-area__error"
};
function d({ label: d, description: f, error: p, placeholder: m, rows: h = 3, requiredLabel: g = "required", className: _, isInvalid: v, autoCapitalize: y, autoCorrect: b, spellCheck: x, ...S }) {
	let C = l(null);
	return /* @__PURE__ */ c(o, {
		...S,
		isInvalid: v || !!p || void 0,
		className: e("kit-text-area", "kit-field", _),
		children: [/* @__PURE__ */ c("div", {
			className: e("kit-text-area__container", "kit-field__container"),
			onMouseDown: (e) => r(e, C.current, i),
			children: [d !== void 0 && /* @__PURE__ */ s(t, {
				classes: u,
				isRequired: S.isRequired,
				requiredLabel: g,
				children: d
			}), /* @__PURE__ */ s(a, {
				ref: C,
				className: "kit-text-area__input",
				placeholder: m,
				rows: h,
				autoCapitalize: y,
				autoCorrect: b,
				spellCheck: x
			})]
		}), /* @__PURE__ */ s(n, {
			classes: u,
			description: f,
			error: p
		})]
	});
}
export { d as TextArea };
