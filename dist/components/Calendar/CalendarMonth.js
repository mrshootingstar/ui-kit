"use client";
import { IconButton as e } from "../IconButton/IconButton.js";
import { Mark as t } from "../../internal/Mark.js";
import { bandAt as n, dayOf as r, noteFor as i } from "./iso.js";
import { CalendarCell as a, CalendarGrid as o, CalendarGridBody as s, CalendarGridHeader as c, CalendarHeaderCell as l, CalendarStateContext as u, Heading as d, RangeCalendarStateContext as f, useLocale as p } from "react-aria-components";
import { Fragment as m, jsx as h, jsxs as g } from "react/jsx-runtime";
import { useContext as _, useMemo as v } from "react";
import { CalendarDate as y, DateFormatter as b } from "@internationalized/date";
// src/components/Calendar/CalendarMonth.tsx
function x() {
	let { locale: e } = p();
	return v(() => {
		let t = new b(e, {
			weekday: "short",
			timeZone: "UTC"
		}), n = new b(e, {
			weekday: "narrow",
			timeZone: "UTC"
		}), r = Array.from({ length: 7 }, (e, t) => new y(2026, 1, 4 + t).toDate("UTC"));
		return new Map(r.map((e) => [t.format(e), n.format(e)]));
	}, [e]);
}
function S({ look: p, previousLabel: v, nextLabel: y, header: b = "default" }) {
	let S = _(u), C = _(f), w = S ?? C, T = C?.anchorDate ?? null, E = x(), D = w?.isFocused ? i(r(w.focusedDate), p.unavailableReason, p.describeDay) : "";
	return /* @__PURE__ */ g(m, { children: [
		b === "default" && /* @__PURE__ */ g("div", {
			className: "kit-calendar__header",
			children: [/* @__PURE__ */ h(d, { className: "kit-calendar__heading" }), /* @__PURE__ */ g("div", {
				className: "kit-calendar__paging",
				children: [/* @__PURE__ */ h(e, {
					slot: "previous",
					label: v,
					className: "kit-calendar__previous",
					icon: /* @__PURE__ */ h(t, {
						kind: "chevron",
						className: "kit-calendar__previous-mark"
					})
				}), /* @__PURE__ */ h(e, {
					slot: "next",
					label: y,
					className: "kit-calendar__next",
					icon: /* @__PURE__ */ h(t, {
						kind: "chevron",
						className: "kit-calendar__next-mark"
					})
				})]
			})]
		}),
		/* @__PURE__ */ g(o, {
			className: "kit-calendar__grid",
			weekdayStyle: "short",
			children: [/* @__PURE__ */ h(c, {
				className: "kit-calendar__weekdays",
				children: (e) => /* @__PURE__ */ g(l, {
					className: "kit-calendar__weekday",
					children: [/* @__PURE__ */ h("span", {
						className: "kit-calendar__weekday-short",
						children: e
					}), /* @__PURE__ */ h("span", {
						className: "kit-calendar__weekday-narrow",
						children: E.get(e) ?? e
					})]
				})
			}), /* @__PURE__ */ h(s, {
				className: "kit-calendar__body",
				children: (e) => {
					let t = r(e), i = n(t, p.bands), o = p.preview?.(t);
					return /* @__PURE__ */ h(a, {
						date: e,
						className: "kit-calendar__cell",
						"data-band": i?.strength,
						"data-band-start": i?.start ? "true" : void 0,
						"data-band-end": i?.end ? "true" : void 0,
						"data-anchor": T !== null && e.compare(T) === 0 ? "true" : void 0,
						"data-out-of-range": w?.isInvalid(e) ? "true" : void 0,
						onHoverStart: p.onHoverDay,
						children: ({ formattedDate: e }) => /* @__PURE__ */ g(m, { children: [
							/* @__PURE__ */ h("span", {
								className: "kit-calendar__date",
								"data-today": t === p.today ? "true" : void 0,
								children: e
							}),
							p.renderDay && /* @__PURE__ */ h("span", {
								className: "kit-month-grid__items",
								"aria-hidden": "true",
								children: p.renderDay(t)
							}),
							o != null && o !== !1 && /* @__PURE__ */ h("span", {
								className: "kit-month-grid__preview",
								"aria-hidden": "true",
								children: o
							})
						] })
					});
				}
			})]
		}),
		/* @__PURE__ */ h("p", {
			className: "kit-calendar__note",
			"aria-live": "polite",
			children: D
		})
	] });
}
export { S as CalendarMonth };
