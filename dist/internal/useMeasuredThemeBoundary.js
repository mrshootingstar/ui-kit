"use client";
import { useCallback as e, useState as t } from "react";
// src/internal/useMeasuredThemeBoundary.ts
function n(n) {
	let [r, i] = t();
	return [
		e((e) => {
			e && i({ boundary: n.around(e) });
		}, [n]),
		r?.boundary,
		r !== void 0
	];
}
export { n as useMeasuredThemeBoundary };
