"use client";
import { useState as e } from "react";
import { parseDate as t, parseTime as n, toCalendarDate as r } from "@internationalized/date";
// src/components/Calendar/iso.ts
var i = (e) => t(e), a = (e) => e === void 0 ? void 0 : e === null ? null : t(e), o = (e) => r(e).toString(), s = (e) => o(e).slice(0, 7), c = (e) => t(`${e}-01`), l = (e) => e === void 0 ? void 0 : e === null ? null : n(e), u = (e) => String(e).padStart(2, "0"), d = (e) => `${u(e.hour)}:${u(e.minute)}`;
function f(e, t, n) {
	let r = Math.max(1, Math.floor(t)), i = n === 1 ? Math.floor(e / r) * r + r : Math.ceil(e / r) * r - r, a = Math.floor(59 / r) * r;
	return i > a ? 0 : i < 0 ? a : i;
}
function p(e, t) {
	let n = t?.find((t) => t.from <= e && e <= t.to);
	if (n) return {
		strength: n.strong ? "strong" : "weak",
		start: n.from === e,
		end: n.to === e
	};
}
function m(e, t, n) {
	return [t?.(e), n?.(e)].filter(Boolean).join(". ");
}
function h(t, n) {
	let [r] = e(() => t ?? n.today());
	return t ?? r;
}
export { p as bandAt, o as dayOf, c as firstOfMonth, s as monthOf, m as noteFor, f as stepMinute, d as timeOf, i as toDay, a as toDayValue, l as toTimeValue, h as useToday };
