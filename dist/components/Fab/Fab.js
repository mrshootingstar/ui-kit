"use client";
import { cx as e } from "../../internal/cx.js";
import { Button as t } from "react-aria-components";
import { jsx as n, jsxs as r } from "react/jsx-runtime";
// src/components/Fab/Fab.tsx
function i({ icon: i, children: a, className: o, ...s }) {
	return /* @__PURE__ */ r(t, {
		...s,
		className: e("kit-fab", o),
		children: [/* @__PURE__ */ n("span", {
			className: "kit-fab__icon",
			"aria-hidden": "true",
			children: i
		}), /* @__PURE__ */ n("span", {
			className: "kit-fab__label",
			children: a
		})]
	});
}
export { i as Fab };
