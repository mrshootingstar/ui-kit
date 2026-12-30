"use client";
import { cx as e } from "../../internal/cx.js";
import { Callout as t } from "../Callout/Callout.js";
import { Fragment as n, jsx as r, jsxs as i } from "react/jsx-runtime";
// src/components/Banner/Banner.tsx
function a({ action: a, closeAction: o, className: s, ...c }) {
	let l = a || o ? /* @__PURE__ */ i(n, { children: [a, o && /* @__PURE__ */ r("span", {
		className: "kit-banner__close",
		children: o
	})] }) : void 0;
	return /* @__PURE__ */ r(t, {
		...c,
		action: l,
		className: e("kit-banner", s)
	});
}
export { a as Banner };
