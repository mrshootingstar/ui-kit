"use client";
import { browserFocus as e, browserInlineSize as t, browserScrollWithin as n } from "../../adapters/index.js";
import { iconCheck as r, iconViewBox as i } from "../../icons.js";
import { assignRef as a } from "../../internal/assignRef.js";
import { cx as o } from "../../internal/cx.js";
import { byDay as s, inMonth as c, isDayKey as l, mostUrgent as ee, movedDay as u, movedRow as d, shownDays as f } from "./days.js";
import { DefaultEntry as te, StatusGlyph as ne } from "./Entry.js";
import { HourGrid as p } from "./HourGrid.js";
import { Button as m, VisuallyHidden as re, useLocale as h } from "react-aria-components";
import { jsx as g, jsxs as _ } from "react/jsx-runtime";
import { useEffect as v, useMemo as y, useRef as b, useState as x } from "react";
import { parseDate as S } from "@internationalized/date";
// src/components/EventCalendar/EventCalendar.tsx
var ie = 52.5, ae = [], C = (e, t) => {
	let n = new Intl.DateTimeFormat(e, {
		...t,
		timeZone: "UTC"
	});
	return (e) => n.format(S(e).toDate("UTC"));
};
function oe({ filled: e, partial: t = 0, max: n }) {
	return e + t <= 0 ? null : /* @__PURE__ */ g("span", {
		className: "kit-event-calendar__meter",
		"aria-hidden": "true",
		children: Array.from({ length: n }, (n, r) => /* @__PURE__ */ g("span", {
			className: "kit-event-calendar__meter-step",
			"data-filled": r < e || void 0,
			"data-partial": r >= e && r < e + t || void 0
		}, r))
	});
}
var se = /* @__PURE__ */ g("svg", {
	className: "kit-event-calendar__check",
	viewBox: i,
	fill: "currentColor",
	"aria-hidden": "true",
	children: /* @__PURE__ */ g("path", { d: r })
});
function w({ view: r, anchor: i, onAnchorChange: S, entries: w, today: T, selected: E, onSelect: D, onOpenDay: O, onOpenEntry: k, firstDayOfWeek: A = "mon", weekLayout: ce = "auto", weekKeyAxis: le = "horizontal", maxPerDay: ue, maxMarks: j = 4, viewAll: de, more: fe, summarize: M, emptyDayLabel: N, emptyDayLabelFor: P, todayLabel: F, meter: I = { max: 10 }, meterCount: pe, renderEntry: L, isLoading: R, error: z, label: me, className: B, ref: he, grid: ge = "days", hourSpan: V = "week", startHour: _e = 0, endHour: ve = 24, slotMinutes: ye = 30, scrollToHour: be, nowMinutes: xe, nowLabel: Se, allDayLabel: Ce, onSlot: we, emptySlotLabel: Te, onMoveEntry: Ee, canMove: De, moveLabel: Oe, moveHint: ke }) {
	let { locale: H, direction: Ae } = h(), U = y(() => f(r, i, H, A), [
		r,
		i,
		H,
		A
	]), je = y(() => s(w), [w]), W = b(null), [G, Me] = x(null);
	v(() => W.current ? t.watchRem(W.current, Me) : void 0, []);
	let K = r === "month" ? "month" : ce === "auto" ? G !== null && G < ie ? "strip" : "columns" : ce, q = r === "week" && ge === "hours" && (V === "day" || K === "columns"), Ne = q ? "hours" : K, J = y(() => V === "day" ? [i] : U, [
		V,
		i,
		U
	]), Pe = r === "month" ? U.find((e) => c(e, i)) : U[0], [Fe, Ie] = x(null), Y = [
		Fe,
		E,
		T
	].find((e) => !!e && U.includes(e) && (r === "week" || c(e, i))) ?? Pe, X = b(/* @__PURE__ */ new Map()), Z = b(!1);
	v(() => {
		Z.current && (Z.current = !1, e.moveTo(X.current.get(Y) ?? null));
	}, [Y]);
	let Le = (e) => {
		if (!l(e.key) || e.target !== X.current.get(Y)) return;
		let t = (r === "week" && le === "both" ? d(e.key, Y) : null) ?? u(e.key, Y, r, Ae === "rtl", H, A);
		if (!t) return;
		e.preventDefault();
		let n = U.includes(t) && (r === "week" || c(t, i));
		(n || S) && (Z.current = !0, Ie(t), n || S?.(t));
	}, Re = y(() => C(H, {
		weekday: "long",
		day: "numeric",
		month: "long"
	}), [H]), ze = y(() => C(H, { weekday: K === "strip" ? "narrow" : "short" }), [H, K]), Be = y(() => C(H, { day: "numeric" }), [H]), Q = ue ?? (r === "week" ? 6 : 3);
	if (z) return /* @__PURE__ */ g("div", {
		className: o("kit-event-calendar", "kit-event-calendar__error", B),
		children: z
	});
	let Ve = (e) => {
		let t = je.get(e) ?? ae, n = e === T, a = e === E, o = e === Y, s = r === "month" && !c(e, i), l = t.length > 0 ? M(e, t) : K === "month" ? "" : P?.(e) ?? N, u = K === "columns", d = t.map((e) => e.status), f = ee(d), p = t.length > Q, h = p ? t.slice(0, Math.max(0, Q - 1)) : t, v = o ? 0 : -1, y = K !== "strip";
		return /* @__PURE__ */ _("div", {
			role: "gridcell",
			"aria-selected": D ? a : void 0,
			className: "kit-event-calendar__day",
			"data-today": n || void 0,
			"data-selected": a || void 0,
			"data-outside": s || void 0,
			"data-empty": t.length === 0 || void 0,
			"data-attention": d.includes("attention") || void 0,
			children: [
				/* @__PURE__ */ _(m, {
					ref: (t) => {
						t ? X.current.set(e, t) : X.current.delete(e);
					},
					className: "kit-event-calendar__head",
					"aria-current": n ? "date" : void 0,
					excludeFromTabOrder: !o,
					onFocus: () => Ie(e),
					onPress: () => u ? (O ?? D)?.(e) : D?.(e),
					children: [
						/* @__PURE__ */ g(re, {
							elementType: "span",
							children: `${Re(e)}${n ? `, ${F}` : ""}${l ? `, ${l}` : ""}`
						}),
						/* @__PURE__ */ g("span", {
							className: "kit-event-calendar__weekday",
							"aria-hidden": "true",
							children: K === "month" ? "" : ze(e)
						}),
						/* @__PURE__ */ g("span", {
							className: "kit-event-calendar__numeral",
							"aria-hidden": "true",
							children: Be(e)
						}),
						n && /* @__PURE__ */ g("span", {
							className: "kit-event-calendar__today",
							"aria-hidden": "true",
							children: F
						}),
						a && se,
						l && /* @__PURE__ */ g("span", {
							className: "kit-event-calendar__summary",
							"aria-hidden": "true",
							children: l
						}),
						t.length > 0 && /* @__PURE__ */ g("span", {
							className: "kit-event-calendar__count",
							"aria-hidden": "true",
							children: new Intl.NumberFormat(H).format(t.length)
						}),
						K === "month" && f && /* @__PURE__ */ _("span", {
							className: "kit-event-calendar__glyphs",
							"aria-hidden": "true",
							children: [/* @__PURE__ */ g(ne, {
								status: f,
								className: "kit-event-calendar__glyph"
							}), f !== "draft" && d.includes("draft") && /* @__PURE__ */ g(ne, {
								status: "draft",
								className: "kit-event-calendar__glyph"
							})]
						}),
						I && K !== "month" && /* @__PURE__ */ g(oe, {
							...pe?.(e, t) ?? { filled: t.length },
							max: I.max
						})
					]
				}),
				y && R && /* @__PURE__ */ _("div", {
					className: "kit-event-calendar__entries",
					"aria-hidden": "true",
					children: [/* @__PURE__ */ g("span", { className: "kit-event-calendar__skeleton" }), /* @__PURE__ */ g("span", { className: "kit-event-calendar__skeleton" })]
				}),
				y && !R && t.length > 0 && /* @__PURE__ */ _("ul", {
					className: "kit-event-calendar__entries",
					children: [h.map((e) => /* @__PURE__ */ g("li", {
						className: "kit-event-calendar__entry",
						children: L ? L(e) : /* @__PURE__ */ g(te, {
							entry: e,
							maxMarks: j,
							onOpen: k,
							tabIndex: v
						})
					}, e.id)), p && /* @__PURE__ */ g("li", {
						className: "kit-event-calendar__entry",
						children: /* @__PURE__ */ g(m, {
							className: "kit-event-calendar__overflow",
							excludeFromTabOrder: !o,
							onPress: () => O?.(e),
							children: r === "week" ? de(t.length) : fe(t.length - h.length)
						})
					})]
				})
			]
		}, e);
	}, $ = [];
	for (let e = 0; e < U.length; e += 7) $.push(U.slice(e, e + 7));
	let He = K === "month" ? $[0] : [], Ue = C(H, { weekday: "long" }), We = C(H, { weekday: "narrow" });
	return /* @__PURE__ */ _("div", {
		ref: (e) => {
			W.current = e, a(he, e);
		},
		role: "grid",
		"aria-label": me,
		"aria-busy": R || void 0,
		className: o("kit-event-calendar", B),
		"data-layout": Ne,
		style: q ? { "--_kit-event-calendar-columns": J.length } : void 0,
		onKeyDown: q ? void 0 : Le,
		children: [
			q && /* @__PURE__ */ g(p, {
				days: J,
				entries: w,
				today: T,
				selected: E,
				startHour: _e,
				endHour: ve,
				slotMinutes: ye,
				scrollToHour: be,
				nowMinutes: xe,
				nowLabel: Se,
				allDayLabel: Ce,
				onSlot: we,
				emptySlotLabel: Te,
				onMoveEntry: Ee,
				canMove: De,
				moveLabel: Oe,
				moveHint: ke,
				onAnchorChange: S,
				onSelect: D,
				onOpenDay: O,
				onOpenEntry: k,
				renderEntry: L,
				maxMarks: j,
				summarize: M,
				emptyDayLabel: N,
				emptyDayLabelFor: P,
				todayLabel: F,
				firstDayOfWeek: A,
				isLoading: R,
				root: W,
				focus: e,
				scroll: n
			}),
			K === "month" && /* @__PURE__ */ g("div", {
				role: "row",
				className: "kit-event-calendar__weekdays",
				children: He.map((e) => /* @__PURE__ */ _("div", {
					role: "columnheader",
					className: "kit-event-calendar__weekday-head",
					"aria-label": Ue(e),
					children: [/* @__PURE__ */ g("span", {
						className: "kit-event-calendar__weekday-short",
						children: ze(e)
					}), /* @__PURE__ */ g("span", {
						className: "kit-event-calendar__weekday-narrow",
						children: We(e)
					})]
				}, e))
			}),
			!q && $.map((e) => /* @__PURE__ */ g("div", {
				role: "row",
				className: "kit-event-calendar__row",
				children: e.map(Ve)
			}, e[0]))
		]
	});
}
export { w as EventCalendar };
