"use client";
import { browserFloatingCover as e, browserFocus as t, browserListScroll as n } from "../../adapters/index.js";
import { iconPath as r } from "../../icons.js";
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
function w({ entries: a, today: d, nowMinutes: x, nowLabel: S, initialDay: w, onOpenEntry: ne, entryAction: E, hasEarlier: re, hasLater: ie, onLoadEarlier: ae, onLoadLater: oe, isLoadingEarlier: D, isLoadingLater: O, earlierError: se, laterError: ce, emptyRuns: k = "hide", coveredDays: A, autoLoad: j, emptyRunLabel: M, summarize: le, dayLabel: ue, todayLabel: de, renderEntry: N, empty: fe, earlierLabel: pe, laterLabel: me, jumpToTodayLabel: he, endEarlierLabel: ge, endLaterLabel: _e, loadedLabel: P, maxMarks: F = 4, label: ve, className: ye, ref: be }) {
	let { locale: I } = u(), L = _(() => s(a), [a]), R = _(() => ee(L, k === "collapse" && !!M, A), [
		L,
		k,
		M,
		A
	]), z = R.flatMap((e) => e.kind === "day" ? [e.day] : []), B = R.flatMap((e) => e.kind === "day" ? e.list : []), xe = h(), Se = _(() => {
		let e = new Intl.DateTimeFormat(I, {
			day: "numeric",
			timeZone: "UTC"
		});
		return (t) => e.format(b(t).toDate("UTC"));
	}, [I]), V = v(/* @__PURE__ */ new Map()), H = v(/* @__PURE__ */ new Map()), U = (e) => z.find((t) => t >= e) ?? z.at(-1), W = v(!1);
	g(() => {
		if (W.current || z.length === 0) return;
		let e = U(w ?? d), t = e ? V.current.get(e) : void 0;
		t && n.bringToTop(t, !1), W.current = !0;
	});
	let G = z[0], K = v(null);
	g(() => {
		let e = K.current;
		if (e && G && G < e.day && e.restore(), e?.day === G) return;
		e?.stop();
		let t = G ? V.current.get(G) : void 0;
		K.current = t && G ? {
			day: G,
			...n.hold(t)
		} : null;
	}, [G]), m(() => () => K.current?.stop(), []);
	let [Ce, we] = y(""), q = v({ count: z.length });
	m(() => {
		let e = q.current, t = z.length - e.count;
		if (P && t > 0 && e.count > 0) {
			let n = e.first !== void 0 && z[0] < e.first ? "earlier" : "later";
			we(P(t, n));
		}
		q.current = {
			first: z[0],
			last: z.at(-1),
			count: z.length
		};
	}, [z.length]);
	let J = U(d), [Y, Te] = y(!0);
	m(() => {
		let e = J ? V.current.get(J) : void 0;
		if (e) return n.watchVisible(e, Te);
	}, [J]);
	let [X, Z] = y(null), Q = B.some((e) => e.id === X) ? X : (B.find((e) => e.day >= d) ?? B[0])?.id ?? null, Ee = (e) => {
		if (!Q || e.target !== H.current.get(Q)) return;
		let n = B.findIndex((e) => e.id === Q), r = {
			ArrowDown: n + 1,
			ArrowUp: n - 1,
			Home: 0,
			End: B.length - 1
		}[e.key];
		r !== void 0 && B[r] && (e.preventDefault(), Z(B[r].id), t.moveTo(H.current.get(B[r].id) ?? null));
	}, De = (e, t) => /* @__PURE__ */ p("li", {
		className: "kit-agenda__row",
		"data-past": t || void 0,
		children: [N ? N(e) : /* @__PURE__ */ f(c, {
			entry: e,
			maxMarks: F,
			onOpen: ne,
			tabIndex: e.id === Q ? 0 : -1,
			onFocus: () => Z(e.id),
			entryRef: (t) => {
				t ? H.current.set(e.id, t) : H.current.delete(e.id);
			}
		}), E && /* @__PURE__ */ f("div", {
			className: "kit-agenda__action",
			children: E(e)
		})]
	}, e.id), Oe = (e, t) => {
		let n = e === d, r = `${xe}-${e}`, i = n && x !== void 0 ? t.findIndex((e) => e.minutes >= x) : -1, a = n && x !== void 0 ? i === -1 ? t.length : i : -1, o = (t, r) => e < d || n && a >= 0 && r < a;
		return /* @__PURE__ */ p("section", {
			ref: (t) => {
				t ? V.current.set(e, t) : V.current.delete(e);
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
					children: De(e, o(e, t))
				}, e.id)), a === t.length && /* @__PURE__ */ f(T, {
					now: x,
					nowLabel: S
				})]
			})]
		}, e);
	}, ke = !Y && J, $ = v(null);
	return /* @__PURE__ */ p("section", {
		ref: be,
		"aria-label": ve,
		className: i("kit-agenda", ye),
		onKeyDown: Ee,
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
				auto: j?.earlier ?? !0,
				isLoading: D,
				error: se,
				onLoad: ae,
				label: pe,
				doneLabel: ge
			}),
			R.length === 0 && !D && !O ? /* @__PURE__ */ f("div", {
				className: "kit-agenda__empty",
				children: fe
			}) : R.map((e) => e.kind === "day" ? Oe(e.day, e.list) : /* @__PURE__ */ f("p", {
				className: "kit-agenda__run",
				children: /* @__PURE__ */ f("span", {
					className: "kit-agenda__run-label",
					children: M(e.from, e.to)
				})
			}, `run-${e.from}`)),
			/* @__PURE__ */ f(C, {
				end: "later",
				has: ie,
				auto: j?.later ?? !0,
				isLoading: O,
				error: ce,
				onLoad: oe,
				label: me,
				doneLabel: _e
			}),
			ke && /* @__PURE__ */ f("div", {
				ref: $,
				className: "kit-agenda__jump",
				children: /* @__PURE__ */ f(o, {
					variant: "tonal",
					label: he,
					icon: /* @__PURE__ */ f("svg", {
						viewBox: "0 -960 960 960",
						fill: "currentColor",
						children: /* @__PURE__ */ f("path", { d: r("today") })
					}),
					onPress: () => {
						let e = V.current.get(J);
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
