"use client";
import { cx as e } from "../../internal/cx.js";
import { FieldLabel as t, FieldSupport as n, focusFromContainer as r } from "../../internal/Field.js";
import { useControlledSelection as i } from "../../internal/useControlledSelection.js";
import { browserFocus as a, browserTextSelection as o } from "../../adapters/index.js";
import { TextArea as s, TextField as c } from "react-aria-components";
import { jsx as l, jsxs as u } from "react/jsx-runtime";
import { useRef as d, useState as f } from "react";
// src/components/TextField/TextArea.tsx
var p = {
	label: "kit-text-area__label",
	required: "kit-text-area__required",
	description: "kit-text-area__description",
	error: "kit-text-area__error"
};
function m({ label: m, description: h, error: g, placeholder: _, rows: v = 3, autoGrow: y = !1, maxRows: b, requiredLabel: x = "required", className: S, isInvalid: C, autoCapitalize: w, autoCorrect: T, spellCheck: E, selection: D, onSelectionChange: O, focusOnSelect: k, ...A }) {
	let j = d(null), M = i(j, {
		selection: D,
		onSelectionChange: O,
		focusOnSelect: k
	}, {
		selection: o,
		focus: a
	}), [N, P] = f(A.defaultValue ?? ""), F = A.value ?? N, I = (e) => {
		P(e), A.onChange?.(e);
	}, L = /* @__PURE__ */ l(s, {
		ref: j,
		className: "kit-text-area__input",
		placeholder: _,
		rows: v,
		autoCapitalize: w,
		autoCorrect: T,
		spellCheck: E,
		onSelect: M
	});
	return /* @__PURE__ */ u(c, {
		...A,
		onChange: I,
		isInvalid: C || !!g || void 0,
		className: e("kit-text-area", "kit-field", S),
		children: [/* @__PURE__ */ u("div", {
			className: e("kit-text-area__container", "kit-field__container"),
			onMouseDown: (e) => r(e, j.current, a),
			children: [m !== void 0 && /* @__PURE__ */ l(t, {
				classes: p,
				isRequired: A.isRequired,
				requiredLabel: x,
				children: m
			}), y ? /* @__PURE__ */ u("div", {
				className: "kit-text-area__grow",
				style: b ? { "--_kit-text-area-max-rows": b } : void 0,
				children: [L, /* @__PURE__ */ l("span", {
					className: "kit-text-area__mirror",
					"aria-hidden": "true",
					children: `${F || _ || ""} `
				})]
			}) : L]
		}), /* @__PURE__ */ l(n, {
			classes: p,
			description: h,
			error: g
		})]
	});
}
export { m as TextArea };
