"use client";
import { cx as e } from "../../internal/cx.js";
import { FieldLabel as t, FieldSupport as n } from "../../internal/Field.js";
import { Mark as r } from "../../internal/Mark.js";
import { useMeasuredThemeBoundary as i } from "../../internal/useMeasuredThemeBoundary.js";
import { browserDayClock as a, browserThemeContainer as o } from "../../adapters/index.js";
import { CalendarMonth as s } from "./CalendarMonth.js";
import { Segments as c } from "./Segments.js";
import { dayOf as l, toDay as u, toDayValue as d, useToday as f } from "./iso.js";
import { Button as p, Calendar as m, DatePicker as h, DateRangePicker as g, DateRangePickerStateContext as _, Dialog as v, Group as y, Popover as b, RangeCalendar as x } from "react-aria-components";
import { jsx as S, jsxs as C } from "react/jsx-runtime";
import { useContext as w, useEffect as T, useRef as E } from "react";
// src/components/Calendar/DatePicker.tsx
var D = {
	label: "kit-date-picker__label",
	required: "kit-date-picker__required",
	description: "kit-date-picker__description",
	error: "kit-date-picker__error"
};
function O({ onPartialChange: e }) {
	let t = w(_), n = t?.value.start ? l(t.value.start) : null, r = t?.value.end ? l(t.value.end) : null, i = E({
		start: n,
		end: r
	});
	return T(() => {
		(i.current.start !== n || i.current.end !== r) && (i.current = {
			start: n,
			end: r
		}, e({
			start: n,
			end: r
		}));
	}, [
		n,
		r,
		e
	]), null;
}
var k = (e) => e && ((t) => !!e(l(t)));
function A({ label: n, isRequired: i, requiredLabel: a, icon: o, calendarLabel: s, children: c }) {
	return /* @__PURE__ */ C(y, {
		className: e("kit-date-picker__container", "kit-field__container"),
		children: [/* @__PURE__ */ C("div", {
			className: "kit-date-picker__value",
			children: [n !== void 0 && /* @__PURE__ */ S(t, {
				classes: D,
				isRequired: i,
				requiredLabel: a,
				children: n
			}), /* @__PURE__ */ S("div", {
				className: "kit-date-picker__inputs",
				children: c
			})]
		}), /* @__PURE__ */ S(p, {
			className: "kit-date-picker__button",
			"aria-label": s,
			children: o ?? /* @__PURE__ */ S(r, {
				kind: "chevron",
				className: "kit-date-picker__chevron"
			})
		})]
	});
}
function j({ boundary: e, isMeasured: t, children: n }) {
	return t ? /* @__PURE__ */ S(b, {
		className: "kit-date-picker__popover",
		offset: 0,
		placement: "bottom start",
		UNSTABLE_portalContainer: e,
		children: /* @__PURE__ */ S(v, {
			className: "kit-date-picker__dialog",
			children: n
		})
	}) : null;
}
function M({ label: t, description: r, error: p, value: g, defaultValue: _, onChange: v, minValue: y, maxValue: b, unavailableReason: x, today: w, firstDayOfWeek: T, icon: E, calendarLabel: O = "Show calendar", previousLabel: M = "Previous month", nextLabel: N = "Next month", defaultFocusedDay: P, isInvalid: F, requiredLabel: I = "required", className: L, ...R }) {
	let [z, B, V] = i(o), H = {
		today: f(w, a),
		unavailableReason: x
	};
	return /* @__PURE__ */ C(h, {
		...R,
		value: d(g),
		defaultValue: d(_),
		onChange: v && ((e) => v(e ? l(e) : null)),
		placeholderValue: u(P ?? H.today),
		minValue: d(y),
		maxValue: d(b),
		isDateUnavailable: k(x),
		isInvalid: F || !!p || void 0,
		className: e("kit-date-picker", "kit-field", L),
		children: [
			/* @__PURE__ */ S("span", {
				ref: z,
				className: "kit-date-picker__anchor",
				hidden: !0
			}),
			/* @__PURE__ */ S(A, {
				label: t,
				isRequired: R.isRequired,
				requiredLabel: I,
				icon: E,
				calendarLabel: O,
				children: /* @__PURE__ */ S(c, {})
			}),
			/* @__PURE__ */ S(n, {
				classes: D,
				description: r,
				error: p
			}),
			/* @__PURE__ */ S(j, {
				boundary: B,
				isMeasured: V,
				children: /* @__PURE__ */ S(m, {
					firstDayOfWeek: T,
					className: "kit-calendar",
					children: /* @__PURE__ */ S(s, {
						look: H,
						previousLabel: M,
						nextLabel: N
					})
				})
			})
		]
	});
}
var N = (e) => e === void 0 ? void 0 : e === null ? null : {
	start: u(e.start),
	end: u(e.end)
};
function P({ label: t, description: r, error: p, value: m, defaultValue: h, onChange: _, minValue: v, maxValue: y, unavailableReason: b, today: w, firstDayOfWeek: T, icon: E, calendarLabel: M = "Show calendar", previousLabel: P = "Previous month", nextLabel: F = "Next month", defaultFocusedDay: I, onPartialChange: L, isInvalid: R, requiredLabel: z = "required", className: B, ...V }) {
	let [H, U, W] = i(o), G = {
		today: f(w, a),
		unavailableReason: b
	};
	return /* @__PURE__ */ C(g, {
		...V,
		value: N(m),
		defaultValue: N(h),
		onChange: _ && ((e) => _(e ? {
			start: l(e.start),
			end: l(e.end)
		} : null)),
		placeholderValue: u(I ?? G.today),
		minValue: d(v),
		maxValue: d(y),
		isDateUnavailable: k(b),
		isInvalid: R || !!p || void 0,
		className: e("kit-date-picker", "kit-date-range-picker", "kit-field", B),
		children: [
			/* @__PURE__ */ S("span", {
				ref: H,
				className: "kit-date-picker__anchor",
				hidden: !0
			}),
			L && /* @__PURE__ */ S(O, { onPartialChange: L }),
			/* @__PURE__ */ C(A, {
				label: t,
				isRequired: V.isRequired,
				requiredLabel: z,
				icon: E,
				calendarLabel: M,
				children: [
					/* @__PURE__ */ S(c, { slot: "start" }),
					/* @__PURE__ */ S("span", {
						className: "kit-date-picker__separator",
						"aria-hidden": "true",
						children: "–"
					}),
					/* @__PURE__ */ S(c, { slot: "end" })
				]
			}),
			/* @__PURE__ */ S(n, {
				classes: D,
				description: r,
				error: p
			}),
			/* @__PURE__ */ S(j, {
				boundary: U,
				isMeasured: W,
				children: /* @__PURE__ */ S(x, {
					firstDayOfWeek: T,
					className: "kit-calendar",
					"data-range": "true",
					children: /* @__PURE__ */ S(s, {
						look: G,
						previousLabel: P,
						nextLabel: F
					})
				})
			})
		]
	});
}
export { M as DatePicker, P as DateRangePicker };
