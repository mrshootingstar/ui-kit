"use client";
import { cx as e } from "../../internal/cx.js";
import { Mark as t } from "../../internal/Mark.js";
import { Link as n, VisuallyHidden as r } from "react-aria-components";
import { jsx as i, jsxs as a } from "react/jsx-runtime";
// src/components/Link/Link.tsx
function o({ iconStart: o, iconEnd: s, isExternal: c = !1, newTabLabel: l = "opens in a new tab", className: u, children: d, onPress: f, ...p }) {
	let m = c ? {
		target: "_blank",
		rel: "noopener noreferrer"
	} : {}, h = s ?? (c && /* @__PURE__ */ i(t, { kind: "open-in-new" }));
	return /* @__PURE__ */ a(n, {
		...p,
		...m,
		onPress: f && (() => f()),
		className: e("kit-link", u),
		children: [
			o && /* @__PURE__ */ i("span", {
				className: "kit-link__icon",
				"aria-hidden": "true",
				children: o
			}),
			d,
			c && /* @__PURE__ */ i(r, {
				elementType: "span",
				children: ` ${l}`
			}),
			h && /* @__PURE__ */ i("span", {
				className: "kit-link__icon",
				"aria-hidden": "true",
				children: h
			})
		]
	});
}
export { o as Link };
