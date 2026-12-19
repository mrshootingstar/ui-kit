"use client";
import { browserFocus as e, browserInlineSize as t, browserScrollWithin as n } from "../../adapters/index.js";
import { iconPath as r, iconViewBox as i } from "../../icons.js";
import { assignRef as a } from "../../internal/assignRef.js";
import { cx as o } from "../../internal/cx.js";
import { byDay as s, inMonth as c, isDayKey as l, mostUrgent as ee, movedDay as u, shownDays as d } from "./days.js";
import { DefaultEntry as te, StatusGlyph as f } from "./Entry.js";
import { HourGrid as p } from "./HourGrid.js";
import { Button as ne, VisuallyHidden as re, useLocale as m } from "react-aria-components";
import { jsx as h, jsxs as g } from "react/jsx-runtime";
import { useEffect as _, useMemo as v, useRef as y, useState as b } from "react";
import { parseDate as x } from "@internationalized/date";
// src/components/EventCalendar/EventCalendar.tsx
var ie = 52.5, ae = [], S = (e, t) => {
	let n = new Intl.DateTimeFormat(e, {
		...t,
		timeZone: "UTC"
	});
	return (e) => n.format(x(e).toDate("UTC"));
};
function oe({ count: e, max: t }) {
	return /* @__PURE__ */ h("span", {
		className: "kit-event-calendar__meter",
		"aria-hidden": "true",
		children: Array.from({ length: t }, (t, n) => /* @__PURE__ */ h("span", {
			className: "kit-event-calendar__meter-step",
			"data-filled": n < e || void 0
		}, n))
	});
}
var se = /* @__PURE__ */ h("svg", {
	className: "kit-event-calendar__check",
	viewBox: i,
	fill: "currentColor",
	"aria-hidden": "true",
	children: /* @__PURE__ */ h("path", { d: r("check") })
});
function C({ view: r, anchor: i, onAnchorChange: x, entries: C, today: w, selected: T, onSelect: E, onOpenDay: D, onOpenEntry: O, firstDayOfWeek: k = "mon", weekLayout: A = "auto", maxPerDay: ce, maxMarks: j = 4, viewAll: le, more: ue, summarize: M, emptyDayLabel: N, emptyDayLabelFor: P, todayLabel: F, meter: I = { max: 10 }, renderEntry: L, isLoading: R, error: z, label: de, className: B, ref: fe, grid: pe = "days", hourSpan: V = "week", startHour: me = 0, endHour: he = 24, slotMinutes: ge = 30, scrollToHour: _e, nowMinutes: ve, nowLabel: ye, allDayLabel: be, onSlot: xe, emptySlotLabel: Se, onMoveEntry: Ce, canMove: we, moveLabel: Te, moveHint: Ee }) {
	let { locale: H, direction: De } = m(), U = v(() => d(r, i, H, k), [
		r,
		i,
		H,
		k
	]), Oe = v(() => s(C), [C]), W = y(null), [G, ke] = b(null);
	_(() => W.current ? t.watchRem(W.current, ke) : void 0, []);
	let K = r === "month" ? "month" : A === "auto" ? G !== null && G < ie ? "strip" : "columns" : A, q = r === "week" && pe === "hours" && (V === "day" || K === "columns"), Ae = q ? "hours" : K, J = v(() => V === "day" ? [i] : U, [
		V,
		i,
		U
	]), je = r === "month" ? U.find((e) => c(e, i)) : U[0], [Me, Y] = b(null), X = [
		Me,
		T,
		w
	].find((e) => !!e && U.includes(e) && (r === "week" || c(e, i))) ?? je, Z = y(/* @__PURE__ */ new Map()), Q = y(!1);
	_(() => {
		Q.current && (Q.current = !1, e.moveTo(Z.current.get(X) ?? null));
	}, [X]);
	let Ne = (e) => {
		if (!l(e.key) || e.target !== Z.current.get(X)) return;
		let t = u(e.key, X, r, De === "rtl", H, k);
		if (!t) return;
		e.preventDefault();
		let n = U.includes(t) && (r === "week" || c(t, i));
		(n || x) && (Q.current = !0, Y(t), n || x?.(t));
	}, Pe = v(() => S(H, {
		weekday: "long",
		day: "numeric",
		month: "long"
	}), [H]), Fe = v(() => S(H, { weekday: K === "strip" ? "narrow" : "short" }), [H, K]), Ie = v(() => S(H, { day: "numeric" }), [H]), Le = ce ?? (r === "week" ? 6 : 3);
	if (z) return /* @__PURE__ */ h("div", {
		className: o("kit-event-calendar", "kit-event-calendar__error", B),
		children: z
	});
	let Re = (e) => {
		let t = Oe.get(e) ?? ae, n = e === w, a = e === T, o = e === X, s = r === "month" && !c(e, i), l = t.length > 0 ? M(e, t) : K === "month" ? "" : P?.(e) ?? N, u = K === "columns", d = t.map((e) => e.status), p = ee(d), m = t.length > Le, _ = m ? t.slice(0, Math.max(0, Le - 1)) : t, v = o ? 0 : -1, y = K !== "strip";
		return /* @__PURE__ */ g("div", {
			role: "gridcell",
			"aria-selected": E ? a : void 0,
			className: "kit-event-calendar__day",
			"data-today": n || void 0,
			"data-selected": a || void 0,
			"data-outside": s || void 0,
			"data-empty": t.length === 0 || void 0,
			"data-attention": d.includes("attention") || void 0,
			children: [
				/* @__PURE__ */ g(ne, {
					ref: (t) => {
						t ? Z.current.set(e, t) : Z.current.delete(e);
					},
					className: "kit-event-calendar__head",
					"aria-current": n ? "date" : void 0,
					excludeFromTabOrder: !o,
					onFocus: () => Y(e),
					onPress: () => u ? (D ?? E)?.(e) : E?.(e),
					children: [
						/* @__PURE__ */ h(re, {
							elementType: "span",
							children: `${Pe(e)}${n ? `, ${F}` : ""}${l ? `, ${l}` : ""}`
						}),
						/* @__PURE__ */ h("span", {
							className: "kit-event-calendar__weekday",
							"aria-hidden": "true",
							children: K === "month" ? "" : Fe(e)
						}),
						/* @__PURE__ */ h("span", {
							className: "kit-event-calendar__numeral",
							"aria-hidden": "true",
							children: Ie(e)
						}),
						n && /* @__PURE__ */ h("span", {
							className: "kit-event-calendar__today",
							"aria-hidden": "true",
							children: F
						}),
						a && se,
						l && /* @__PURE__ */ h("span", {
							className: "kit-event-calendar__summary",
							"aria-hidden": "true",
							children: l
						}),
						t.length > 0 && /* @__PURE__ */ h("span", {
							className: "kit-event-calendar__count",
							"aria-hidden": "true",
							children: new Intl.NumberFormat(H).format(t.length)
						}),
						K === "month" && p && /* @__PURE__ */ g("span", {
							className: "kit-event-calendar__glyphs",
							"aria-hidden": "true",
							children: [/* @__PURE__ */ h(f, {
								status: p,
								className: "kit-event-calendar__glyph"
							}), p !== "draft" && d.includes("draft") && /* @__PURE__ */ h(f, {
								status: "draft",
								className: "kit-event-calendar__glyph"
							})]
						}),
						I && t.length > 0 && K !== "month" && /* @__PURE__ */ h(oe, {
							count: Math.min(t.length, I.max),
							max: I.max
						})
					]
				}),
				y && R && /* @__PURE__ */ g("div", {
					className: "kit-event-calendar__entries",
					"aria-hidden": "true",
					children: [/* @__PURE__ */ h("span", { className: "kit-event-calendar__skeleton" }), /* @__PURE__ */ h("span", { className: "kit-event-calendar__skeleton" })]
				}),
				y && !R && t.length > 0 && /* @__PURE__ */ g("ul", {
					className: "kit-event-calendar__entries",
					children: [_.map((e) => /* @__PURE__ */ h("li", {
						className: "kit-event-calendar__entry",
						children: L ? L(e) : /* @__PURE__ */ h(te, {
							entry: e,
							maxMarks: j,
							onOpen: O,
							tabIndex: v
						})
					}, e.id)), m && /* @__PURE__ */ h("li", {
						className: "kit-event-calendar__entry",
						children: /* @__PURE__ */ h(ne, {
							className: "kit-event-calendar__overflow",
							excludeFromTabOrder: !o,
							onPress: () => D?.(e),
							children: r === "week" ? le(t.length) : ue(t.length - _.length)
						})
					})]
				})
			]
		}, e);
	}, $ = [];
	for (let e = 0; e < U.length; e += 7) $.push(U.slice(e, e + 7));
	let ze = K === "month" ? $[0] : [], Be = S(H, { weekday: "long" });
	return /* @__PURE__ */ g("div", {
		ref: (e) => {
			W.current = e, a(fe, e);
		},
		role: "grid",
		"aria-label": de,
		"aria-busy": R || void 0,
		className: o("kit-event-calendar", B),
		"data-layout": Ae,
		style: q ? { "--_kit-event-calendar-columns": J.length } : void 0,
		onKeyDown: q ? void 0 : Ne,
		children: [
			q && /* @__PURE__ */ h(p, {
				days: J,
				entries: C,
				today: w,
				selected: T,
				startHour: me,
				endHour: he,
				slotMinutes: ge,
				scrollToHour: _e,
				nowMinutes: ve,
				nowLabel: ye,
				allDayLabel: be,
				onSlot: xe,
				emptySlotLabel: Se,
				onMoveEntry: Ce,
				canMove: we,
				moveLabel: Te,
				moveHint: Ee,
				onAnchorChange: x,
				onSelect: E,
				onOpenDay: D,
				onOpenEntry: O,
				renderEntry: L,
				maxMarks: j,
				summarize: M,
				emptyDayLabel: N,
				emptyDayLabelFor: P,
				todayLabel: F,
				firstDayOfWeek: k,
				isLoading: R,
				root: W,
				focus: e,
				scroll: n
			}),
			K === "month" && /* @__PURE__ */ h("div", {
				role: "row",
				className: "kit-event-calendar__weekdays",
				children: ze.map((e) => /* @__PURE__ */ h("div", {
					role: "columnheader",
					className: "kit-event-calendar__weekday-head",
					"aria-label": Be(e),
					children: Fe(e)
				}, e))
			}),
			!q && $.map((e) => /* @__PURE__ */ h("div", {
				role: "row",
				className: "kit-event-calendar__row",
				children: e.map(Re)
			}, e[0]))
		]
	});
}
export { C as EventCalendar };
