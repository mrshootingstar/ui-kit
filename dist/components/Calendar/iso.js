"use client";
import { useState as e } from "react";
import { parseDate as t, parseDateTime as n, parseTime as r, toCalendarDate as i } from "@internationalized/date";
// src/components/Calendar/iso.ts
var a = (e) => t(e), o = (e) => e === void 0 ? void 0 : e === null ? null : t(e), s = (e) => i(e).toString(), c = (e) => s(e).slice(0, 7), l = (e) => t(`${e}-01`), u = (e) => e === void 0 ? void 0 : e === null ? null : r(e), d = (e) => String(e).padStart(2, "0"), f = (e) => `${d(e.hour)}:${d(e.minute)}`, p = (e) => e === void 0 ? void 0 : e === null ? null : n(e), m = (e) => `${s(e)}T${f(e)}`;
function h(e, t, n) {
	let r = Math.max(1, Math.floor(t)), i = n === 1 ? Math.floor(e / r) * r + r : Math.ceil(e / r) * r - r, a = Math.floor(59 / r) * r;
	return i > a ? 0 : i < 0 ? a : i;
}
function g(e, t) {
	let n = t?.find((t) => t.from <= e && e <= t.to);
	if (n) return {
		strength: n.strong ? "strong" : "weak",
		start: n.from === e,
		end: n.to === e
	};
}
function _(e, t, n) {
	return [t?.(e), n?.(e)].filter(Boolean).join(". ");
}
function v(t, n) {
	let [r] = e(() => t ?? n.today());
	return t ?? r;
}
export { g as bandAt, s as dayOf, l as firstOfMonth, m as momentOf, c as monthOf, _ as noteFor, h as stepMinute, f as timeOf, a as toDay, o as toDayValue, p as toMomentValue, u as toTimeValue, v as useToday };
