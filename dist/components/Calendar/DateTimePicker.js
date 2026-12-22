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
function P({ placeholder: e, hourCycle: t, displayFormat: n, naming: i }) {
	let a = O(S), { locale: o } = w(), s = k(), c = k(), l = i.labelId ?? i.ariaLabelledby ?? (i.ariaLabel ? c : void 0), u = a.value, d = new A(o, N(n, t));
	return /* @__PURE__ */ E(C, {
		className: "kit-date-time-picker__bar",
		children: /* @__PURE__ */ D(y, {
			id: c,
			className: "kit-date-time-picker__trigger",
			"aria-label": i.labelId || i.ariaLabelledby ? void 0 : i.ariaLabel,
			"aria-labelledby": l ? `${l} ${s}` : s,
			children: [/* @__PURE__ */ E("span", {
				id: s,
				className: "kit-date-time-picker__figure",
				"data-placeholder": u ? void 0 : "",
				children: u ? d.format(u.toDate("UTC")) : e
			}), /* @__PURE__ */ E(r, {
				kind: "chevron",
				className: "kit-date-picker__chevron"
			})]
		})
	});
}
function F({ label: r, description: c, error: m, value: g, defaultValue: y, onChange: S, minValue: C, maxValue: w, hourCycle: O, variant: A = "field", size: M = "default", descriptionPlacement: N = "below", placeholder: F = "Choose a date and time", displayFormat: I, today: L, firstDayOfWeek: R, calendarLabel: z = "Show calendar", previousLabel: B = "Previous month", nextLabel: V = "Next month", timeLabel: H = "Time", isInvalid: U, requiredLabel: W = "required", className: G, ...K }) {
	let [q, J, Y] = i(o), X = { today: _(L, a) }, Z = k();
	return /* @__PURE__ */ E(v, {
		locale: K.locale,
		children: /* @__PURE__ */ D(x, {
			...K,
			granularity: "minute",
			hourCycle: O,
			shouldCloseOnSelect: !1,
			value: h(g),
			defaultValue: h(y),
			onChange: S && ((e) => S(e ? p(e) : null)),
			placeholderValue: h(`${X.today}T00:00`),
			minValue: h(C),
			maxValue: h(w),
			isInvalid: U || !!m || void 0,
			className: e("kit-date-picker", "kit-date-time-picker", "kit-field", G),
			"data-variant": A,
			"data-size": A === "display" && M === "compact" ? "compact" : void 0,
			"data-description": A === "display" && N === "inline" ? "inline" : void 0,
			children: [
				/* @__PURE__ */ E("span", {
					ref: q,
					className: "kit-date-picker__anchor",
					hidden: !0
				}),
				A === "display" ? /* @__PURE__ */ D(T, { children: [r !== void 0 && /* @__PURE__ */ E("span", {
					id: Z,
					className: "kit-date-time-picker__label",
					children: /* @__PURE__ */ E(t, {
						classes: d,
						isRequired: K.isRequired,
						requiredLabel: W,
						children: r
					})
				}), /* @__PURE__ */ E(P, {
					placeholder: F,
					hourCycle: O,
					displayFormat: I,
					naming: {
						labelId: r === void 0 ? void 0 : Z,
						ariaLabel: K["aria-label"],
						ariaLabelledby: K["aria-labelledby"]
					}
				})] }) : /* @__PURE__ */ E(l, {
					label: r,
					isRequired: K.isRequired,
					requiredLabel: W,
					icon: void 0,
					calendarLabel: z,
					children: /* @__PURE__ */ E(f, {})
				}),
				/* @__PURE__ */ E(n, {
					classes: d,
					description: c,
					error: m
				}),
				/* @__PURE__ */ D(u, {
					boundary: J,
					isMeasured: Y,
					children: [/* @__PURE__ */ E(b, {
						firstDayOfWeek: R,
						className: "kit-calendar",
						children: /* @__PURE__ */ E(s, {
							look: X,
							previousLabel: B,
							nextLabel: V
						})
					}), /* @__PURE__ */ E(j, {
						label: H,
						hourCycle: O,
						description: c
					})]
				})
			]
		})
	});
}
export { F as DateTimePicker, N as displayFormatOptions };
