"use client";
import { browserFocus as e, browserInlineSize as t } from "../../adapters/index.js";
import { iconPath as n, iconViewBox as r } from "../../icons.js";
import { assignRef as i } from "../../internal/assignRef.js";
import { cx as a } from "../../internal/cx.js";
import { byDay as o, inMonth as s, isDayKey as c, mostUrgent as l, movedDay as u, shownDays as d } from "./days.js";
import { DefaultEntry as f, StatusGlyph as p } from "./Entry.js";
import { Button as m, VisuallyHidden as ee, useLocale as h } from "react-aria-components";
import { jsx as g, jsxs as _ } from "react/jsx-runtime";
import { useEffect as v, useMemo as y, useRef as b, useState as x } from "react";
import { parseDate as S } from "@internationalized/date";
// src/components/EventCalendar/EventCalendar.tsx
var te = 52.5, ne = [], C = (e, t) => {
	let n = new Intl.DateTimeFormat(e, {
		...t,
		timeZone: "UTC"
	});
	return (e) => n.format(S(e).toDate("UTC"));
};
function re({ count: e, max: t }) {
	return /* @__PURE__ */ g("span", {
		className: "kit-event-calendar__meter",
		"aria-hidden": "true",
		children: Array.from({ length: t }, (t, n) => /* @__PURE__ */ g("span", {
			className: "kit-event-calendar__meter-step",
			"data-filled": n < e || void 0
		}, n))
	});
}
var ie = /* @__PURE__ */ g("svg", {
	className: "kit-event-calendar__check",
	viewBox: r,
	fill: "currentColor",
	"aria-hidden": "true",
	children: /* @__PURE__ */ g("path", { d: n("check") })
});
function w({ view: n, anchor: r, onAnchorChange: S, entries: w, today: T, selected: E, onSelect: D, onOpenDay: O, onOpenEntry: ae, firstDayOfWeek: k = "mon", weekLayout: A = "auto", maxPerDay: oe, maxMarks: se = 4, viewAll: j, more: M, summarize: ce, emptyDayLabel: le, emptyDayLabelFor: ue, todayLabel: N, meter: P = { max: 10 }, renderEntry: F, isLoading: I, error: L, label: R, className: z, ref: B }) {
	let { locale: V, direction: H } = h(), U = y(() => d(n, r, V, k), [
		n,
		r,
		V,
		k
	]), de = y(() => o(w), [w]), W = b(null), [G, fe] = x(null);
	v(() => W.current ? t.watchRem(W.current, fe) : void 0, []);
	let K = n === "month" ? "month" : A === "auto" ? G !== null && G < te ? "strip" : "columns" : A, pe = n === "month" ? U.find((e) => s(e, r)) : U[0], [me, q] = x(null), J = [
		me,
		E,
		T
	].find((e) => !!e && U.includes(e) && (n === "week" || s(e, r))) ?? pe, Y = b(/* @__PURE__ */ new Map()), X = b(!1);
	v(() => {
		X.current && (X.current = !1, e.moveTo(Y.current.get(J) ?? null));
	}, [J]);
	let he = (e) => {
		if (!c(e.key) || e.target !== Y.current.get(J)) return;
		let t = u(e.key, J, n, H === "rtl", V, k);
		if (!t) return;
		e.preventDefault();
		let i = U.includes(t) && (n === "week" || s(t, r));
		(i || S) && (X.current = !0, q(t), i || S?.(t));
	}, ge = y(() => C(V, {
		weekday: "long",
		day: "numeric",
		month: "long"
	}), [V]), Z = y(() => C(V, { weekday: K === "strip" ? "narrow" : "short" }), [V, K]), _e = y(() => C(V, { day: "numeric" }), [V]), Q = oe ?? (n === "week" ? 6 : 3);
	if (L) return /* @__PURE__ */ g("div", {
		className: a("kit-event-calendar", "kit-event-calendar__error", z),
		children: L
	});
	let ve = (e) => {
		let t = de.get(e) ?? ne, i = e === T, a = e === E, o = e === J, c = n === "month" && !s(e, r), u = t.length > 0 ? ce(e, t) : K === "month" ? "" : ue?.(e) ?? le, d = K === "columns", h = t.map((e) => e.status), v = l(h), y = t.length > Q, b = y ? t.slice(0, Math.max(0, Q - 1)) : t, x = o ? 0 : -1, S = K !== "strip";
		return /* @__PURE__ */ _("div", {
			role: "gridcell",
			"aria-selected": D ? a : void 0,
			className: "kit-event-calendar__day",
			"data-today": i || void 0,
			"data-selected": a || void 0,
			"data-outside": c || void 0,
			"data-empty": t.length === 0 || void 0,
			"data-attention": h.includes("attention") || void 0,
			children: [
				/* @__PURE__ */ _(m, {
					ref: (t) => {
						t ? Y.current.set(e, t) : Y.current.delete(e);
					},
					className: "kit-event-calendar__head",
					"aria-current": i ? "date" : void 0,
					excludeFromTabOrder: !o,
					onFocus: () => q(e),
					onPress: () => d ? (O ?? D)?.(e) : D?.(e),
					children: [
						/* @__PURE__ */ g(ee, {
							elementType: "span",
							children: `${ge(e)}${i ? `, ${N}` : ""}${u ? `, ${u}` : ""}`
						}),
						/* @__PURE__ */ g("span", {
							className: "kit-event-calendar__weekday",
							"aria-hidden": "true",
							children: K === "month" ? "" : Z(e)
						}),
						/* @__PURE__ */ g("span", {
							className: "kit-event-calendar__numeral",
							"aria-hidden": "true",
							children: _e(e)
						}),
						i && /* @__PURE__ */ g("span", {
							className: "kit-event-calendar__today",
							"aria-hidden": "true",
							children: N
						}),
						a && ie,
						u && /* @__PURE__ */ g("span", {
							className: "kit-event-calendar__summary",
							"aria-hidden": "true",
							children: u
						}),
						t.length > 0 && /* @__PURE__ */ g("span", {
							className: "kit-event-calendar__count",
							"aria-hidden": "true",
							children: new Intl.NumberFormat(V).format(t.length)
						}),
						K === "month" && v && /* @__PURE__ */ _("span", {
							className: "kit-event-calendar__glyphs",
							"aria-hidden": "true",
							children: [/* @__PURE__ */ g(p, {
								status: v,
								className: "kit-event-calendar__glyph"
							}), v !== "draft" && h.includes("draft") && /* @__PURE__ */ g(p, {
								status: "draft",
								className: "kit-event-calendar__glyph"
							})]
						}),
						P && t.length > 0 && K !== "month" && /* @__PURE__ */ g(re, {
							count: Math.min(t.length, P.max),
							max: P.max
						})
					]
				}),
				S && I && /* @__PURE__ */ _("div", {
					className: "kit-event-calendar__entries",
					"aria-hidden": "true",
					children: [/* @__PURE__ */ g("span", { className: "kit-event-calendar__skeleton" }), /* @__PURE__ */ g("span", { className: "kit-event-calendar__skeleton" })]
				}),
				S && !I && t.length > 0 && /* @__PURE__ */ _("ul", {
					className: "kit-event-calendar__entries",
					children: [b.map((e) => /* @__PURE__ */ g("li", {
						className: "kit-event-calendar__entry",
						children: F ? F(e) : /* @__PURE__ */ g(f, {
							entry: e,
							maxMarks: se,
							onOpen: ae,
							tabIndex: x
						})
					}, e.id)), y && /* @__PURE__ */ g("li", {
						className: "kit-event-calendar__entry",
						children: /* @__PURE__ */ g(m, {
							className: "kit-event-calendar__overflow",
							excludeFromTabOrder: !o,
							onPress: () => O?.(e),
							children: n === "week" ? j(t.length) : M(t.length - b.length)
						})
					})]
				})
			]
		}, e);
	}, $ = [];
	for (let e = 0; e < U.length; e += 7) $.push(U.slice(e, e + 7));
	let ye = K === "month" ? $[0] : [], be = C(V, { weekday: "long" });
	return /* @__PURE__ */ _("div", {
		ref: (e) => {
			W.current = e, i(B, e);
		},
		role: "grid",
		"aria-label": R,
		"aria-busy": I || void 0,
		className: a("kit-event-calendar", z),
		"data-layout": K,
		onKeyDown: he,
		children: [K === "month" && /* @__PURE__ */ g("div", {
			role: "row",
			className: "kit-event-calendar__weekdays",
			children: ye.map((e) => /* @__PURE__ */ g("div", {
				role: "columnheader",
				className: "kit-event-calendar__weekday-head",
				"aria-label": be(e),
				children: Z(e)
			}, e))
		}), $.map((e) => /* @__PURE__ */ g("div", {
			role: "row",
			className: "kit-event-calendar__row",
			children: e.map(ve)
		}, e[0]))]
	});
}
export { w as EventCalendar };
