"use client";
import { useEffect as e, useLayoutEffect as t, useRef as n, useState as r } from "react";
// src/components/Navigation/parts/labelFit.ts
var i = 16;
function a(e, t, n) {
	let r = Math.max(0, ...t);
	return e <= 0 || r <= e ? 1 : Math.min(1, Math.max(n, Math.floor(e / r * 1e3) / 1e3));
}
function o(e, t, n) {
	let r = Math.max(0, ...t);
	return {
		scale: a(e, t, n),
		hidden: e > 0 && r * Math.min(1, n) > e
	};
}
function s(e) {
	return Number.isFinite(e) && e > 0 ? i / e : 1;
}
var c = {
	scale: 1,
	hidden: !1
};
function l(i, a, l, u) {
	let [d, f] = r(c), p = n(d.scale);
	return t(() => {
		p.current = d.scale;
	}, [d.scale]), e(() => {
		if (a && l !== void 0) return i.watchWords(a, l, ({ availableWidth: e, wordWidths: t, rootFontSize: n }) => {
			let r = o(e, t.map((e) => e / p.current), s(n));
			f((e) => e.scale === r.scale && e.hidden === r.hidden ? e : r);
		});
	}, [
		i,
		a,
		l,
		u
	]), l === void 0 ? c : d;
}
export { o as labelFit, s as labelFitFloor, a as labelFitScale, l as useLabelFit };
