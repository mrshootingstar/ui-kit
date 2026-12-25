"use client";
import { endOfMonth as e, endOfWeek as t, isSameMonth as n, parseDate as r, startOfMonth as i, startOfWeek as a } from "@internationalized/date";
// src/components/EventCalendar/days.ts
function o(n, o, s, c) {
	let l = r(o), u = a(n === "week" ? l : i(l), s, c), d = t(n === "week" ? l : e(l), s, c), f = [];
	for (let e = u; e.compare(d) <= 0; e = e.add({ days: 1 })) f.push(e.toString());
	return f;
}
var s = (e, t) => n(r(e), r(t));
function c(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of e) {
		let e = t.get(n.day);
		e ? e.push(n) : t.set(n.day, [n]);
	}
	for (let e of t.values()) e.sort((e, t) => e.minutes - t.minutes);
	return t;
}
var l = /* @__PURE__ */ new Set([
	"ArrowLeft",
	"ArrowRight",
	"ArrowUp",
	"ArrowDown",
	"Home",
	"End",
	"PageUp",
	"PageDown"
]), u = (e) => l.has(e);
function d(e, n, i, o, s, c) {
	let l = r(n), u = o ? "ArrowLeft" : "ArrowRight";
	switch (e) {
		case "ArrowLeft":
		case "ArrowRight": return l.add({ days: e === u ? 1 : -1 }).toString();
		case "ArrowUp":
		case "ArrowDown": return i === "month" ? l.add({ weeks: e === "ArrowDown" ? 1 : -1 }).toString() : null;
		case "Home": return a(l, s, c).toString();
		case "End": return t(l, s, c).toString();
		case "PageUp":
		case "PageDown": {
			let t = e === "PageDown" ? 1 : -1;
			return (i === "week" ? l.add({ weeks: t }) : l.add({ months: t })).toString();
		}
	}
}
var f = (e, t) => e === "ArrowUp" || e === "ArrowDown" ? r(t).add({ days: e === "ArrowDown" ? 1 : -1 }).toString() : null, p = [
	"attention",
	"in-progress",
	"scheduled",
	"draft",
	"projected",
	"done"
], m = (e) => p.find((t) => e.includes(t));
export { c as byDay, s as inMonth, u as isDayKey, m as mostUrgent, d as movedDay, f as movedRow, o as shownDays };
