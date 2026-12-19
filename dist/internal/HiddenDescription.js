"use client";
import { jsx as e } from "react/jsx-runtime";
import { useId as t } from "react";
// src/internal/HiddenDescription.tsx
function n(n, r) {
	let i = t();
	return n ? {
		describedBy: [r, i].filter(Boolean).join(" "),
		node: /* @__PURE__ */ e("span", {
			id: i,
			hidden: !0,
			children: n
		})
	} : {
		describedBy: r,
		node: null
	};
}
export { n as useHiddenDescription };
