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
function ee(e, t) {
	let n = [...e.keys()].sort(), r = [];
	return n.forEach((i, a) => {
		let o = n[a - 1];
		if (t && o) {
			let e = _(o).add({ days: 1 }), t = _(i).subtract({ days: 1 });
			e.compare(t) <= 0 && r.push({
				kind: "run",
				from: e.toString(),
				to: t.toString()
			});
		}
		r.push({
			kind: "day",
			day: i,
			list: e.get(i)
		});
	}), r;
}
function v({ end: e, has: n, isLoading: i, error: a, onLoad: o, label: s, doneLabel: c }) {
	let f = h(null), m = n && !i && !a && o, g = h(o);
	return p(() => {
		g.current = o;
	}), d(() => {
		let e = f.current;
		if (e && m) return t.watchVisible(e, (e) => {
			e && g.current?.();
		});
	}, [m]), /* @__PURE__ */ l("div", {
		ref: f,
		className: "kit-agenda__end",
		"data-end": e,
		children: i ? /* @__PURE__ */ u("div", {
			className: "kit-agenda__skeletons",
			"aria-hidden": "true",
			children: [
				/* @__PURE__ */ l("span", { className: "kit-agenda__skeleton" }),
				/* @__PURE__ */ l("span", { className: "kit-agenda__skeleton" }),
				/* @__PURE__ */ l("span", { className: "kit-agenda__skeleton" })
			]
		}) : a || (n ? /* @__PURE__ */ l(r, {
			variant: "text",
			onPress: o,
			children: s
		}) : c && /* @__PURE__ */ l("p", {
			className: "kit-agenda__end-label",
			children: c
		}))
	});
}
function y({ entries: c, today: y, nowMinutes: x, nowLabel: S, initialDay: ne, onOpenEntry: re, entryAction: C, hasEarlier: ie, hasLater: w, onLoadEarlier: T, onLoadLater: ae, isLoadingEarlier: E, isLoadingLater: D, earlierError: oe, laterError: se, emptyRuns: O = "hide", emptyRunLabel: k, summarize: ce, dayLabel: le, todayLabel: ue, renderEntry: A, empty: de, earlierLabel: fe, laterLabel: pe, jumpToTodayLabel: me, endEarlierLabel: he, endLaterLabel: j, loadedLabel: M, maxMarks: N = 4, label: P, className: F, ref: I }) {
	let { locale: L } = s(), R = m(() => i(c), [c]), z = m(() => ee(R, O === "collapse" && !!k), [
		R,
		O,
		k
	]), B = z.flatMap((e) => e.kind === "day" ? [e.day] : []), V = z.flatMap((e) => e.kind === "day" ? e.list : []), ge = f(), _e = m(() => {
		let e = new Intl.DateTimeFormat(L, {
			day: "numeric",
			timeZone: "UTC"
		});
		return (t) => e.format(_(t).toDate("UTC"));
	}, [L]), H = h(/* @__PURE__ */ new Map()), U = h(/* @__PURE__ */ new Map()), W = (e) => B.find((t) => t >= e) ?? B.at(-1), G = h(!1);
	p(() => {
		if (G.current || B.length === 0) return;
		let e = W(ne ?? y), n = e ? H.current.get(e) : void 0;
		n && t.bringToTop(n, !1), G.current = !0;
	});
	let K = B[0], q = h(null);
	p(() => {
		let e = q.current;
		if (e && K && K < e.day && e.restore(), e?.day === K) return;
		e?.stop();
		let n = K ? H.current.get(K) : void 0;
		q.current = n && K ? {
			day: K,
			...t.hold(n)
		} : null;
	}, [K]), d(() => () => q.current?.stop(), []);
	let [ve, ye] = g(""), J = h({ count: B.length });
	d(() => {
		let e = J.current, t = B.length - e.count;
		if (M && t > 0 && e.count > 0) {
			let n = e.first !== void 0 && B[0] < e.first ? "earlier" : "later";
			ye(M(t, n));
		}
		J.current = {
			first: B[0],
			last: B.at(-1),
			count: B.length
		};
	}, [B.length]);
	let Y = W(y), [X, be] = g(!0);
	d(() => {
		let e = Y ? H.current.get(Y) : void 0;
		if (e) return t.watchVisible(e, be);
	}, [Y]);
	let [Z, Q] = g(null), $ = V.some((e) => e.id === Z) ? Z : (V.find((e) => e.day >= y) ?? V[0])?.id ?? null, xe = (t) => {
		if (!$ || t.target !== U.current.get($)) return;
		let n = V.findIndex((e) => e.id === $), r = {
			ArrowDown: n + 1,
			ArrowUp: n - 1,
			Home: 0,
			End: V.length - 1
		}[t.key];
		r !== void 0 && V[r] && (t.preventDefault(), Q(V[r].id), e.moveTo(U.current.get(V[r].id) ?? null));
	}, Se = (e, t) => /* @__PURE__ */ u("li", {
		className: "kit-agenda__row",
		"data-past": t || void 0,
		children: [A ? A(e) : /* @__PURE__ */ l(a, {
			entry: e,
			maxMarks: N,
			onOpen: re,
			tabIndex: e.id === $ ? 0 : -1,
			onFocus: () => Q(e.id),
			entryRef: (t) => {
				t ? U.current.set(e.id, t) : U.current.delete(e.id);
			}
		}), C && /* @__PURE__ */ l("div", {
			className: "kit-agenda__action",
			children: C(e)
		})]
	}, e.id), Ce = (e, t) => {
		let n = e === y, r = `${ge}-${e}`, i = n && x !== void 0 ? t.findIndex((e) => e.minutes >= x) : -1, a = n && x !== void 0 ? i === -1 ? t.length : i : -1, o = (t, r) => e < y || n && a >= 0 && r < a;
		return /* @__PURE__ */ u("section", {
			ref: (t) => {
				t ? H.current.set(e, t) : H.current.delete(e);
			},
			className: "kit-agenda__day",
			"aria-labelledby": r,
			"data-today": n || void 0,
			"data-past": e < y || void 0,
			children: [/* @__PURE__ */ u("div", {
				className: "kit-agenda__band",
				children: [/* @__PURE__ */ l("span", {
					className: "kit-agenda__node",
					"aria-hidden": "true",
					children: _e(e)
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
					now: x,
					nowLabel: S,
					children: Se(e, o(e, t))
				}, e.id)), a === t.length && /* @__PURE__ */ l(b, {
					now: x,
					nowLabel: S
				})]
			})]
		}, e);
	}, we = !X && Y;
	return /* @__PURE__ */ u("section", {
		ref: I,
		"aria-label": P,
		className: n("kit-agenda", F),
		onKeyDown: xe,
		children: [
			/* @__PURE__ */ l(o, {
				elementType: "div",
				"aria-live": "polite",
				children: ve
			}),
			/* @__PURE__ */ l(v, {
				end: "earlier",
				has: ie,
				isLoading: E,
				error: oe,
				onLoad: T,
				label: fe,
				doneLabel: he
			}),
			z.length === 0 && !E && !D ? /* @__PURE__ */ l("div", {
				className: "kit-agenda__empty",
				children: de
			}) : z.map((e) => e.kind === "day" ? Ce(e.day, e.list) : /* @__PURE__ */ l("p", {
				className: "kit-agenda__run",
				children: /* @__PURE__ */ l("span", {
					className: "kit-agenda__run-label",
					children: k(e.from, e.to)
				})
			}, `run-${e.from}`)),
			/* @__PURE__ */ l(v, {
				end: "later",
				has: w,
				isLoading: D,
				error: se,
				onLoad: ae,
				label: pe,
				doneLabel: j
			}),
			we && /* @__PURE__ */ l("div", {
				className: "kit-agenda__jump",
				children: /* @__PURE__ */ l(r, {
					variant: "tonal",
					onPress: () => {
						let e = H.current.get(Y);
						e && t.bringToTop(e, !0);
					},
					children: me
				})
			})
		]
	});
}
function b({ now: e, nowLabel: t }) {
	return /* @__PURE__ */ l("li", {
		className: "kit-agenda__now",
		children: /* @__PURE__ */ l("span", {
			className: "kit-agenda__now-label",
			children: t ? t(e) : ""
		})
	});
}
function te({ showNow: e, now: t, nowLabel: n, children: r }) {
	return /* @__PURE__ */ u(c, { children: [e && t !== void 0 && /* @__PURE__ */ l(b, {
		now: t,
		nowLabel: n
	}), r] });
}
export { y as Agenda };
