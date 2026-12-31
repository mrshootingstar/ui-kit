"use client";
import { useEffect as e, useLayoutEffect as t, useRef as n, useState as r } from "react";
// src/components/Tabs/rowOverflow.ts
var i = {
	start: !1,
	end: !1
};
function a(a, o, s, c) {
	let l = n(null), [u, d] = r(i);
	return e(() => {
		let e = l.current;
		if (e) return a.watchRow(e, (e) => d((t) => t.start === e.start && t.end === e.end ? t : e));
	}, [a]), t(() => {
		let e = l.current;
		s && e && a.reveal(e, c);
	}, [
		a,
		o,
		s,
		c
	]), {
		rowRef: l,
		edges: u,
		page: (e) => {
			l.current && a.page(l.current, e);
		}
	};
}
export { a as useRowOverflow };
