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
function j({ placeholder: e, hourCycle: t, naming: n }) {
	let i = D(x), { locale: a } = C(), o = O(), s = O(), c = n.labelId ?? n.ariaLabelledby ?? (n.ariaLabel ? s : void 0), l = i.value, u = new k(a, {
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
			id: s,
			className: "kit-date-time-picker__trigger",
			"aria-label": n.labelId || n.ariaLabelledby ? void 0 : n.ariaLabel,
			"aria-labelledby": c ? `${c} ${o}` : o,
			children: [/* @__PURE__ */ T("span", {
				id: o,
				className: "kit-date-time-picker__figure",
				"data-placeholder": l ? void 0 : "",
				children: l ? u.format(l.toDate("UTC")) : e
			}), /* @__PURE__ */ T(r, {
				kind: "chevron",
				className: "kit-date-picker__chevron"
			})]
		})
	});
}
function M({ label: r, description: c, error: m, value: g, defaultValue: v, onChange: x, minValue: S, maxValue: C, hourCycle: D, variant: k = "field", size: M = "default", descriptionPlacement: N = "below", placeholder: P = "Choose a date and time", today: F, firstDayOfWeek: I, calendarLabel: L = "Show calendar", previousLabel: R = "Previous month", nextLabel: z = "Next month", timeLabel: B = "Time", isInvalid: V, requiredLabel: H = "required", className: U, ...W }) {
	let [G, K, q] = i(o), J = { today: _(F, a) }, Y = O();
	return /* @__PURE__ */ E(b, {
		...W,
		granularity: "minute",
		hourCycle: D,
		shouldCloseOnSelect: !1,
		value: h(g),
		defaultValue: h(v),
		onChange: x && ((e) => x(e ? p(e) : null)),
		placeholderValue: h(`${J.today}T00:00`),
		minValue: h(S),
		maxValue: h(C),
		isInvalid: V || !!m || void 0,
		className: e("kit-date-picker", "kit-date-time-picker", "kit-field", U),
		"data-variant": k,
		"data-size": k === "display" && M === "compact" ? "compact" : void 0,
		"data-description": k === "display" && N === "inline" ? "inline" : void 0,
		children: [
			/* @__PURE__ */ T("span", {
				ref: G,
				className: "kit-date-picker__anchor",
				hidden: !0
			}),
			k === "display" ? /* @__PURE__ */ E(w, { children: [r !== void 0 && /* @__PURE__ */ T("span", {
				id: Y,
				className: "kit-date-time-picker__label",
				children: /* @__PURE__ */ T(t, {
					classes: d,
					isRequired: W.isRequired,
					requiredLabel: H,
					children: r
				})
			}), /* @__PURE__ */ T(j, {
				placeholder: P,
				hourCycle: D,
				naming: {
					labelId: r === void 0 ? void 0 : Y,
					ariaLabel: W["aria-label"],
					ariaLabelledby: W["aria-labelledby"]
				}
			})] }) : /* @__PURE__ */ T(l, {
				label: r,
				isRequired: W.isRequired,
				requiredLabel: H,
				icon: void 0,
				calendarLabel: L,
				children: /* @__PURE__ */ T(f, {})
			}),
			/* @__PURE__ */ T(n, {
				classes: d,
				description: c,
				error: m
			}),
			/* @__PURE__ */ E(u, {
				boundary: K,
				isMeasured: q,
				children: [/* @__PURE__ */ T(y, {
					firstDayOfWeek: I,
					className: "kit-calendar",
					children: /* @__PURE__ */ T(s, {
						look: J,
						previousLabel: R,
						nextLabel: z
					})
				}), /* @__PURE__ */ T(A, {
					label: B,
					hourCycle: D,
					description: c
				})]
			})
		]
	});
}
export { M as DateTimePicker };
