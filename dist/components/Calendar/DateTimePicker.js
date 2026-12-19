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
function M({ placeholder: e, hourCycle: t, naming: n }) {
	let i = O(S), { locale: a } = w(), o = k(), s = k(), c = n.labelId ?? n.ariaLabelledby ?? (n.ariaLabel ? s : void 0), l = i.value, u = new A(a, {
		weekday: "short",
		day: "numeric",
		month: "short",
		hour: "numeric",
		minute: "2-digit",
		timeZone: "UTC",
		...t === void 0 ? void 0 : { hourCycle: t === 12 ? "h12" : "h23" }
	});
	return /* @__PURE__ */ E(C, {
		className: "kit-date-time-picker__bar",
		children: /* @__PURE__ */ D(y, {
			id: s,
			className: "kit-date-time-picker__trigger",
			"aria-label": n.labelId || n.ariaLabelledby ? void 0 : n.ariaLabel,
			"aria-labelledby": c ? `${c} ${o}` : o,
			children: [/* @__PURE__ */ E("span", {
				id: o,
				className: "kit-date-time-picker__figure",
				"data-placeholder": l ? void 0 : "",
				children: l ? u.format(l.toDate("UTC")) : e
			}), /* @__PURE__ */ E(r, {
				kind: "chevron",
				className: "kit-date-picker__chevron"
			})]
		})
	});
}
function N({ label: r, description: c, error: m, value: g, defaultValue: y, onChange: S, minValue: C, maxValue: w, hourCycle: O, variant: A = "field", size: N = "default", descriptionPlacement: P = "below", placeholder: F = "Choose a date and time", today: I, firstDayOfWeek: L, calendarLabel: R = "Show calendar", previousLabel: z = "Previous month", nextLabel: B = "Next month", timeLabel: V = "Time", isInvalid: H, requiredLabel: U = "required", className: W, ...G }) {
	let [K, q, J] = i(o), Y = { today: _(I, a) }, X = k();
	return /* @__PURE__ */ E(v, {
		locale: G.locale,
		children: /* @__PURE__ */ D(x, {
			...G,
			granularity: "minute",
			hourCycle: O,
			shouldCloseOnSelect: !1,
			value: h(g),
			defaultValue: h(y),
			onChange: S && ((e) => S(e ? p(e) : null)),
			placeholderValue: h(`${Y.today}T00:00`),
			minValue: h(C),
			maxValue: h(w),
			isInvalid: H || !!m || void 0,
			className: e("kit-date-picker", "kit-date-time-picker", "kit-field", W),
			"data-variant": A,
			"data-size": A === "display" && N === "compact" ? "compact" : void 0,
			"data-description": A === "display" && P === "inline" ? "inline" : void 0,
			children: [
				/* @__PURE__ */ E("span", {
					ref: K,
					className: "kit-date-picker__anchor",
					hidden: !0
				}),
				A === "display" ? /* @__PURE__ */ D(T, { children: [r !== void 0 && /* @__PURE__ */ E("span", {
					id: X,
					className: "kit-date-time-picker__label",
					children: /* @__PURE__ */ E(t, {
						classes: d,
						isRequired: G.isRequired,
						requiredLabel: U,
						children: r
					})
				}), /* @__PURE__ */ E(M, {
					placeholder: F,
					hourCycle: O,
					naming: {
						labelId: r === void 0 ? void 0 : X,
						ariaLabel: G["aria-label"],
						ariaLabelledby: G["aria-labelledby"]
					}
				})] }) : /* @__PURE__ */ E(l, {
					label: r,
					isRequired: G.isRequired,
					requiredLabel: U,
					icon: void 0,
					calendarLabel: R,
					children: /* @__PURE__ */ E(f, {})
				}),
				/* @__PURE__ */ E(n, {
					classes: d,
					description: c,
					error: m
				}),
				/* @__PURE__ */ D(u, {
					boundary: q,
					isMeasured: J,
					children: [/* @__PURE__ */ E(b, {
						firstDayOfWeek: L,
						className: "kit-calendar",
						children: /* @__PURE__ */ E(s, {
							look: Y,
							previousLabel: z,
							nextLabel: B
						})
					}), /* @__PURE__ */ E(j, {
						label: V,
						hourCycle: O,
						description: c
					})]
				})
			]
		})
	});
}
export { N as DateTimePicker };
