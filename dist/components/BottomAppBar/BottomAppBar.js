"use client";
import { cx as e } from "../../internal/cx.js";
import { Toolbar as t } from "react-aria-components";
import { jsx as n, jsxs as r } from "react/jsx-runtime";
// src/components/BottomAppBar/BottomAppBar.tsx
function i({ label: i, children: a, primary: o, className: s, ref: c }) {
	return /* @__PURE__ */ r(t, {
		ref: c,
		"aria-label": i,
		className: e("kit-bottom-app-bar", s),
		children: [/* @__PURE__ */ n("div", {
			className: "kit-bottom-app-bar__actions",
			children: a
		}), o && /* @__PURE__ */ n("div", {
			className: "kit-bottom-app-bar__primary",
			children: o
		})]
	});
}
export { i as BottomAppBar };
