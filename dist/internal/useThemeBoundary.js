"use client";
import { assignRef as e } from "./assignRef.js";
import { useCallback as t, useState as n } from "react";
// src/internal/useThemeBoundary.ts
function r(r, i) {
	let [a, o] = n();
	return [t((t) => {
		o(r.around(t)), e(i, t);
	}, [i, r]), a];
}
export { r as useThemeBoundary };
