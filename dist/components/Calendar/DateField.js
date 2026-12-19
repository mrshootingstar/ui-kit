"use client";
import { cx as e } from "../../internal/cx.js";
import { FieldLabel as t, FieldSupport as n, focusFromContainer as r } from "../../internal/Field.js";
import { browserFocus as i } from "../../adapters/index.js";
import { Segments as a } from "./Segments.js";
import { dayOf as o, stepMinute as s, timeOf as c, toDayValue as l, toTimeValue as u } from "./iso.js";
import { LocaleScope as d } from "./LocaleScope.js";
import { DateField as f, TimeField as p } from "react-aria-components";
import { jsx as m, jsxs as h } from "react/jsx-runtime";
import { useRef as g, useState as _ } from "react";
// src/components/Calendar/DateField.tsx
var v = {
	label: "kit-date-field__label",
	required: "kit-date-field__required",
	description: "kit-date-field__description",
	error: "kit-date-field__error"
};
function y({ label: n, isRequired: a, requiredLabel: o, children: s, firstSegment: c }) {
	return /* @__PURE__ */ h("div", {
		className: e("kit-date-field__container", "kit-field__container"),
		onMouseDown: (e) => r(e, c.current, i),
		children: [n !== void 0 && /* @__PURE__ */ m(t, {
			classes: v,
			isRequired: a,
			requiredLabel: o,
			children: n
		}), s]
	});
}
function b({ label: t, description: r, error: i, value: s, defaultValue: c, onChange: u, minValue: p, maxValue: _, isInvalid: b, requiredLabel: x = "required", className: S, ...C }) {
	let w = g(null);
	return /* @__PURE__ */ m(d, {
		locale: C.locale,
		children: /* @__PURE__ */ h(f, {
			...C,
			value: l(s),
			defaultValue: l(c),
			onChange: u && ((e) => u(e ? o(e) : null)),
			minValue: l(p),
			maxValue: l(_),
			isInvalid: b || !!i || void 0,
			className: e("kit-date-field", "kit-field", S),
			children: [/* @__PURE__ */ m(y, {
				label: t,
				isRequired: C.isRequired,
				requiredLabel: x,
				firstSegment: w,
				children: /* @__PURE__ */ m(a, { firstRef: w })
			}), /* @__PURE__ */ m(n, {
				classes: v,
				description: r,
				error: i
			})]
		})
	});
}
var x = {
	ArrowUp: 1,
	ArrowDown: -1
};
function S({ label: t, description: r, error: i, value: o, defaultValue: l = null, onChange: f, hourCycle: b, minuteStep: S, isInvalid: C, requiredLabel: w = "required", className: T, ...E }) {
	let D = g(null), [O, k] = _(l), A = o === void 0 ? O : o, j = (e) => {
		k(e), f?.(e);
	}, M = (e) => {
		let t = x[e.key], n = e.target;
		if (!S || !t || !A || n.dataset.type !== "minute" || E.isReadOnly) return;
		e.preventDefault(), e.stopPropagation();
		let r = u(A);
		j(c(r.set({ minute: s(r.minute, S, t) })));
	};
	return /* @__PURE__ */ m(d, {
		locale: E.locale,
		children: /* @__PURE__ */ h(p, {
			...E,
			value: u(A),
			onChange: (e) => j(e ? c(e) : null),
			hourCycle: b,
			isInvalid: C || !!i || void 0,
			className: e("kit-date-field", "kit-time-field", "kit-field", T),
			children: [/* @__PURE__ */ m(y, {
				label: t,
				isRequired: E.isRequired,
				requiredLabel: w,
				firstSegment: D,
				children: /* @__PURE__ */ m("div", {
					className: "kit-time-field__segments",
					onKeyDownCapture: M,
					children: /* @__PURE__ */ m(a, { firstRef: D })
				})
			}), /* @__PURE__ */ m(n, {
				classes: v,
				description: r,
				error: i
			})]
		})
	});
}
export { b as DateField, S as TimeField };
