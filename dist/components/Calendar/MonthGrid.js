"use client";
import { cx as e } from "../../internal/cx.js";
import { browserDayClock as t } from "../../adapters/index.js";
import { CalendarMonth as n } from "./CalendarMonth.js";
import { dayOf as r, firstOfMonth as i, monthOf as a, toDay as o, toDayValue as s, useToday as c } from "./iso.js";
import { Calendar as l } from "react-aria-components";
import { jsx as u } from "react/jsx-runtime";
import { useState as d } from "react";
// src/components/Calendar/MonthGrid.tsx
function f({ month: f, defaultMonth: p, onMonthChange: m, selected: h, defaultSelected: g, onSelect: _, renderDay: v, describeDay: y, preview: b, today: x, minValue: S, maxValue: C, header: w = "default", previousLabel: T = "Previous month", nextLabel: E = "Next month", className: D, ref: O, ...k }) {
	let A = c(x, t), [j, M] = d(() => {
		let e = h ?? g, t = f ?? p;
		return e && (!t || e.startsWith(t)) ? o(e) : t ? i(t) : o(A);
	}), [N, P] = d(!1), F = f ?? a(j), I = a(j) === F ? j : i(F);
	return /* @__PURE__ */ u(l, {
		...k,
		ref: O,
		value: s(h),
		defaultValue: s(g),
		onChange: _ && ((e) => _(r(e))),
		focusedValue: I,
		onFocusChange: (e) => {
			M(e), a(e) !== F && m?.(a(e));
		},
		minValue: s(S),
		maxValue: s(C),
		className: e("kit-calendar", "kit-month-grid", D),
		"data-header": w === "none" ? "none" : void 0,
		"data-preview-hidden": N ? "true" : void 0,
		children: /* @__PURE__ */ u("div", {
			className: "kit-month-grid__frame",
			onKeyDown: (e) => e.key === "Escape" && P(!0),
			children: /* @__PURE__ */ u(n, {
				look: {
					today: A,
					describeDay: y,
					renderDay: v,
					preview: b,
					onHoverDay: () => P(!1)
				},
				previousLabel: T,
				nextLabel: E,
				header: w
			})
		})
	});
}
export { f as MonthGrid };
