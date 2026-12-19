"use client";
import { browserFloatingCover as e, browserFocus as t, browserListScroll as n, browserScrollStart as r } from "../../adapters/index.js";
import { iconPath as i } from "../../icons.js";
import { cx as a } from "../../internal/cx.js";
import { Button as o } from "../Button/Button.js";
import { IconButton as s } from "../IconButton/IconButton.js";
import { byDay as c } from "./days.js";
import { DefaultEntry as l } from "./Entry.js";
import { VisuallyHidden as u, useLocale as d } from "react-aria-components";
import { Fragment as f, jsx as p, jsxs as m } from "react/jsx-runtime";
import { useEffect as h, useId as ee, useLayoutEffect as g, useMemo as _, useRef as v, useState as y } from "react";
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
function te(e, t, n = S) {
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
function C({ end: e, has: t, auto: r, isLoading: i, error: a, onLoad: s, label: c, doneLabel: l }) {
	let u = v(null), d = r && t && !i && !a && s, f = v(s);
	return g(() => {
		f.current = s;
	}), h(() => {
		let e = u.current;
		if (e && d) return n.watchVisible(e, (e) => {
			e && f.current?.();
		});
	}, [d]), /* @__PURE__ */ p("div", {
		ref: u,
		className: "kit-agenda__end",
		"data-end": e,
		children: i ? /* @__PURE__ */ m("div", {
			className: "kit-agenda__skeletons",
			"aria-hidden": "true",
			children: [
				/* @__PURE__ */ p("span", { className: "kit-agenda__skeleton" }),
				/* @__PURE__ */ p("span", { className: "kit-agenda__skeleton" }),
				/* @__PURE__ */ p("span", { className: "kit-agenda__skeleton" })
			]
		}) : a || (t ? /* @__PURE__ */ p(o, {
			variant: "text",
			onPress: s,
			children: c
		}) : l && /* @__PURE__ */ p("p", {
			className: "kit-agenda__end-label",
			children: l
		}))
	});
}
function w({ entries: o, today: f, nowMinutes: x, nowLabel: S, initialDay: w, initialScroll: E = "auto", onOpenEntry: re, entryAction: D, hasEarlier: ie, hasLater: ae, onLoadEarlier: oe, onLoadLater: se, isLoadingEarlier: O, isLoadingLater: k, earlierError: ce, laterError: le, emptyRuns: A = "hide", coveredDays: j, autoLoad: M, emptyRunLabel: N, summarize: ue, dayLabel: de, todayLabel: fe, renderEntry: P, empty: pe, earlierLabel: me, laterLabel: he, jumpToTodayLabel: ge, endEarlierLabel: _e, endLaterLabel: ve, loadedLabel: F, maxMarks: ye = 4, label: be, className: I, ref: xe }) {
	let { locale: L } = d(), R = _(() => c(o), [o]), z = _(() => te(R, A === "collapse" && !!N, j), [
		R,
		A,
		N,
		j
	]), B = z.flatMap((e) => e.kind === "day" ? [e.day] : []), V = z.flatMap((e) => e.kind === "day" ? e.list : []), Se = ee(), Ce = _(() => {
		let e = new Intl.DateTimeFormat(L, {
			day: "numeric",
			timeZone: "UTC"
		});
		return (t) => e.format(b(t).toDate("UTC"));
	}, [L]), H = v(/* @__PURE__ */ new Map()), U = v(/* @__PURE__ */ new Map()), W = (e) => B.find((t) => t >= e) ?? B.at(-1), G = v(!1);
	g(() => {
		if (G.current || B.length === 0) return;
		G.current = !0;
		let e = W(w ?? f), t = e ? H.current.get(e) : void 0;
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
	}, [K]), h(() => () => q.current?.stop(), []);
	let [we, Te] = y(""), J = v({ count: B.length });
	h(() => {
		let e = J.current, t = B.length - e.count;
		if (F && t > 0 && e.count > 0) {
			let n = e.first !== void 0 && B[0] < e.first ? "earlier" : "later";
			Te(F(t, n));
		}
		J.current = {
			first: B[0],
			last: B.at(-1),
			count: B.length
		};
	}, [B.length]);
	let Y = W(f), [Ee, De] = y(!0);
	h(() => {
		let e = Y ? H.current.get(Y) : void 0;
		if (e) return n.watchVisible(e, De);
	}, [Y]);
	let [X, Z] = y(null), Q = V.some((e) => e.id === X) ? X : (V.find((e) => e.day >= f) ?? V[0])?.id ?? null, Oe = (e) => {
		if (!Q || e.target !== U.current.get(Q)) return;
		let n = V.findIndex((e) => e.id === Q), r = {
			ArrowDown: n + 1,
			ArrowUp: n - 1,
			Home: 0,
			End: V.length - 1
		}[e.key];
		r !== void 0 && V[r] && (e.preventDefault(), Z(V[r].id), t.moveTo(U.current.get(V[r].id) ?? null));
	}, ke = (e, t) => /* @__PURE__ */ m("li", {
		className: "kit-agenda__row",
		"data-past": t || void 0,
		children: [P ? P(e) : /* @__PURE__ */ p(l, {
			entry: e,
			maxMarks: ye,
			onOpen: re,
			tabIndex: e.id === Q ? 0 : -1,
			onFocus: () => Z(e.id),
			entryRef: (t) => {
				t ? U.current.set(e.id, t) : U.current.delete(e.id);
			}
		}), D && /* @__PURE__ */ p("div", {
			className: "kit-agenda__action",
			children: D(e)
		})]
	}, e.id), Ae = (e, t) => {
		let n = e === f, r = `${Se}-${e}`, i = n && x !== void 0 ? t.findIndex((e) => e.minutes >= x) : -1, a = n && x !== void 0 ? i === -1 ? t.length : i : -1, o = (t, r) => e < f || n && a >= 0 && r < a;
		return /* @__PURE__ */ m("section", {
			ref: (t) => {
				t ? H.current.set(e, t) : H.current.delete(e);
			},
			className: "kit-agenda__day",
			"aria-labelledby": r,
			"data-today": n || void 0,
			"data-past": e < f || void 0,
			children: [/* @__PURE__ */ m("div", {
				className: "kit-agenda__band",
				children: [/* @__PURE__ */ p("span", {
					className: "kit-agenda__node",
					"aria-hidden": "true",
					children: Ce(e)
				}), /* @__PURE__ */ m("h3", {
					id: r,
					className: "kit-agenda__header",
					children: [
						/* @__PURE__ */ p("span", {
							className: "kit-agenda__date",
							children: de(e)
						}),
						n && /* @__PURE__ */ p("span", {
							className: "kit-agenda__today",
							children: fe
						}),
						/* @__PURE__ */ p("span", {
							className: "kit-agenda__count",
							children: ue(e, t)
						})
					]
				})]
			}), /* @__PURE__ */ m("ul", {
				className: "kit-agenda__rows",
				children: [t.map((e, t) => /* @__PURE__ */ p(ne, {
					showNow: t === a,
					now: x,
					nowLabel: S,
					children: ke(e, o(e, t))
				}, e.id)), a === t.length && /* @__PURE__ */ p(T, {
					now: x,
					nowLabel: S
				})]
			})]
		}, e);
	}, je = !Ee && Y, $ = v(null);
	return /* @__PURE__ */ m("section", {
		ref: xe,
		"aria-label": be,
		className: a("kit-agenda", I),
		onKeyDown: Oe,
		onFocus: (t) => {
			let n = $.current;
			n && e.keepClear(t.target, n);
		},
		children: [
			/* @__PURE__ */ p(u, {
				elementType: "div",
				"aria-live": "polite",
				children: we
			}),
			/* @__PURE__ */ p(C, {
				end: "earlier",
				has: ie,
				auto: M?.earlier ?? !0,
				isLoading: O,
				error: ce,
				onLoad: oe,
				label: me,
				doneLabel: _e
			}),
			z.length === 0 && !O && !k ? /* @__PURE__ */ p("div", {
				className: "kit-agenda__empty",
				children: pe
			}) : z.map((e) => e.kind === "day" ? Ae(e.day, e.list) : /* @__PURE__ */ p("p", {
				className: "kit-agenda__run",
				children: /* @__PURE__ */ p("span", {
					className: "kit-agenda__run-label",
					children: N(e.from, e.to)
				})
			}, `run-${e.from}`)),
			/* @__PURE__ */ p(C, {
				end: "later",
				has: ae,
				auto: M?.later ?? !0,
				isLoading: k,
				error: le,
				onLoad: se,
				label: he,
				doneLabel: ve
			}),
			je && /* @__PURE__ */ p("div", {
				ref: $,
				className: "kit-agenda__jump",
				children: /* @__PURE__ */ p(s, {
					variant: "tonal",
					label: ge,
					icon: /* @__PURE__ */ p("svg", {
						viewBox: "0 -960 960 960",
						fill: "currentColor",
						children: /* @__PURE__ */ p("path", { d: i("today") })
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
	return /* @__PURE__ */ p("li", {
		className: "kit-agenda__now",
		children: /* @__PURE__ */ p("span", {
			className: "kit-agenda__now-label",
			children: t ? t(e) : ""
		})
	});
}
function ne({ showNow: e, now: t, nowLabel: n, children: r }) {
	return /* @__PURE__ */ m(f, { children: [e && t !== void 0 && /* @__PURE__ */ p(T, {
		now: t,
		nowLabel: n
	}), r] });
}
export { w as Agenda };
