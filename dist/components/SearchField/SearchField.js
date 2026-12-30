"use client";
import { cx as e } from "../../internal/cx.js";
import { focusFromContainer as t } from "../../internal/Field.js";
import { browserFocus as n } from "../../adapters/index.js";
import { Button as r, Input as i, SearchField as a } from "react-aria-components";
import { jsx as o, jsxs as s } from "react/jsx-runtime";
import { useRef as c } from "react";
// src/components/SearchField/SearchField.tsx
function l({ label: l, placeholder: u, icon: d, clearIcon: f, clearLabel: p = "Clear search", className: m, ...h }) {
	let g = c(null);
	return /* @__PURE__ */ o(a, {
		...h,
		"aria-label": l,
		className: e("kit-search-field", m),
		children: /* @__PURE__ */ s("div", {
			className: "kit-search-field__container",
			onMouseDown: (e) => t(e, g.current, n),
			children: [
				d && /* @__PURE__ */ o("span", {
					className: "kit-search-field__icon",
					"aria-hidden": "true",
					children: d
				}),
				/* @__PURE__ */ o(i, {
					ref: g,
					className: "kit-search-field__input",
					placeholder: u
				}),
				f && /* @__PURE__ */ o(r, {
					className: "kit-search-field__clear",
					"aria-label": p,
					children: f
				})
			]
		})
	});
}
export { l as SearchField };
