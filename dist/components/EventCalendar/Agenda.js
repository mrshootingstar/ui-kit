"use client";
import { browserFloatingCover as e, browserFocus as t, browserListScroll as n, browserScrollStart as r } from "../../adapters/index.js";
import "../../icons.js";
import { cx as i } from "../../internal/cx.js";
import { Button as a } from "../Button/Button.js";
import { IconButton as o } from "../IconButton/IconButton.js";
import { byDay as s } from "./days.js";
import { DefaultEntry as c } from "./Entry.js";
import { VisuallyHidden as l, useLocale as u } from "react-aria-components";
import { Fragment as d, jsx as f, jsxs as p } from "react/jsx-runtime";
import { useEffect as m, useId as h, useLayoutEffect as g, useMemo as _, useRef as v, useState as y } from "react";
import { parseDate as b } from "@internationalized/date";
// src/components/EventCalendar/Agenda.tsx
function x(e, t, n) {
	let r = [], i = null, a = "";
	for (let o = b(e).add({ days: 1 }); o.compare(b(t)) < 0; o = o.add({ days: 1 })) {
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
var S = () => !0;
function ee(e, t, n = S) {
	let r = [...e.keys()].sort(), i = [];
	return r.forEach((a, o) => {
		let s = r[o - 1];
		t && s && i.push(...x(s, a, n)), i.push({
			kind: "day",
			day: a,
			list: e.get(a)
		});
	}), i;
}
function C({ end: e, has: t, auto: r, isLoading: i, error: o, onLoad: s, label: c, doneLabel: l }) {
	let u = v(null), d = r && t && !i && !o && s, h = v(s);
	return g(() => {
		h.current = s;
	}), m(() => {
		let e = u.current;
		if (e && d) return n.watchVisible(e, (e) => {
			e && h.current?.();
		});
	}, [d]), /* @__PURE__ */ f("div", {
		ref: u,
		className: "kit-agenda__end",
		"data-end": e,
		children: i ? /* @__PURE__ */ p("div", {
			className: "kit-agenda__skeletons",
			"aria-hidden": "true",
			children: [
				/* @__PURE__ */ f("span", { className: "kit-agenda__skeleton" }),
				/* @__PURE__ */ f("span", { className: "kit-agenda__skeleton" }),
				/* @__PURE__ */ f("span", { className: "kit-agenda__skeleton" })
			]
		}) : o || (t ? /* @__PURE__ */ f(a, {
			variant: "text",
			onPress: s,
			children: c
		}) : l && /* @__PURE__ */ f("p", {
			className: "kit-agenda__end-label",
			children: l
		}))
	});
}
function w({ entries: a, today: d, nowMinutes: x, nowLabel: S, initialDay: w, initialScroll: E = "auto", onOpenEntry: ne, entryAction: D, hasEarlier: re, hasLater: ie, onLoadEarlier: ae, onLoadLater: oe, isLoadingEarlier: O, isLoadingLater: k, earlierError: se, laterError: ce, emptyRuns: A = "hide", coveredDays: j, autoLoad: M, emptyRunLabel: N, summarize: le, dayLabel: ue, todayLabel: de, renderEntry: P, empty: fe, earlierLabel: pe, laterLabel: me, jumpToTodayLabel: he, endEarlierLabel: F, endLaterLabel: ge, loadedLabel: I, maxMarks: _e = 4, label: ve, className: ye, ref: be }) {
	let { locale: L } = u(), R = _(() => s(a), [a]), z = _(() => ee(R, A === "collapse" && !!N, j), [
		R,
		A,
		N,
		j
	]), B = z.flatMap((e) => e.kind === "day" ? [e.day] : []), V = z.flatMap((e) => e.kind === "day" ? e.list : []), xe = h(), Se = _(() => {
		let e = new Intl.DateTimeFormat(L, {
			day: "numeric",
			timeZone: "UTC"
		});
		return (t) => e.format(b(t).toDate("UTC"));
	}, [L]), H = v(/* @__PURE__ */ new Map()), U = v(/* @__PURE__ */ new Map()), W = (e) => B.find((t) => t >= e) ?? B.at(-1), G = v(!1);
	g(() => {
		if (G.current || B.length === 0) return;
		G.current = !0;
		let e = W(w ?? d), t = e ? H.current.get(e) : void 0;
		t && E !== "none" && (E === "auto" && r.hasScrolled(t) || n.bringToTop(t, !1));
	});
	let K = B[0], q = v(null);
	g(() => {
		let e = q.current;
		if (e && K && K < e.day && e.restore(), e?.day === K) return;
		e?.stop();
		let t = K ? H.current.get(K) : void 0;
		q.current = t && K ? {
			day: K,
			...n.hold(t)
		} : null;
	}, [K]), m(() => () => q.current?.stop(), []);
	let [Ce, we] = y(""), J = v({ count: B.length });
	m(() => {
		let e = J.current, t = B.length - e.count;
		if (I && t > 0 && e.count > 0) {
			let n = e.first !== void 0 && B[0] < e.first ? "earlier" : "later";
			we(I(t, n));
		}
		J.current = {
			first: B[0],
			last: B.at(-1),
			count: B.length
		};
	}, [B.length]);
	let Y = W(d), [Te, Ee] = y(!0);
	m(() => {
		let e = Y ? H.current.get(Y) : void 0;
		if (e) return n.watchVisible(e, Ee);
	}, [Y]);
	let [X, Z] = y(null), Q = V.some((e) => e.id === X) ? X : (V.find((e) => e.day >= d) ?? V[0])?.id ?? null, De = (e) => {
		if (!Q || e.target !== U.current.get(Q)) return;
		let n = V.findIndex((e) => e.id === Q), r = {
			ArrowDown: n + 1,
			ArrowUp: n - 1,
			Home: 0,
			End: V.length - 1
		}[e.key];
		r !== void 0 && V[r] && (e.preventDefault(), Z(V[r].id), t.moveTo(U.current.get(V[r].id) ?? null));
	}, Oe = (e, t) => /* @__PURE__ */ p("li", {
		className: "kit-agenda__row",
		"data-past": t || void 0,
		children: [P ? P(e) : /* @__PURE__ */ f(c, {
			entry: e,
			maxMarks: _e,
			onOpen: ne,
			tabIndex: e.id === Q ? 0 : -1,
			onFocus: () => Z(e.id),
			entryRef: (t) => {
				t ? U.current.set(e.id, t) : U.current.delete(e.id);
			}
		}), D && /* @__PURE__ */ f("div", {
			className: "kit-agenda__action",
			children: D(e)
		})]
	}, e.id), ke = (e, t) => {
		let n = e === d, r = `${xe}-${e}`, i = n && x !== void 0 ? t.findIndex((e) => e.minutes >= x) : -1, a = n && x !== void 0 ? i === -1 ? t.length : i : -1, o = (t, r) => e < d || n && a >= 0 && r < a;
		return /* @__PURE__ */ p("section", {
			ref: (t) => {
				t ? H.current.set(e, t) : H.current.delete(e);
			},
			className: "kit-agenda__day",
			"aria-labelledby": r,
			"data-today": n || void 0,
			"data-past": e < d || void 0,
			children: [/* @__PURE__ */ p("div", {
				className: "kit-agenda__band",
				children: [/* @__PURE__ */ f("span", {
					className: "kit-agenda__node",
					"aria-hidden": "true",
					children: Se(e)
				}), /* @__PURE__ */ p("h3", {
					id: r,
					className: "kit-agenda__header",
					children: [
						/* @__PURE__ */ f("span", {
							className: "kit-agenda__date",
							children: ue(e)
						}),
						n && /* @__PURE__ */ f("span", {
							className: "kit-agenda__today",
							children: de
						}),
						/* @__PURE__ */ f("span", {
							className: "kit-agenda__count",
							children: le(e, t)
						})
					]
				})]
			}), /* @__PURE__ */ p("ul", {
				className: "kit-agenda__rows",
				children: [t.map((e, t) => /* @__PURE__ */ f(te, {
					showNow: t === a,
					now: x,
					nowLabel: S,
					children: Oe(e, o(e, t))
				}, e.id)), a === t.length && /* @__PURE__ */ f(T, {
					now: x,
					nowLabel: S
				})]
			})]
		}, e);
	}, Ae = !Te && Y, $ = v(null);
	return /* @__PURE__ */ p("section", {
		ref: be,
		"aria-label": ve,
		className: i("kit-agenda", ye),
		onKeyDown: De,
		onFocus: (t) => {
			let n = $.current;
			n && e.keepClear(t.target, n);
		},
		children: [
			/* @__PURE__ */ f(l, {
				elementType: "div",
				"aria-live": "polite",
				children: Ce
			}),
			/* @__PURE__ */ f(C, {
				end: "earlier",
				has: re,
				auto: M?.earlier ?? !0,
				isLoading: O,
				error: se,
				onLoad: ae,
				label: pe,
				doneLabel: F
			}),
			z.length === 0 && !O && !k ? /* @__PURE__ */ f("div", {
				className: "kit-agenda__empty",
				children: fe
			}) : z.map((e) => e.kind === "day" ? ke(e.day, e.list) : /* @__PURE__ */ f("p", {
				className: "kit-agenda__run",
				children: /* @__PURE__ */ f("span", {
					className: "kit-agenda__run-label",
					children: N(e.from, e.to)
				})
			}, `run-${e.from}`)),
			/* @__PURE__ */ f(C, {
				end: "later",
				has: ie,
				auto: M?.later ?? !0,
				isLoading: k,
				error: ce,
				onLoad: oe,
				label: me,
				doneLabel: ge
			}),
			Ae && /* @__PURE__ */ f("div", {
				ref: $,
				className: "kit-agenda__jump",
				children: /* @__PURE__ */ f(o, {
					variant: "tonal",
					label: he,
					icon: /* @__PURE__ */ f("svg", {
						viewBox: "0 -960 960 960",
						fill: "currentColor",
						children: /* @__PURE__ */ f("path", { d: "M284-338.18q-28-28.19-28-69Q256-448 284.18-476q28.19-28 69-28Q394-504 422-475.82q28 28.19 28 69Q450-366 421.82-338q-28.19 28-69 28Q312-310 284-338.18ZM180-80q-24 0-42-18t-18-42v-620q0-24 18-42t42-18h65v-60h65v60h340v-60h65v60h65q24 0 42 18t18 42v620q0 24-18 42t-42 18H180Zm0-60h600v-430H180v430Zm0-490h600v-130H180v130Zm0 0v-130 130Z" })
					}),
					onPress: () => {
						let e = H.current.get(Y);
						e && n.bringToTop(e, !0);
					}
				})
			})
		]
	});
}
function T({ now: e, nowLabel: t }) {
	return /* @__PURE__ */ f("li", {
		className: "kit-agenda__now",
		children: /* @__PURE__ */ f("span", {
			className: "kit-agenda__now-label",
			children: t ? t(e) : ""
		})
	});
}
function te({ showNow: e, now: t, nowLabel: n, children: r }) {
	return /* @__PURE__ */ p(d, { children: [e && t !== void 0 && /* @__PURE__ */ f(T, {
		now: t,
		nowLabel: n
	}), r] });
}
export { w as Agenda };
