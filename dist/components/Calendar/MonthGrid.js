"use client";
import { cx as e } from "../../internal/cx.js";
import { browserDayClock as t } from "../../adapters/index.js";
import { CalendarMonth as n } from "./CalendarMonth.js";
import { dayOf as r, firstOfMonth as i, monthOf as a, toDay as o, toDayValue as s, useToday as c } from "./iso.js";
import { Calendar as l } from "react-aria-components";
import { jsx as u } from "react/jsx-runtime";
import { useState as d } from "react";
// src/components/Calendar/MonthGrid.tsx
function f({ month: f, defaultMonth: p, onMonthChange: m, selected: h, defaultSelected: g, onSelect: _, renderDay: v, describeDay: y, preview: b, today: x, minValue: S, maxValue: C, previousLabel: w = "Previous month", nextLabel: T = "Next month", className: E, ref: D, ...O }) {
	let k = c(x, t), [A, j] = d(() => {
		let e = h ?? g, t = f ?? p;
		return e && (!t || e.startsWith(t)) ? o(e) : t ? i(t) : o(k);
	}), [M, N] = d(!1), P = f ?? a(A), F = a(A) === P ? A : i(P);
	return /* @__PURE__ */ u(l, {
		...O,
		ref: D,
		value: s(h),
		defaultValue: s(g),
		onChange: _ && ((e) => _(r(e))),
		focusedValue: F,
		onFocusChange: (e) => {
			j(e), a(e) !== P && m?.(a(e));
		},
		minValue: s(S),
		maxValue: s(C),
		className: e("kit-calendar", "kit-month-grid", E),
		"data-preview-hidden": M ? "true" : void 0,
		children: /* @__PURE__ */ u("div", {
			className: "kit-month-grid__frame",
			onKeyDown: (e) => e.key === "Escape" && N(!0),
			children: /* @__PURE__ */ u(n, {
				look: {
					today: k,
					describeDay: y,
					renderDay: v,
					preview: b,
					onHoverDay: () => N(!1)
				},
				previousLabel: w,
				nextLabel: T
			})
		})
	});
}
export { f as MonthGrid };
