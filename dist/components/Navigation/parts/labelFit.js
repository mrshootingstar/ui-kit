"use client";
import { useEffect as e, useLayoutEffect as t, useRef as n, useState as r } from "react";
// src/components/Navigation/parts/labelFit.ts
var i = 16;
function a(e, t, n) {
	let r = Math.max(0, ...t);
	return e <= 0 || r <= e ? 1 : Math.min(1, Math.max(n, Math.floor(e / r * 1e3) / 1e3));
}
function o(e) {
	return Number.isFinite(e) && e > 0 ? i / e : 1;
}
function s(i, s, c, l) {
	let [u, d] = r(1), f = n(u);
	return t(() => {
		f.current = u;
	}, [u]), e(() => {
		if (s && c !== void 0) return i.watchWords(s, c, ({ availableWidth: e, wordWidths: t, rootFontSize: n }) => {
			let r = t.map((e) => e / f.current);
			d(a(e, r, o(n)));
		});
	}, [
		i,
		s,
		c,
		l
	]), c === void 0 ? 1 : u;
}
export { o as labelFitFloor, a as labelFitScale, s as useLabelFit };
