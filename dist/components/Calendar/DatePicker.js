"use client";
import { cx as e } from "../../internal/cx.js";
import { FieldSupport as t } from "../../internal/Field.js";
import { useMeasuredThemeBoundary as n } from "../../internal/useMeasuredThemeBoundary.js";
import { browserDayClock as r, browserThemeContainer as i } from "../../adapters/index.js";
import { CalendarMonth as a } from "./CalendarMonth.js";
import { PickerField as o, PickerPopover as s, pickerClasses as c } from "./PickerParts.js";
import { Segments as l } from "./Segments.js";
import { dayOf as u, toDay as d, toDayValue as f, useToday as p } from "./iso.js";
import { Calendar as m, DatePicker as h, DateRangePicker as g, DateRangePickerStateContext as _, RangeCalendar as v } from "react-aria-components";
import { jsx as y, jsxs as b } from "react/jsx-runtime";
import { useContext as x, useEffect as S, useRef as C } from "react";
// src/components/Calendar/DatePicker.tsx
function w({ onPartialChange: e }) {
	let t = x(_), n = t?.value.start ? u(t.value.start) : null, r = t?.value.end ? u(t.value.end) : null, i = C({
		start: n,
		end: r
	});
	return S(() => {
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
var T = (e) => e && ((t) => !!e(u(t)));
function E({ label: g, description: _, error: v, value: x, defaultValue: S, onChange: C, minValue: w, maxValue: E, unavailableReason: D, today: O, firstDayOfWeek: k, icon: A, calendarLabel: j = "Show calendar", previousLabel: M = "Previous month", nextLabel: N = "Next month", defaultFocusedDay: P, isInvalid: F, requiredLabel: I = "required", className: L, ...R }) {
	let [z, B, V] = n(i), H = {
		today: p(O, r),
		unavailableReason: D
	};
	return /* @__PURE__ */ b(h, {
		...R,
		value: f(x),
		defaultValue: f(S),
		onChange: C && ((e) => C(e ? u(e) : null)),
		placeholderValue: d(P ?? H.today),
		minValue: f(w),
		maxValue: f(E),
		isDateUnavailable: T(D),
		isInvalid: F || !!v || void 0,
		className: e("kit-date-picker", "kit-field", L),
		children: [
			/* @__PURE__ */ y("span", {
				ref: z,
				className: "kit-date-picker__anchor",
				hidden: !0
			}),
			/* @__PURE__ */ y(o, {
				label: g,
				isRequired: R.isRequired,
				requiredLabel: I,
				icon: A,
				calendarLabel: j,
				children: /* @__PURE__ */ y(l, {})
			}),
			/* @__PURE__ */ y(t, {
				classes: c,
				description: _,
				error: v
			}),
			/* @__PURE__ */ y(s, {
				boundary: B,
				isMeasured: V,
				children: /* @__PURE__ */ y(m, {
					firstDayOfWeek: k,
					className: "kit-calendar",
					children: /* @__PURE__ */ y(a, {
						look: H,
						previousLabel: M,
						nextLabel: N
					})
				})
			})
		]
	});
}
var D = (e) => e === void 0 ? void 0 : e === null ? null : {
	start: d(e.start),
	end: d(e.end)
};
function O({ label: m, description: h, error: _, value: x, defaultValue: S, onChange: C, minValue: E, maxValue: O, unavailableReason: k, today: A, firstDayOfWeek: j, icon: M, calendarLabel: N = "Show calendar", previousLabel: P = "Previous month", nextLabel: F = "Next month", defaultFocusedDay: I, onPartialChange: L, isInvalid: R, requiredLabel: z = "required", className: B, ...V }) {
	let [H, U, W] = n(i), G = {
		today: p(A, r),
		unavailableReason: k
	};
	return /* @__PURE__ */ b(g, {
		...V,
		value: D(x),
		defaultValue: D(S),
		onChange: C && ((e) => C(e ? {
			start: u(e.start),
			end: u(e.end)
		} : null)),
		placeholderValue: d(I ?? G.today),
		minValue: f(E),
		maxValue: f(O),
		isDateUnavailable: T(k),
		isInvalid: R || !!_ || void 0,
		className: e("kit-date-picker", "kit-date-range-picker", "kit-field", B),
		children: [
			/* @__PURE__ */ y("span", {
				ref: H,
				className: "kit-date-picker__anchor",
				hidden: !0
			}),
			L && /* @__PURE__ */ y(w, { onPartialChange: L }),
			/* @__PURE__ */ b(o, {
				label: m,
				isRequired: V.isRequired,
				requiredLabel: z,
				icon: M,
				calendarLabel: N,
				children: [
					/* @__PURE__ */ y(l, { slot: "start" }),
					/* @__PURE__ */ y("span", {
						className: "kit-date-picker__separator",
						"aria-hidden": "true",
						children: "–"
					}),
					/* @__PURE__ */ y(l, { slot: "end" })
				]
			}),
			/* @__PURE__ */ y(t, {
				classes: c,
				description: h,
				error: _
			}),
			/* @__PURE__ */ y(s, {
				boundary: U,
				isMeasured: W,
				children: /* @__PURE__ */ y(v, {
					firstDayOfWeek: j,
					className: "kit-calendar",
					"data-range": "true",
					children: /* @__PURE__ */ y(a, {
						look: G,
						previousLabel: P,
						nextLabel: F
					})
				})
			})
		]
	});
}
export { E as DatePicker, O as DateRangePicker };
