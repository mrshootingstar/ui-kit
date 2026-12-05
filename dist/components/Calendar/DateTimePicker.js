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
import { Button as v, Calendar as y, DatePicker as b, DatePickerStateContext as x, Group as S, useLocale as C } from "react-aria-components";
import { Fragment as w, jsx as T, jsxs as E } from "react/jsx-runtime";
import { useContext as D, useId as O } from "react";
import { DateFormatter as k } from "@internationalized/date";
// src/components/Calendar/DateTimePicker.tsx
function A({ label: e, hourCycle: t, description: n }) {
	let r = D(x);
	return /* @__PURE__ */ T("div", {
		className: "kit-date-time-picker__time",
		children: /* @__PURE__ */ T(c, {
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
function j({ placeholder: e, hourCycle: t, labelId: n }) {
	let i = D(x), { locale: a } = C(), o = O(), s = i.value, c = new k(a, {
		weekday: "short",
		day: "numeric",
		month: "short",
		hour: "numeric",
		minute: "2-digit",
		timeZone: "UTC",
		...t === void 0 ? void 0 : { hourCycle: t === 12 ? "h12" : "h23" }
	});
	return /* @__PURE__ */ T(S, {
		className: "kit-date-time-picker__bar",
		children: /* @__PURE__ */ E(v, {
			className: "kit-date-time-picker__trigger",
			"aria-labelledby": `${n} ${o}`,
			children: [/* @__PURE__ */ T("span", {
				id: o,
				className: "kit-date-time-picker__figure",
				"data-placeholder": s ? void 0 : "",
				children: s ? c.format(s.toDate("UTC")) : e
			}), /* @__PURE__ */ T(r, {
				kind: "chevron",
				className: "kit-date-picker__chevron"
			})]
		})
	});
}
function M({ label: r, description: c, error: m, value: g, defaultValue: v, onChange: x, minValue: S, maxValue: C, hourCycle: D, variant: k = "field", placeholder: M = "Choose a date and time", today: N, firstDayOfWeek: P, calendarLabel: F = "Show calendar", previousLabel: I = "Previous month", nextLabel: L = "Next month", timeLabel: R = "Time", isInvalid: z, requiredLabel: B = "required", className: V, ...H }) {
	let [U, W, G] = i(o), K = { today: _(N, a) }, q = O();
	return /* @__PURE__ */ E(b, {
		...H,
		granularity: "minute",
		hourCycle: D,
		shouldCloseOnSelect: !1,
		value: h(g),
		defaultValue: h(v),
		onChange: x && ((e) => x(e ? p(e) : null)),
		placeholderValue: h(`${K.today}T00:00`),
		minValue: h(S),
		maxValue: h(C),
		isInvalid: z || !!m || void 0,
		className: e("kit-date-picker", "kit-date-time-picker", "kit-field", V),
		"data-variant": k,
		children: [
			/* @__PURE__ */ T("span", {
				ref: U,
				className: "kit-date-picker__anchor",
				hidden: !0
			}),
			k === "display" ? /* @__PURE__ */ E(w, { children: [r !== void 0 && /* @__PURE__ */ T("span", {
				id: q,
				className: "kit-date-time-picker__label",
				children: /* @__PURE__ */ T(t, {
					classes: d,
					isRequired: H.isRequired,
					requiredLabel: B,
					children: r
				})
			}), /* @__PURE__ */ T(j, {
				placeholder: M,
				hourCycle: D,
				labelId: q
			})] }) : /* @__PURE__ */ T(l, {
				label: r,
				isRequired: H.isRequired,
				requiredLabel: B,
				icon: void 0,
				calendarLabel: F,
				children: /* @__PURE__ */ T(f, {})
			}),
			/* @__PURE__ */ T(n, {
				classes: d,
				description: c,
				error: m
			}),
			/* @__PURE__ */ E(u, {
				boundary: W,
				isMeasured: G,
				children: [/* @__PURE__ */ T(y, {
					firstDayOfWeek: P,
					className: "kit-calendar",
					children: /* @__PURE__ */ T(s, {
						look: K,
						previousLabel: I,
						nextLabel: L
					})
				}), /* @__PURE__ */ T(A, {
					label: R,
					hourCycle: D,
					description: c
				})]
			})
		]
	});
}
export { M as DateTimePicker };
