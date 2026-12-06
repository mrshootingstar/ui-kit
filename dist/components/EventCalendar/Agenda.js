"use client";
import { browserFocus as e, browserListScroll as t } from "../../adapters/index.js";
import { cx as n } from "../../internal/cx.js";
import { Button as r } from "../Button/Button.js";
import { byDay as i } from "./days.js";
import { DefaultEntry as a } from "./Entry.js";
import { VisuallyHidden as o, useLocale as s } from "react-aria-components";
import { Fragment as c, jsx as l, jsxs as u } from "react/jsx-runtime";
import { useEffect as d, useId as f, useLayoutEffect as p, useMemo as m, useRef as h, useState as g } from "react";
import { parseDate as _ } from "@internationalized/date";
// src/components/EventCalendar/Agenda.tsx
function v(e, t, n) {
	let r = [], i = null, a = "";
	for (let o = _(e).add({ days: 1 }); o.compare(_(t)) < 0; o = o.add({ days: 1 })) {
		let e = o.toString();
		n(e) ? (i ??= e, a = e) : i &&= (r.push({
			kind: "run",
			from: i,
			to: a
		}), null);
	}
	return i && r.push({
		kind: "run",
		from: i,
		to: a
	}), r;
}
var y = () => !0;
function ee(e, t, n = y) {
	let r = [...e.keys()].sort(), i = [];
	return r.forEach((a, o) => {
		let s = r[o - 1];
		t && s && i.push(...v(s, a, n)), i.push({
			kind: "day",
			day: a,
			list: e.get(a)
		});
	}), i;
}
function b({ end: e, has: n, auto: i, isLoading: a, error: o, onLoad: s, label: c, doneLabel: f }) {
	let m = h(null), g = i && n && !a && !o && s, _ = h(s);
	return p(() => {
		_.current = s;
	}), d(() => {
		let e = m.current;
		if (e && g) return t.watchVisible(e, (e) => {
			e && _.current?.();
		});
	}, [g]), /* @__PURE__ */ l("div", {
		ref: m,
		className: "kit-agenda__end",
		"data-end": e,
		children: a ? /* @__PURE__ */ u("div", {
			className: "kit-agenda__skeletons",
			"aria-hidden": "true",
			children: [
				/* @__PURE__ */ l("span", { className: "kit-agenda__skeleton" }),
				/* @__PURE__ */ l("span", { className: "kit-agenda__skeleton" }),
				/* @__PURE__ */ l("span", { className: "kit-agenda__skeleton" })
			]
		}) : o || (n ? /* @__PURE__ */ l(r, {
			variant: "text",
			onPress: s,
			children: c
		}) : f && /* @__PURE__ */ l("p", {
			className: "kit-agenda__end-label",
			children: f
		}))
	});
}
function x({ entries: c, today: v, nowMinutes: y, nowLabel: x, initialDay: ne, onOpenEntry: re, entryAction: C, hasEarlier: ie, hasLater: ae, onLoadEarlier: oe, onLoadLater: se, isLoadingEarlier: w, isLoadingLater: T, earlierError: E, laterError: D, emptyRuns: O = "hide", coveredDays: k, autoLoad: A, emptyRunLabel: j, summarize: ce, dayLabel: le, todayLabel: ue, renderEntry: M, empty: de, earlierLabel: fe, laterLabel: pe, jumpToTodayLabel: me, endEarlierLabel: he, endLaterLabel: N, loadedLabel: P, maxMarks: F = 4, label: I, className: L, ref: ge }) {
	let { locale: R } = s(), z = m(() => i(c), [c]), B = m(() => ee(z, O === "collapse" && !!j, k), [
		z,
		O,
		j,
		k
	]), V = B.flatMap((e) => e.kind === "day" ? [e.day] : []), H = B.flatMap((e) => e.kind === "day" ? e.list : []), _e = f(), ve = m(() => {
		let e = new Intl.DateTimeFormat(R, {
			day: "numeric",
			timeZone: "UTC"
		});
		return (t) => e.format(_(t).toDate("UTC"));
	}, [R]), U = h(/* @__PURE__ */ new Map()), W = h(/* @__PURE__ */ new Map()), G = (e) => V.find((t) => t >= e) ?? V.at(-1), K = h(!1);
	p(() => {
		if (K.current || V.length === 0) return;
		let e = G(ne ?? v), n = e ? U.current.get(e) : void 0;
		n && t.bringToTop(n, !1), K.current = !0;
	});
	let q = V[0], J = h(null);
	p(() => {
		let e = J.current;
		if (e && q && q < e.day && e.restore(), e?.day === q) return;
		e?.stop();
		let n = q ? U.current.get(q) : void 0;
		J.current = n && q ? {
			day: q,
			...t.hold(n)
		} : null;
	}, [q]), d(() => () => J.current?.stop(), []);
	let [ye, be] = g(""), Y = h({ count: V.length });
	d(() => {
		let e = Y.current, t = V.length - e.count;
		if (P && t > 0 && e.count > 0) {
			let n = e.first !== void 0 && V[0] < e.first ? "earlier" : "later";
			be(P(t, n));
		}
		Y.current = {
			first: V[0],
			last: V.at(-1),
			count: V.length
		};
	}, [V.length]);
	let X = G(v), [xe, Se] = g(!0);
	d(() => {
		let e = X ? U.current.get(X) : void 0;
		if (e) return t.watchVisible(e, Se);
	}, [X]);
	let [Z, Q] = g(null), $ = H.some((e) => e.id === Z) ? Z : (H.find((e) => e.day >= v) ?? H[0])?.id ?? null, Ce = (t) => {
		if (!$ || t.target !== W.current.get($)) return;
		let n = H.findIndex((e) => e.id === $), r = {
			ArrowDown: n + 1,
			ArrowUp: n - 1,
			Home: 0,
			End: H.length - 1
		}[t.key];
		r !== void 0 && H[r] && (t.preventDefault(), Q(H[r].id), e.moveTo(W.current.get(H[r].id) ?? null));
	}, we = (e, t) => /* @__PURE__ */ u("li", {
		className: "kit-agenda__row",
		"data-past": t || void 0,
		children: [M ? M(e) : /* @__PURE__ */ l(a, {
			entry: e,
			maxMarks: F,
			onOpen: re,
			tabIndex: e.id === $ ? 0 : -1,
			onFocus: () => Q(e.id),
			entryRef: (t) => {
				t ? W.current.set(e.id, t) : W.current.delete(e.id);
			}
		}), C && /* @__PURE__ */ l("div", {
			className: "kit-agenda__action",
			children: C(e)
		})]
	}, e.id), Te = (e, t) => {
		let n = e === v, r = `${_e}-${e}`, i = n && y !== void 0 ? t.findIndex((e) => e.minutes >= y) : -1, a = n && y !== void 0 ? i === -1 ? t.length : i : -1, o = (t, r) => e < v || n && a >= 0 && r < a;
		return /* @__PURE__ */ u("section", {
			ref: (t) => {
				t ? U.current.set(e, t) : U.current.delete(e);
			},
			className: "kit-agenda__day",
			"aria-labelledby": r,
			"data-today": n || void 0,
			"data-past": e < v || void 0,
			children: [/* @__PURE__ */ u("div", {
				className: "kit-agenda__band",
				children: [/* @__PURE__ */ l("span", {
					className: "kit-agenda__node",
					"aria-hidden": "true",
					children: ve(e)
				}), /* @__PURE__ */ u("h3", {
					id: r,
					className: "kit-agenda__header",
					children: [
						/* @__PURE__ */ l("span", {
							className: "kit-agenda__date",
							children: le(e)
						}),
						n && /* @__PURE__ */ l("span", {
							className: "kit-agenda__today",
							children: ue
						}),
						/* @__PURE__ */ l("span", {
							className: "kit-agenda__count",
							children: ce(e, t)
						})
					]
				})]
			}), /* @__PURE__ */ u("ul", {
				className: "kit-agenda__rows",
				children: [t.map((e, t) => /* @__PURE__ */ l(te, {
					showNow: t === a,
					now: y,
					nowLabel: x,
					children: we(e, o(e, t))
				}, e.id)), a === t.length && /* @__PURE__ */ l(S, {
					now: y,
					nowLabel: x
				})]
			})]
		}, e);
	}, Ee = !xe && X;
	return /* @__PURE__ */ u("section", {
		ref: ge,
		"aria-label": I,
		className: n("kit-agenda", L),
		onKeyDown: Ce,
		children: [
			/* @__PURE__ */ l(o, {
				elementType: "div",
				"aria-live": "polite",
				children: ye
			}),
			/* @__PURE__ */ l(b, {
				end: "earlier",
				has: ie,
				auto: A?.earlier ?? !0,
				isLoading: w,
				error: E,
				onLoad: oe,
				label: fe,
				doneLabel: he
			}),
			B.length === 0 && !w && !T ? /* @__PURE__ */ l("div", {
				className: "kit-agenda__empty",
				children: de
			}) : B.map((e) => e.kind === "day" ? Te(e.day, e.list) : /* @__PURE__ */ l("p", {
				className: "kit-agenda__run",
				children: /* @__PURE__ */ l("span", {
					className: "kit-agenda__run-label",
					children: j(e.from, e.to)
				})
			}, `run-${e.from}`)),
			/* @__PURE__ */ l(b, {
				end: "later",
				has: ae,
				auto: A?.later ?? !0,
				isLoading: T,
				error: D,
				onLoad: se,
				label: pe,
				doneLabel: N
			}),
			Ee && /* @__PURE__ */ l("div", {
				className: "kit-agenda__jump",
				children: /* @__PURE__ */ l(r, {
					variant: "tonal",
					onPress: () => {
						let e = U.current.get(X);
						e && t.bringToTop(e, !0);
					},
					children: me
				})
			})
		]
	});
}
function S({ now: e, nowLabel: t }) {
	return /* @__PURE__ */ l("li", {
		className: "kit-agenda__now",
		children: /* @__PURE__ */ l("span", {
			className: "kit-agenda__now-label",
			children: t ? t(e) : ""
		})
	});
}
function te({ showNow: e, now: t, nowLabel: n, children: r }) {
	return /* @__PURE__ */ u(c, { children: [e && t !== void 0 && /* @__PURE__ */ l(S, {
		now: t,
		nowLabel: n
	}), r] });
}
export { x as Agenda };
