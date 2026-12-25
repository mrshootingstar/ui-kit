"use client";
import { cx as e } from "../../internal/cx.js";
import { FieldLabel as t, FieldSupport as n } from "../../internal/Field.js";
import { Mark as r } from "../../internal/Mark.js";
import { useMeasuredThemeBoundary as i } from "../../internal/useMeasuredThemeBoundary.js";
import { browserDayClock as a, browserThemeContainer as o } from "../../adapters/index.js";
import { CalendarMonth as s } from "./CalendarMonth.js";
import { TimeField as c } from "./DateField.js";
import { PickerField as l, PickerPopover as u, pickerClasses as d } from "./PickerParts.js";
import { Segments as f } from "./Segments.js";
import { momentOf as p, timeOf as m, toMomentValue as h, toTimeValue as g, useToday as _ } from "./iso.js";
import { LocaleScope as v } from "./LocaleScope.js";
import { Button as y, Calendar as b, DatePicker as x, DatePickerStateContext as S, Group as C, useLocale as w } from "react-aria-components";
import { Fragment as T, jsx as E, jsxs as D } from "react/jsx-runtime";
import { useContext as O, useId as k } from "react";
import { DateFormatter as A } from "@internationalized/date";
// src/components/Calendar/DateTimePicker.tsx
function j({ label: e, hourCycle: t, description: n }) {
	let r = O(S);
	return /* @__PURE__ */ E("div", {
		className: "kit-date-time-picker__time",
		children: /* @__PURE__ */ E(c, {
			label: e,
			hourCycle: t,
			value: r.timeValue ? m(r.timeValue) : null,
			onChange: (e) => {
				let t = g(e);
				t && r.setTimeValue(t);
			},
			description: n
		})
	});
}
var M = {
	weekday: "short",
	day: "numeric",
	month: "short",
	hour: "numeric",
	minute: "2-digit"
};
function N(e, t) {
	let n = { ...e ?? M };
	delete n.timeZone, delete n.timeZoneName;
	let r = n.hourCycle !== void 0 || n.hour12 !== void 0;
	return {
		...n,
		timeZone: "UTC",
		...t === void 0 || r ? void 0 : { hourCycle: t === 12 ? "h12" : "h23" }
	};
}
function P({ placeholder: e, hourCycle: t, displayFormat: n, formatDisplay: i, naming: a }) {
	let o = O(S), { locale: s } = w(), c = k(), l = k(), u = a.labelId ?? a.ariaLabelledby ?? (a.ariaLabel ? l : void 0), d = o.value;
	return /* @__PURE__ */ E(C, {
		className: "kit-date-time-picker__bar",
		children: /* @__PURE__ */ D(y, {
			id: l,
			className: "kit-date-time-picker__trigger",
			"aria-label": a.labelId || a.ariaLabelledby ? void 0 : a.ariaLabel,
			"aria-labelledby": u ? `${u} ${c}` : c,
			children: [/* @__PURE__ */ E("span", {
				id: c,
				className: "kit-date-time-picker__figure",
				"data-placeholder": d ? void 0 : "",
				children: d ? ((e) => i ? i(p(e)) : new A(s, N(n, t)).format(e.toDate("UTC")))(d) : e
			}), /* @__PURE__ */ E(r, {
				kind: "chevron",
				className: "kit-date-picker__chevron"
			})]
		})
	});
}
function F({ label: r, description: c, error: m, value: g, defaultValue: y, onChange: S, minValue: C, maxValue: w, hourCycle: O, variant: A = "field", size: M = "default", descriptionPlacement: N = "below", placeholder: F = "Choose a date and time", displayFormat: I, formatDisplay: L, today: R, firstDayOfWeek: z, calendarLabel: B = "Show calendar", previousLabel: V = "Previous month", nextLabel: H = "Next month", timeLabel: U = "Time", isInvalid: W, requiredLabel: G = "required", className: K, ...q }) {
	let [J, Y, X] = i(o), Z = { today: _(R, a) }, Q = k();
	return /* @__PURE__ */ E(v, {
		locale: q.locale,
		children: /* @__PURE__ */ D(x, {
			...q,
			granularity: "minute",
			hourCycle: O,
			shouldCloseOnSelect: !1,
			value: h(g),
			defaultValue: h(y),
			onChange: S && ((e) => S(e ? p(e) : null)),
			placeholderValue: h(`${Z.today}T00:00`),
			minValue: h(C),
			maxValue: h(w),
			isInvalid: W || !!m || void 0,
			className: e("kit-date-picker", "kit-date-time-picker", "kit-field", K),
			"data-variant": A,
			"data-size": A === "display" && M === "compact" ? "compact" : void 0,
			"data-description": A === "display" && N === "inline" ? "inline" : void 0,
			children: [
				/* @__PURE__ */ E("span", {
					ref: J,
					className: "kit-date-picker__anchor",
					hidden: !0
				}),
				A === "display" ? /* @__PURE__ */ D(T, { children: [r !== void 0 && /* @__PURE__ */ E("span", {
					id: Q,
					className: "kit-date-time-picker__label",
					children: /* @__PURE__ */ E(t, {
						classes: d,
						isRequired: q.isRequired,
						requiredLabel: G,
						children: r
					})
				}), /* @__PURE__ */ E(P, {
					placeholder: F,
					hourCycle: O,
					displayFormat: I,
					formatDisplay: L,
					naming: {
						labelId: r === void 0 ? void 0 : Q,
						ariaLabel: q["aria-label"],
						ariaLabelledby: q["aria-labelledby"]
					}
				})] }) : /* @__PURE__ */ E(l, {
					label: r,
					isRequired: q.isRequired,
					requiredLabel: G,
					icon: void 0,
					calendarLabel: B,
					children: /* @__PURE__ */ E(f, {})
				}),
				/* @__PURE__ */ E(n, {
					classes: d,
					description: c,
					error: m
				}),
				/* @__PURE__ */ D(u, {
					boundary: Y,
					isMeasured: X,
					children: [/* @__PURE__ */ E(b, {
						firstDayOfWeek: z,
						className: "kit-calendar",
						children: /* @__PURE__ */ E(s, {
							look: Z,
							previousLabel: V,
							nextLabel: H
						})
					}), /* @__PURE__ */ E(j, {
						label: U,
						hourCycle: O,
						description: c
					})]
				})
			]
		})
	});
}
export { F as DateTimePicker, N as displayFormatOptions };
