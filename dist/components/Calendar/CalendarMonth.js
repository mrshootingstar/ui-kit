"use client";
import { IconButton as e } from "../IconButton/IconButton.js";
import { Mark as t } from "../../internal/Mark.js";
import { bandAt as n, dayOf as r, noteFor as i } from "./iso.js";
import { CalendarCell as a, CalendarGrid as o, CalendarGridBody as s, CalendarGridHeader as c, CalendarHeaderCell as l, CalendarStateContext as u, Heading as d, RangeCalendarStateContext as f } from "react-aria-components";
import { Fragment as p, jsx as m, jsxs as h } from "react/jsx-runtime";
import { useContext as g } from "react";
// src/components/Calendar/CalendarMonth.tsx
function _({ look: _, previousLabel: v, nextLabel: y }) {
	let b = g(u), x = g(f), S = b ?? x, C = x?.anchorDate ?? null, w = S?.isFocused ? i(r(S.focusedDate), _.unavailableReason, _.describeDay) : "";
	return /* @__PURE__ */ h(p, { children: [
		/* @__PURE__ */ h("div", {
			className: "kit-calendar__header",
			children: [/* @__PURE__ */ m(d, { className: "kit-calendar__heading" }), /* @__PURE__ */ h("div", {
				className: "kit-calendar__paging",
				children: [/* @__PURE__ */ m(e, {
					slot: "previous",
					label: v,
					className: "kit-calendar__previous",
					icon: /* @__PURE__ */ m(t, {
						kind: "chevron",
						className: "kit-calendar__previous-mark"
					})
				}), /* @__PURE__ */ m(e, {
					slot: "next",
					label: y,
					className: "kit-calendar__next",
					icon: /* @__PURE__ */ m(t, {
						kind: "chevron",
						className: "kit-calendar__next-mark"
					})
				})]
			})]
		}),
		/* @__PURE__ */ h(o, {
			className: "kit-calendar__grid",
			weekdayStyle: "short",
			children: [/* @__PURE__ */ m(c, {
				className: "kit-calendar__weekdays",
				children: (e) => /* @__PURE__ */ m(l, {
					className: "kit-calendar__weekday",
					children: e
				})
			}), /* @__PURE__ */ m(s, {
				className: "kit-calendar__body",
				children: (e) => {
					let t = r(e), i = n(t, _.bands), o = _.preview?.(t);
					return /* @__PURE__ */ m(a, {
						date: e,
						className: "kit-calendar__cell",
						"data-band": i?.strength,
						"data-band-start": i?.start ? "true" : void 0,
						"data-band-end": i?.end ? "true" : void 0,
						"data-anchor": C !== null && e.compare(C) === 0 ? "true" : void 0,
						"data-out-of-range": S?.isInvalid(e) ? "true" : void 0,
						onHoverStart: _.onHoverDay,
						children: ({ formattedDate: e }) => /* @__PURE__ */ h(p, { children: [
							/* @__PURE__ */ m("span", {
								className: "kit-calendar__date",
								"data-today": t === _.today ? "true" : void 0,
								children: e
							}),
							_.renderDay && /* @__PURE__ */ m("span", {
								className: "kit-month-grid__items",
								"aria-hidden": "true",
								children: _.renderDay(t)
							}),
							o != null && o !== !1 && /* @__PURE__ */ m("span", {
								className: "kit-month-grid__preview",
								"aria-hidden": "true",
								children: o
							})
						] })
					});
				}
			})]
		}),
		/* @__PURE__ */ m("p", {
			className: "kit-calendar__note",
			"aria-live": "polite",
			children: w
		})
	] });
}
export { _ as CalendarMonth };
