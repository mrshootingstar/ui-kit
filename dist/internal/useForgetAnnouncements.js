"use client";
import { assignRef as e } from "./assignRef.js";
import { useCallback as t, useLayoutEffect as n, useRef as r } from "react";
// src/internal/useForgetAnnouncements.ts
function i(i, a) {
	let o = r(null);
	return n(() => {
		let e = o;
		return () => {
			e.current && i.forget(e.current);
		};
	}, [i]), t((t) => {
		t && (o.current = t), e(a, t);
	}, [a]);
}
export { i as useForgetAnnouncements };
