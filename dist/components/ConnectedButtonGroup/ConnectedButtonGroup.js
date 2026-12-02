"use client";
import { cx as e } from "../../internal/cx.js";
import { Mark as t } from "../../internal/Mark.js";
import { ToggleButton as n, ToggleButtonGroup as r } from "react-aria-components";
import { Fragment as i, jsx as a, jsxs as o } from "react/jsx-runtime";
import { useId as s } from "react";
// src/components/ConnectedButtonGroup/ConnectedButtonGroup.tsx
function c({ label: t, showLabel: n, description: i, children: c, className: l, selectionMode: u = "single", onSelectionChange: d, ...f }) {
	let p = s(), m = s(), h = !!i, g = /* @__PURE__ */ a(r, {
		...f,
		selectionMode: u,
		onSelectionChange: d && ((e) => d(new Set([...e].map(String)))),
		"aria-label": n ? void 0 : t,
		"aria-labelledby": n ? p : void 0,
		"aria-describedby": h ? m : void 0,
		className: e("kit-connected-button-group", l),
		children: c
	});
	return !n && !h ? g : /* @__PURE__ */ o("div", {
		className: "kit-connected-button-group-field",
		"data-disabled": f.isDisabled || void 0,
		children: [
			n && /* @__PURE__ */ a("span", {
				id: p,
				className: "kit-connected-button-group-field__label",
				children: t
			}),
			g,
			h && /* @__PURE__ */ a("span", {
				id: m,
				className: "kit-connected-button-group-field__description",
				children: i
			})
		]
	});
}
function l({ children: r, className: s, ...c }) {
	return /* @__PURE__ */ a(n, {
		...c,
		className: e("kit-connected-button", s),
		children: ({ isSelected: e }) => /* @__PURE__ */ o(i, { children: [e && /* @__PURE__ */ a(t, {
			kind: "check",
			className: "kit-connected-button__check"
		}), /* @__PURE__ */ a("span", {
			className: "kit-connected-button__label",
			children: r
		})] })
	});
}
var u = /*#__PURE__*/ Object.assign(c, { Item: l });
export { u as ConnectedButtonGroup };
