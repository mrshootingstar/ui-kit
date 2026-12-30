"use client";
import { cx as e } from "../../internal/cx.js";
import { FieldSupport as t } from "../../internal/Field.js";
import { useMeasuredThemeBoundary as n } from "../../internal/useMeasuredThemeBoundary.js";
import { browserDayClock as r, browserThemeContainer as i } from "../../adapters/index.js";
import { CalendarMonth as a } from "./CalendarMonth.js";
import { PickerField as o, PickerPopover as s, pickerClasses as c } from "./PickerParts.js";
import { Segments as l } from "./Segments.js";
import { dayOf as u, toDay as d, toDayValue as f, useToday as p } from "./iso.js";
import { LocaleScope as m } from "./LocaleScope.js";
import { Calendar as h, DatePicker as g, DateRangePicker as _, DateRangePickerStateContext as v, RangeCalendar as y } from "react-aria-components";
import { jsx as b, jsxs as x } from "react/jsx-runtime";
import { useContext as S, useEffect as C, useRef as w } from "react";
// src/components/Calendar/DatePicker.tsx
function T({ onPartialChange: e }) {
	let t = S(v), n = t?.value.start ? u(t.value.start) : null, r = t?.value.end ? u(t.value.end) : null, i = w({
		start: n,
		end: r
	});
	return C(() => {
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
var E = (e) => e && ((t) => !!e(u(t)));
function D({ label: _, description: v, error: y, value: S, defaultValue: C, onChange: w, minValue: T, maxValue: D, unavailableReason: O, today: k, firstDayOfWeek: A, icon: j, calendarLabel: M = "Show calendar", previousLabel: N = "Previous month", nextLabel: P = "Next month", defaultFocusedDay: F, isInvalid: I, requiredLabel: L = "required", className: R, ...z }) {
	let [B, V, H] = n(i), U = {
		today: p(k, r),
		unavailableReason: O
	};
	return /* @__PURE__ */ b(m, {
		locale: z.locale,
		children: /* @__PURE__ */ x(g, {
			...z,
			value: f(S),
			defaultValue: f(C),
			onChange: w && ((e) => w(e ? u(e) : null)),
			placeholderValue: d(F ?? U.today),
			minValue: f(T),
			maxValue: f(D),
			isDateUnavailable: E(O),
			isInvalid: I || !!y || void 0,
			className: e("kit-date-picker", "kit-field", R),
			children: [
				/* @__PURE__ */ b("span", {
					ref: B,
					className: "kit-date-picker__anchor",
					hidden: !0
				}),
				/* @__PURE__ */ b(o, {
					label: _,
					isRequired: z.isRequired,
					requiredLabel: L,
					icon: j,
					calendarLabel: M,
					children: /* @__PURE__ */ b(l, {})
				}),
				/* @__PURE__ */ b(t, {
					classes: c,
					description: v,
					error: y
				}),
				/* @__PURE__ */ b(s, {
					boundary: V,
					isMeasured: H,
					children: /* @__PURE__ */ b(h, {
						firstDayOfWeek: A,
						className: "kit-calendar",
						children: /* @__PURE__ */ b(a, {
							look: U,
							previousLabel: N,
							nextLabel: P
						})
					})
				})
			]
		})
	});
}
var O = (e) => e === void 0 ? void 0 : e === null ? null : {
	start: d(e.start),
	end: d(e.end)
};
function k({ label: h, description: g, error: v, value: S, defaultValue: C, onChange: w, minValue: D, maxValue: k, unavailableReason: A, today: j, firstDayOfWeek: M, icon: N, calendarLabel: P = "Show calendar", previousLabel: F = "Previous month", nextLabel: I = "Next month", defaultFocusedDay: L, onPartialChange: R, isInvalid: z, requiredLabel: B = "required", className: V, ...H }) {
	let [U, W, G] = n(i), K = {
		today: p(j, r),
		unavailableReason: A
	};
	return /* @__PURE__ */ b(m, {
		locale: H.locale,
		children: /* @__PURE__ */ x(_, {
			...H,
			value: O(S),
			defaultValue: O(C),
			onChange: w && ((e) => w(e ? {
				start: u(e.start),
				end: u(e.end)
			} : null)),
			placeholderValue: d(L ?? K.today),
			minValue: f(D),
			maxValue: f(k),
			isDateUnavailable: E(A),
			isInvalid: z || !!v || void 0,
			className: e("kit-date-picker", "kit-date-range-picker", "kit-field", V),
			children: [
				/* @__PURE__ */ b("span", {
					ref: U,
					className: "kit-date-picker__anchor",
					hidden: !0
				}),
				R && /* @__PURE__ */ b(T, { onPartialChange: R }),
				/* @__PURE__ */ x(o, {
					label: h,
					isRequired: H.isRequired,
					requiredLabel: B,
					icon: N,
					calendarLabel: P,
					children: [
						/* @__PURE__ */ b(l, { slot: "start" }),
						/* @__PURE__ */ b("span", {
							className: "kit-date-picker__separator",
							"aria-hidden": "true",
							children: "–"
						}),
						/* @__PURE__ */ b(l, { slot: "end" })
					]
				}),
				/* @__PURE__ */ b(t, {
					classes: c,
					description: g,
					error: v
				}),
				/* @__PURE__ */ b(s, {
					boundary: W,
					isMeasured: G,
					children: /* @__PURE__ */ b(y, {
						firstDayOfWeek: M,
						className: "kit-calendar",
						"data-range": "true",
						children: /* @__PURE__ */ b(a, {
							look: K,
							previousLabel: F,
							nextLabel: I
						})
					})
				})
			]
		})
	});
}
export { D as DatePicker, k as DateRangePicker };
