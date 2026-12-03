"use client";
import { useEffect as e, useRef as t, useState as n } from "react";
// src/internal/useCollapsingBand.ts
var r = {
	collapsed: !1,
	bandSize: 0
};
function i(i) {
	let a = t(null), o = t(null), [s, c] = n(r);
	return e(() => {
		let e = a.current, t = o.current;
		if (e && t) return i.watchBand(e, t, (e) => c((t) => t.collapsed === e.collapsed && t.bandSize === e.bandSize ? t : e));
	}, [i]), {
		barRef: a,
		bandRef: o,
		...s
	};
}
export { i as useCollapsingBand };
