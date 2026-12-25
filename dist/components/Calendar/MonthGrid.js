"use client";
import { cx as e } from "../../internal/cx.js";
import { browserDayClock as t } from "../../adapters/index.js";
import { CalendarMonth as n } from "./CalendarMonth.js";
import { dayOf as r, firstOfMonth as i, monthOf as a, toDay as o, toDayValue as s, useToday as c } from "./iso.js";
import { LocaleScope as l } from "./LocaleScope.js";
import { Calendar as u } from "react-aria-components";
import { jsx as d } from "react/jsx-runtime";
import { useState as f } from "react";
// src/components/Calendar/MonthGrid.tsx
function p({ month: p, defaultMonth: m, onMonthChange: h, selected: g, defaultSelected: _, onSelect: v, renderDay: y, describeDay: b, preview: x, today: S, minValue: C, maxValue: w, header: T = "default", previousLabel: E = "Previous month", nextLabel: D = "Next month", className: O, ref: k, ...A }) {
	let j = c(S, t), [M, N] = f(() => {
		let e = g ?? _, t = p ?? m;
		return e && (!t || e.startsWith(t)) ? o(e) : t ? i(t) : o(j);
	}), [P, F] = f(!1), I = p ?? a(M), L = a(M) === I ? M : i(I);
	return /* @__PURE__ */ d(l, {
		locale: A.locale,
		children: /* @__PURE__ */ d(u, {
			...A,
			ref: k,
			value: s(g),
			defaultValue: s(_),
			onChange: v && ((e) => v(r(e))),
			focusedValue: L,
			onFocusChange: (e) => {
				N(e), a(e) !== I && h?.(a(e));
			},
			minValue: s(C),
			maxValue: s(w),
			className: e("kit-calendar", "kit-month-grid", O),
			"data-header": T === "none" ? "none" : void 0,
			"data-preview-hidden": P ? "true" : void 0,
			children: /* @__PURE__ */ d("div", {
				className: "kit-month-grid__frame",
				onKeyDown: (e) => e.key === "Escape" && F(!0),
				children: /* @__PURE__ */ d(n, {
					look: {
						today: j,
						describeDay: b,
						renderDay: y,
						preview: x,
						onHoverDay: () => F(!1)
					},
					previousLabel: E,
					nextLabel: D,
					header: T
				})
			})
		})
	});
}
export { p as MonthGrid };
