"use client";
import { cx as e } from "../../internal/cx.js";
import { browserDayClock as t } from "../../adapters/index.js";
import { CalendarMonth as n } from "./CalendarMonth.js";
import { dayOf as r, toDay as i, toDayValue as a, useToday as o } from "./iso.js";
import { Calendar as s, RangeCalendar as c } from "react-aria-components";
import { jsx as l } from "react/jsx-runtime";
import { useMemo as u, useState as d } from "react";
// src/components/Calendar/Calendar.tsx
var f = [], p = (e) => e && ((t) => !!e(r(t))), m = (e, t) => t.find((t) => !e.includes(t)) ?? e.find((e) => !t.includes(e));
function h({ value: c = f, onPick: h, bands: g, minValue: _, maxValue: v, today: y, unavailableReason: b, describeDay: x, defaultFocusedDay: S, previousLabel: C = "Previous month", nextLabel: w = "Next month", className: T, ref: E, ...D }) {
	let O = o(y, t), k = u(() => c.map(i), [c]), [A] = d(() => i(c[0] ?? S ?? O));
	return /* @__PURE__ */ l(s, {
		...D,
		ref: E,
		selectionMode: "multiple",
		value: k,
		onChange: (e) => {
			let t = m(c, e.map(r));
			t && h?.(t);
		},
		defaultFocusedValue: A,
		minValue: a(_),
		maxValue: a(v),
		isDateUnavailable: p(b),
		className: e("kit-calendar", T),
		children: /* @__PURE__ */ l(n, {
			look: {
				today: O,
				unavailableReason: b,
				describeDay: x,
				bands: g
			},
			previousLabel: C,
			nextLabel: w
		})
	});
}
var g = (e) => e === void 0 ? void 0 : e === null ? null : {
	start: i(e.start),
	end: i(e.end)
};
function _({ value: s, defaultValue: u, onChange: f, minValue: m, maxValue: h, today: _, unavailableReason: v, describeDay: y, defaultFocusedDay: b, previousLabel: x = "Previous month", nextLabel: S = "Next month", className: C, ref: w, ...T }) {
	let E = o(_, t), [D] = d(() => i((s ?? u)?.start ?? b ?? E));
	return /* @__PURE__ */ l(c, {
		...T,
		ref: w,
		value: g(s),
		defaultValue: g(u),
		onChange: f && ((e) => f({
			start: r(e.start),
			end: r(e.end)
		})),
		defaultFocusedValue: D,
		minValue: a(m),
		maxValue: a(h),
		isDateUnavailable: p(v),
		className: e("kit-calendar", C),
		"data-range": "true",
		children: /* @__PURE__ */ l(n, {
			look: {
				today: E,
				unavailableReason: v,
				describeDay: y
			},
			previousLabel: x,
			nextLabel: S
		})
	});
}
export { h as Calendar, _ as RangeCalendar };
