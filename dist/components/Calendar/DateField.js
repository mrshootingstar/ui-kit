"use client";
import { cx as e } from "../../internal/cx.js";
import { FieldLabel as t, FieldSupport as n, focusFromContainer as r } from "../../internal/Field.js";
import { browserFocus as i } from "../../adapters/index.js";
import { Segments as a } from "./Segments.js";
import { dayOf as o, stepMinute as s, timeOf as c, toDayValue as l, toTimeValue as u } from "./iso.js";
import { DateField as d, TimeField as f } from "react-aria-components";
import { jsx as p, jsxs as m } from "react/jsx-runtime";
import { useRef as h, useState as g } from "react";
// src/components/Calendar/DateField.tsx
var _ = {
	label: "kit-date-field__label",
	required: "kit-date-field__required",
	description: "kit-date-field__description",
	error: "kit-date-field__error"
};
function v({ label: n, isRequired: a, requiredLabel: o, children: s, firstSegment: c }) {
	return /* @__PURE__ */ m("div", {
		className: e("kit-date-field__container", "kit-field__container"),
		onMouseDown: (e) => r(e, c.current, i),
		children: [n !== void 0 && /* @__PURE__ */ p(t, {
			classes: _,
			isRequired: a,
			requiredLabel: o,
			children: n
		}), s]
	});
}
function y({ label: t, description: r, error: i, value: s, defaultValue: c, onChange: u, minValue: f, maxValue: g, isInvalid: y, requiredLabel: b = "required", className: x, ...S }) {
	let C = h(null);
	return /* @__PURE__ */ m(d, {
		...S,
		value: l(s),
		defaultValue: l(c),
		onChange: u && ((e) => u(e ? o(e) : null)),
		minValue: l(f),
		maxValue: l(g),
		isInvalid: y || !!i || void 0,
		className: e("kit-date-field", "kit-field", x),
		children: [/* @__PURE__ */ p(v, {
			label: t,
			isRequired: S.isRequired,
			requiredLabel: b,
			firstSegment: C,
			children: /* @__PURE__ */ p(a, { firstRef: C })
		}), /* @__PURE__ */ p(n, {
			classes: _,
			description: r,
			error: i
		})]
	});
}
var b = {
	ArrowUp: 1,
	ArrowDown: -1
};
function x({ label: t, description: r, error: i, value: o, defaultValue: l = null, onChange: d, hourCycle: y, minuteStep: x, isInvalid: S, requiredLabel: C = "required", className: w, ...T }) {
	let E = h(null), [D, O] = g(l), k = o === void 0 ? D : o, A = (e) => {
		O(e), d?.(e);
	}, j = (e) => {
		let t = b[e.key], n = e.target;
		if (!x || !t || !k || n.dataset.type !== "minute" || T.isReadOnly) return;
		e.preventDefault(), e.stopPropagation();
		let r = u(k);
		A(c(r.set({ minute: s(r.minute, x, t) })));
	};
	return /* @__PURE__ */ m(f, {
		...T,
		value: u(k),
		onChange: (e) => A(e ? c(e) : null),
		hourCycle: y,
		isInvalid: S || !!i || void 0,
		className: e("kit-date-field", "kit-time-field", "kit-field", w),
		children: [/* @__PURE__ */ p(v, {
			label: t,
			isRequired: T.isRequired,
			requiredLabel: C,
			firstSegment: E,
			children: /* @__PURE__ */ p("div", {
				className: "kit-time-field__segments",
				onKeyDownCapture: j,
				children: /* @__PURE__ */ p(a, { firstRef: E })
			})
		}), /* @__PURE__ */ p(n, {
			classes: _,
			description: r,
			error: i
		})]
	});
}
export { y as DateField, x as TimeField };
