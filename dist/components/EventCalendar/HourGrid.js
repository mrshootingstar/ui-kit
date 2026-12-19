"use client";
import { iconPath as e, iconViewBox as t } from "../../icons.js";
import { isDayKey as n } from "./days.js";
import { DefaultEntry as r } from "./Entry.js";
import { dateTimeParts as i, movedPlace as a, nextMove as o, nowOffset as s, placeEntries as c, slotDateTime as l, slotIndex as u, slotKey as d, slotStarts as f } from "./hours.js";
import { Button as p, VisuallyHidden as m, isTextDropItem as h, useDrag as g, useDrop as _, useLocale as ee } from "react-aria-components";
import { Fragment as te, jsx as v, jsxs as y } from "react/jsx-runtime";
import { useEffect as ne, useId as re, useMemo as b, useRef as x, useState as ie } from "react";
import { parseDate as S, parseDateTime as C } from "@internationalized/date";
// src/components/EventCalendar/HourGrid.tsx
var w = "application/x-kit-event-calendar-entry", T = [], E = (e) => `${e.day}/${e.row}`, D = (e, t) => {
	let n = new Intl.DateTimeFormat(e, {
		...t,
		timeZone: "UTC"
	});
	return (e) => n.format(S(e).toDate("UTC"));
}, ae = (e, t) => {
	let n = new Intl.DateTimeFormat(e, {
		...t,
		timeZone: "UTC"
	});
	return (e) => n.format(C(e).toDate("UTC"));
}, O = /* @__PURE__ */ v("svg", {
	className: "kit-event-calendar__move-glyph",
	viewBox: t,
	fill: "currentColor",
	"aria-hidden": "true",
	children: /* @__PURE__ */ v("path", { d: e("drag_indicator") })
});
function oe({ entry: e, movable: t, isMoving: n, tabbable: i, maxMarks: a, onOpenEntry: o, renderEntry: s, moveLabel: c, onStartMove: l, moveButtonRef: u }) {
	let { dragProps: d, isDragging: f } = g({
		hasDragButton: !0,
		isDisabled: !t,
		getItems: () => [{
			[w]: e.id,
			"text/plain": e.title
		}],
		getAllowedDropOperations: () => ["move"]
	});
	return /* @__PURE__ */ y("li", {
		...d,
		className: "kit-event-calendar__entry",
		"data-moving": n || f || void 0,
		children: [s ? s(e) : /* @__PURE__ */ v(r, {
			entry: e,
			maxMarks: a,
			onOpen: o,
			tabIndex: i ? 0 : -1
		}), t && /* @__PURE__ */ v(p, {
			ref: u,
			className: "kit-event-calendar__move",
			"aria-label": c?.(e) ?? e.title,
			excludeFromTabOrder: !i,
			onPress: l,
			children: O
		})]
	});
}
function se({ dateTime: e, name: t, isToday: n, isHour: r, focusable: i, tabbable: a, isMoveTarget: o, acceptsDrops: s, describedBy: c, onPress: l, onFocus: u, onDropEntry: d, targetRef: f, children: m }) {
	let g = x(null), { dropProps: ee, isDropTarget: te } = _({
		ref: g,
		isDisabled: !s,
		getDropOperation: (e) => e.has(w) ? "move" : "cancel",
		onDrop: async (t) => {
			let n = t.items.find((e) => h(e) && e.types.has(w));
			n && h(n) && d(await n.getText(w), e);
		}
	});
	return /* @__PURE__ */ y("div", {
		...ee,
		ref: g,
		role: "gridcell",
		className: "kit-event-calendar__slot",
		"data-today": n || void 0,
		"data-hour": r || void 0,
		"data-drop-target": te || o || void 0,
		children: [i && /* @__PURE__ */ v(p, {
			ref: f,
			className: "kit-event-calendar__slot-target",
			"aria-label": t,
			"aria-describedby": c,
			excludeFromTabOrder: !a,
			onFocus: u,
			onPress: l
		}), m]
	});
}
function ce({ days: e, entries: t, today: r, selected: h, startHour: g, endHour: _, slotMinutes: S, scrollToHour: C, nowMinutes: w, nowLabel: O, allDayLabel: ce, onSlot: le, emptySlotLabel: ue, onMoveEntry: k, canMove: de, moveLabel: fe, moveHint: A, onAnchorChange: pe, onSelect: me, onOpenDay: he, onOpenEntry: ge, renderEntry: _e, maxMarks: ve, summarize: ye, emptyDayLabel: be, emptyDayLabelFor: xe, todayLabel: j, firstDayOfWeek: Se, isLoading: M, root: N, focus: P, scroll: Ce }) {
	let { locale: F, direction: we } = ee(), Te = re(), I = b(() => f(g, _, S), [
		g,
		_,
		S
	]), L = b(() => c(M ? T : t, e, I), [
		M,
		t,
		e,
		I
	]), Ee = b(() => {
		let e = /* @__PURE__ */ new Map();
		for (let n of M ? T : t) {
			let t = (n.start === void 0 ? null : i(n.start))?.day ?? n.day, r = e.get(t);
			r ? r.push(n) : e.set(t, [n]);
		}
		return e;
	}, [M, t]), De = b(() => D(F, {
		weekday: "long",
		day: "numeric",
		month: "long"
	}), [F]), Oe = b(() => D(F, { weekday: "short" }), [F]), ke = b(() => D(F, { day: "numeric" }), [F]), Ae = b(() => ae(F, {
		weekday: "long",
		hour: "numeric",
		minute: "2-digit"
	}), [F]), je = b(() => ae(F, {
		hour: "numeric",
		minute: "2-digit"
	}), [F]), [R, z] = ie({ kind: "idle" }), B = R.kind === "moving", V = (e) => !!k && e.start !== void 0 && (de?.(e) ?? !0), H = !!(le || k), Me = H ? I.length : 0, Ne = [h, r].find((t) => !!t && e.includes(t)) ?? e[0], [U, W] = ie(null), G = U && e.includes(U.day) && U.row < Me ? U : {
		day: Ne,
		row: -1
	}, K = x(/* @__PURE__ */ new Map()), q = x(/* @__PURE__ */ new Map()), J = x(null), Y = E(G);
	ne(() => {
		let e = J.current;
		e && (J.current = null, P.moveTo(e === "place" ? K.current.get(Y) ?? null : e));
	});
	let X = x(null), Z = x(/* @__PURE__ */ new Map()), Pe = x(!1);
	ne(() => {
		if (Pe.current || C === void 0 || !N.current || !X.current) return;
		Pe.current = !0;
		let e = Z.current.get(u(I, C * 60));
		e && Ce.alignBelow(N.current, e, X.current);
	}, [
		C,
		I,
		N,
		Ce
	]);
	let Fe = (e) => {
		let t = e.start === void 0 ? null : i(e.start);
		if (!t || I.length === 0) return null;
		let n = u(I, t.minutes);
		return {
			day: t.day,
			index: n,
			dateTime: l(t.day, I[n])
		};
	}, Ie = (e) => {
		let t = Fe(e);
		t && (z(o(R, {
			type: "start",
			id: e.id,
			from: t.dateTime
		}).state), W({
			day: t.day,
			row: t.index
		}), J.current = "place");
	}, Q = (e) => {
		if (R.kind !== "moving") return;
		let t = q.current.get(R.id) ?? null;
		z(o(R, { type: "cancel" }).state), e && (J.current = t);
	}, Le = (e) => {
		if (R.kind !== "moving") {
			le?.(e);
			return;
		}
		let t = o(R, {
			type: "drop",
			to: e
		});
		z(t.state), t.moved && k?.(t.moved.id, t.moved.to);
	}, Re = (e, n) => {
		let r = t.find((t) => t.id === e);
		if (!r || !V(r)) return;
		let i = Fe(r);
		i && i.dateTime !== n && k?.(e, n);
	}, ze = (t) => {
		if (t.target !== K.current.get(Y)) return;
		if (B && t.key === "Escape") {
			t.preventDefault(), Q(!0);
			return;
		}
		if (B && t.key === "Tab") {
			Q(!1);
			return;
		}
		if (!n(t.key)) return;
		let r = a(t.key, G, Me, B ? 0 : -1, we === "rtl", F, Se);
		if (!r) return;
		t.preventDefault();
		let i = e.includes(r.day);
		(i || !B && pe) && (J.current = "place", W(r), i || pe?.(r.day));
	}, Be = (e) => {
		B && N.current && P.leaves(N.current, e.relatedTarget) && Q(!1);
	}, Ve = (e) => (t) => {
		t ? K.current.set(E(e), t) : K.current.delete(E(e));
	}, He = (e) => (t) => {
		t ? q.current.set(e, t) : q.current.delete(e);
	}, Ue = (e, t) => /* @__PURE__ */ v("ul", {
		className: "kit-event-calendar__slot-entries",
		children: e.map((e) => /* @__PURE__ */ v(oe, {
			entry: e,
			movable: V(e),
			isMoving: R.kind === "moving" && R.id === e.id,
			tabbable: t === G.day,
			maxMarks: ve,
			onOpenEntry: ge,
			renderEntry: _e,
			moveLabel: fe,
			onStartMove: () => Ie(e),
			moveButtonRef: He(e.id)
		}, e.id))
	}), $ = M || w === void 0 || !e.includes(r) ? null : s(I, S, w), We = L.allDay.size > 0;
	return /* @__PURE__ */ y(te, { children: [
		/* @__PURE__ */ y("div", {
			role: "row",
			className: "kit-event-calendar__hour-row",
			onKeyDown: ze,
			onBlur: Be,
			children: [/* @__PURE__ */ v("div", {
				ref: X,
				role: "gridcell",
				className: "kit-event-calendar__corner",
				children: A && /* @__PURE__ */ v(m, {
					elementType: "span",
					id: Te,
					children: A
				})
			}), e.map((e) => {
				let t = Ee.get(e) ?? T, n = e === r, i = t.length > 0 ? ye(e, t) : xe?.(e) ?? be, a = {
					day: e,
					row: -1
				};
				return /* @__PURE__ */ v("div", {
					role: "columnheader",
					className: "kit-event-calendar__column-head",
					"data-today": n || void 0,
					"data-selected": e === h || void 0,
					children: /* @__PURE__ */ y(p, {
						ref: Ve(a),
						className: "kit-event-calendar__head",
						"aria-current": n ? "date" : void 0,
						excludeFromTabOrder: E(a) !== Y,
						onFocus: () => W(a),
						onPress: () => (he ?? me)?.(e),
						children: [
							/* @__PURE__ */ v(m, {
								elementType: "span",
								children: `${De(e)}${n ? `, ${j}` : ""}${i ? `, ${i}` : ""}`
							}),
							/* @__PURE__ */ v("span", {
								className: "kit-event-calendar__weekday",
								"aria-hidden": "true",
								children: Oe(e)
							}),
							/* @__PURE__ */ v("span", {
								className: "kit-event-calendar__numeral",
								"aria-hidden": "true",
								children: ke(e)
							}),
							n && /* @__PURE__ */ v("span", {
								className: "kit-event-calendar__today",
								"aria-hidden": "true",
								children: j
							})
						]
					})
				}, e);
			})]
		}),
		We && /* @__PURE__ */ y("div", {
			role: "row",
			className: "kit-event-calendar__hour-row",
			"data-all-day": "",
			children: [/* @__PURE__ */ v("div", {
				role: "rowheader",
				className: "kit-event-calendar__time",
				children: ce
			}), e.map((e) => {
				let t = L.allDay.get(e);
				return /* @__PURE__ */ v("div", {
					role: "gridcell",
					className: "kit-event-calendar__all-day",
					"data-today": e === r || void 0,
					children: t && Ue(t, e)
				}, e);
			})]
		}),
		I.map((t, n) => {
			let i = t % 60 == 0, a = l(e[0], t);
			return /* @__PURE__ */ y("div", {
				role: "row",
				className: "kit-event-calendar__hour-row",
				onKeyDown: ze,
				onBlur: Be,
				children: [/* @__PURE__ */ v("div", {
					ref: (e) => {
						e ? Z.current.set(n, e) : Z.current.delete(n);
					},
					role: "rowheader",
					className: "kit-event-calendar__time",
					"data-hour": i || void 0,
					children: i ? je(a) : /* @__PURE__ */ v(m, {
						elementType: "span",
						children: je(a)
					})
				}), e.map((e) => {
					let a = l(e, t), o = L.slots.get(d(e, n)) ?? T, s = {
						day: e,
						row: n
					}, c = E(s) === Y, u = $ !== null && e === r && $.index === n;
					return /* @__PURE__ */ y(se, {
						dateTime: a,
						name: `${Ae(a)}${o.length === 0 && ue ? `, ${ue}` : ""}`,
						isToday: e === r,
						isHour: i,
						focusable: H,
						tabbable: c,
						isMoveTarget: B && c,
						acceptsDrops: !!k,
						describedBy: B && A ? Te : void 0,
						onPress: () => Le(a),
						onFocus: () => W(s),
						onDropEntry: Re,
						targetRef: Ve(s),
						children: [o.length > 0 && Ue(o, e), u && /* @__PURE__ */ v("span", {
							className: "kit-event-calendar__now",
							style: { insetBlockStart: `${$.fraction * 100}%` },
							children: O && /* @__PURE__ */ v(m, {
								elementType: "span",
								children: O(w)
							})
						})]
					}, e);
				})]
			}, t);
		})
	] });
}
export { ce as HourGrid };
