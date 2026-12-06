"use client";
import { browserFloatingCover as e, browserFocus as t, browserListScroll as n } from "../../adapters/index.js";
import { iconPath as r } from "../../icons.js";
import { cx as i } from "../../internal/cx.js";
import { Button as a } from "../Button/Button.js";
import { byDay as o } from "./days.js";
import { DefaultEntry as s } from "./Entry.js";
import { VisuallyHidden as c, useLocale as l } from "react-aria-components";
import { Fragment as u, jsx as d, jsxs as f } from "react/jsx-runtime";
import { useEffect as p, useId as m, useLayoutEffect as h, useMemo as g, useRef as _, useState as v } from "react";
import { parseDate as y } from "@internationalized/date";
// src/components/EventCalendar/Agenda.tsx
function b(e, t, n) {
	let r = [], i = null, a = "";
	for (let o = y(e).add({ days: 1 }); o.compare(y(t)) < 0; o = o.add({ days: 1 })) {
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
var x = () => !0;
function ee(e, t, n = x) {
	let r = [...e.keys()].sort(), i = [];
	return r.forEach((a, o) => {
		let s = r[o - 1];
		t && s && i.push(...b(s, a, n)), i.push({
			kind: "day",
			day: a,
			list: e.get(a)
		});
	}), i;
}
function S({ end: e, has: t, auto: r, isLoading: i, error: o, onLoad: s, label: c, doneLabel: l }) {
	let u = _(null), m = r && t && !i && !o && s, g = _(s);
	return h(() => {
		g.current = s;
	}), p(() => {
		let e = u.current;
		if (e && m) return n.watchVisible(e, (e) => {
			e && g.current?.();
		});
	}, [m]), /* @__PURE__ */ d("div", {
		ref: u,
		className: "kit-agenda__end",
		"data-end": e,
		children: i ? /* @__PURE__ */ f("div", {
			className: "kit-agenda__skeletons",
			"aria-hidden": "true",
			children: [
				/* @__PURE__ */ d("span", { className: "kit-agenda__skeleton" }),
				/* @__PURE__ */ d("span", { className: "kit-agenda__skeleton" }),
				/* @__PURE__ */ d("span", { className: "kit-agenda__skeleton" })
			]
		}) : o || (t ? /* @__PURE__ */ d(a, {
			variant: "text",
			onPress: s,
			children: c
		}) : l && /* @__PURE__ */ d("p", {
			className: "kit-agenda__end-label",
			children: l
		}))
	});
}
function C({ entries: u, today: b, nowMinutes: x, nowLabel: C, initialDay: ne, onOpenEntry: re, entryAction: T, hasEarlier: ie, hasLater: ae, onLoadEarlier: oe, onLoadLater: E, isLoadingEarlier: D, isLoadingLater: O, earlierError: se, laterError: ce, emptyRuns: k = "hide", coveredDays: A, autoLoad: j, emptyRunLabel: M, summarize: le, dayLabel: ue, todayLabel: de, renderEntry: N, empty: fe, earlierLabel: pe, laterLabel: me, jumpToTodayLabel: he, endEarlierLabel: ge, endLaterLabel: _e, loadedLabel: P, maxMarks: F = 4, label: ve, className: ye, ref: be }) {
	let { locale: I } = l(), L = g(() => o(u), [u]), R = g(() => ee(L, k === "collapse" && !!M, A), [
		L,
		k,
		M,
		A
	]), z = R.flatMap((e) => e.kind === "day" ? [e.day] : []), B = R.flatMap((e) => e.kind === "day" ? e.list : []), xe = m(), Se = g(() => {
		let e = new Intl.DateTimeFormat(I, {
			day: "numeric",
			timeZone: "UTC"
		});
		return (t) => e.format(y(t).toDate("UTC"));
	}, [I]), V = _(/* @__PURE__ */ new Map()), H = _(/* @__PURE__ */ new Map()), U = (e) => z.find((t) => t >= e) ?? z.at(-1), W = _(!1);
	h(() => {
		if (W.current || z.length === 0) return;
		let e = U(ne ?? b), t = e ? V.current.get(e) : void 0;
		t && n.bringToTop(t, !1), W.current = !0;
	});
	let G = z[0], K = _(null);
	h(() => {
		let e = K.current;
		if (e && G && G < e.day && e.restore(), e?.day === G) return;
		e?.stop();
		let t = G ? V.current.get(G) : void 0;
		K.current = t && G ? {
			day: G,
			...n.hold(t)
		} : null;
	}, [G]), p(() => () => K.current?.stop(), []);
	let [Ce, we] = v(""), q = _({ count: z.length });
	p(() => {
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
	let J = U(b), [Y, Te] = v(!0);
	p(() => {
		let e = J ? V.current.get(J) : void 0;
		if (e) return n.watchVisible(e, Te);
	}, [J]);
	let [X, Z] = v(null), Q = B.some((e) => e.id === X) ? X : (B.find((e) => e.day >= b) ?? B[0])?.id ?? null, Ee = (e) => {
		if (!Q || e.target !== H.current.get(Q)) return;
		let n = B.findIndex((e) => e.id === Q), r = {
			ArrowDown: n + 1,
			ArrowUp: n - 1,
			Home: 0,
			End: B.length - 1
		}[e.key];
		r !== void 0 && B[r] && (e.preventDefault(), Z(B[r].id), t.moveTo(H.current.get(B[r].id) ?? null));
	}, De = (e, t) => /* @__PURE__ */ f("li", {
		className: "kit-agenda__row",
		"data-past": t || void 0,
		children: [N ? N(e) : /* @__PURE__ */ d(s, {
			entry: e,
			maxMarks: F,
			onOpen: re,
			tabIndex: e.id === Q ? 0 : -1,
			onFocus: () => Z(e.id),
			entryRef: (t) => {
				t ? H.current.set(e.id, t) : H.current.delete(e.id);
			}
		}), T && /* @__PURE__ */ d("div", {
			className: "kit-agenda__action",
			children: T(e)
		})]
	}, e.id), Oe = (e, t) => {
		let n = e === b, r = `${xe}-${e}`, i = n && x !== void 0 ? t.findIndex((e) => e.minutes >= x) : -1, a = n && x !== void 0 ? i === -1 ? t.length : i : -1, o = (t, r) => e < b || n && a >= 0 && r < a;
		return /* @__PURE__ */ f("section", {
			ref: (t) => {
				t ? V.current.set(e, t) : V.current.delete(e);
			},
			className: "kit-agenda__day",
			"aria-labelledby": r,
			"data-today": n || void 0,
			"data-past": e < b || void 0,
			children: [/* @__PURE__ */ f("div", {
				className: "kit-agenda__band",
				children: [/* @__PURE__ */ d("span", {
					className: "kit-agenda__node",
					"aria-hidden": "true",
					children: Se(e)
				}), /* @__PURE__ */ f("h3", {
					id: r,
					className: "kit-agenda__header",
					children: [
						/* @__PURE__ */ d("span", {
							className: "kit-agenda__date",
							children: ue(e)
						}),
						n && /* @__PURE__ */ d("span", {
							className: "kit-agenda__today",
							children: de
						}),
						/* @__PURE__ */ d("span", {
							className: "kit-agenda__count",
							children: le(e, t)
						})
					]
				})]
			}), /* @__PURE__ */ f("ul", {
				className: "kit-agenda__rows",
				children: [t.map((e, t) => /* @__PURE__ */ d(te, {
					showNow: t === a,
					now: x,
					nowLabel: C,
					children: De(e, o(e, t))
				}, e.id)), a === t.length && /* @__PURE__ */ d(w, {
					now: x,
					nowLabel: C
				})]
			})]
		}, e);
	}, ke = !Y && J, $ = _(null);
	return /* @__PURE__ */ f("section", {
		ref: be,
		"aria-label": ve,
		className: i("kit-agenda", ye),
		onKeyDown: Ee,
		onFocus: (t) => {
			let n = $.current;
			n && e.keepClear(t.target, n);
		},
		children: [
			/* @__PURE__ */ d(c, {
				elementType: "div",
				"aria-live": "polite",
				children: Ce
			}),
			/* @__PURE__ */ d(S, {
				end: "earlier",
				has: ie,
				auto: j?.earlier ?? !0,
				isLoading: D,
				error: se,
				onLoad: oe,
				label: pe,
				doneLabel: ge
			}),
			R.length === 0 && !D && !O ? /* @__PURE__ */ d("div", {
				className: "kit-agenda__empty",
				children: fe
			}) : R.map((e) => e.kind === "day" ? Oe(e.day, e.list) : /* @__PURE__ */ d("p", {
				className: "kit-agenda__run",
				children: /* @__PURE__ */ d("span", {
					className: "kit-agenda__run-label",
					children: M(e.from, e.to)
				})
			}, `run-${e.from}`)),
			/* @__PURE__ */ d(S, {
				end: "later",
				has: ae,
				auto: j?.later ?? !0,
				isLoading: O,
				error: ce,
				onLoad: E,
				label: me,
				doneLabel: _e
			}),
			ke && /* @__PURE__ */ d("div", {
				ref: $,
				className: "kit-agenda__jump",
				children: /* @__PURE__ */ d(a, {
					variant: "tonal",
					iconStart: /* @__PURE__ */ d("svg", {
						viewBox: "0 -960 960 960",
						fill: "currentColor",
						children: /* @__PURE__ */ d("path", { d: r("today") })
					}),
					onPress: () => {
						let e = V.current.get(J);
						e && n.bringToTop(e, !0);
					},
					children: /* @__PURE__ */ d("span", {
						className: "kit-agenda__jump-label",
						children: he
					})
				})
			})
		]
	});
}
function w({ now: e, nowLabel: t }) {
	return /* @__PURE__ */ d("li", {
		className: "kit-agenda__now",
		children: /* @__PURE__ */ d("span", {
			className: "kit-agenda__now-label",
			children: t ? t(e) : ""
		})
	});
}
function te({ showNow: e, now: t, nowLabel: n, children: r }) {
	return /* @__PURE__ */ f(u, { children: [e && t !== void 0 && /* @__PURE__ */ d(w, {
		now: t,
		nowLabel: n
	}), r] });
}
export { C as Agenda };
