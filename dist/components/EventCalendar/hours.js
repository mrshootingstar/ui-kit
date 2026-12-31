"use client";
import { movedDay as e } from "./days.js";
import { CalendarDateTime as t, parseDate as n, parseDateTime as r } from "@internationalized/date";
// src/components/EventCalendar/hours.ts
function i(e, t, n) {
	let r = Math.max(1, Math.round(n)), i = Math.max(0, Math.min(24, e)) * 60, a = Math.max(0, Math.min(24, t)) * 60, o = [];
	for (let e = i; e < a; e += r) o.push(e);
	return o;
}
function a(e, r) {
	let i = n(e);
	return new t(i.year, i.month, i.day, Math.floor(r / 60), r % 60).toString();
}
function o(e) {
	try {
		let t = r(e);
		return {
			day: t.toString().slice(0, 10),
			minutes: t.hour * 60 + t.minute
		};
	} catch {
		return null;
	}
}
function s(e, t) {
	let n = 0;
	for (; n + 1 < e.length && e[n + 1] <= t;) n += 1;
	return n;
}
var c = (e, t) => `${e}/${t}`;
function l(e, t, n) {
	let r = new Set(t), i = /* @__PURE__ */ new Map(), a = [];
	for (let t of e) {
		let e = t.start === void 0 ? null : o(t.start), l = e?.day ?? t.day;
		if (r.has(l)) {
			if (!e || n.length === 0) {
				let e = i.get(l);
				e ? e.push(t) : i.set(l, [t]);
			} else a.push({
				entry: t,
				key: c(l, s(n, e.minutes)),
				minutes: e.minutes
			});
		}
	}
	a.sort((e, t) => e.minutes - t.minutes);
	let l = /* @__PURE__ */ new Map();
	for (let { entry: e, key: t } of a) {
		let n = l.get(t);
		n ? n.push(e) : l.set(t, [e]);
	}
	for (let e of i.values()) e.sort((e, t) => e.minutes - t.minutes);
	return {
		allDay: i,
		slots: l
	};
}
function u(e, t, n) {
	if (e.length === 0) return null;
	let r = e[0], i = e.at(-1) + t;
	if (n < r || n >= i) return null;
	let a = s(e, n);
	return {
		index: a,
		fraction: (n - e[a]) / t
	};
}
function d(t, n, r, i, a, o, s) {
	if (t === "ArrowUp" || t === "ArrowDown") {
		let e = n.row + (t === "ArrowDown" ? 1 : -1);
		return e < i || e >= r ? null : {
			day: n.day,
			row: e
		};
	}
	let c = e(t, n.day, "week", a, o, s);
	return c ? {
		day: c,
		row: n.row
	} : null;
}
function f(e, t) {
	switch (t.type) {
		case "start": return { state: {
			kind: "moving",
			id: t.id,
			from: t.from
		} };
		case "drop": return e.kind === "idle" ? { state: e } : e.from === t.to ? { state: { kind: "idle" } } : {
			state: { kind: "idle" },
			moved: {
				id: e.id,
				to: t.to
			}
		};
		case "cancel": return { state: { kind: "idle" } };
	}
}
export { o as dateTimeParts, d as movedPlace, f as nextMove, u as nowOffset, l as placeEntries, a as slotDateTime, s as slotIndex, c as slotKey, i as slotStarts };
