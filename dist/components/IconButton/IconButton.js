"use client";
import { useThemeBoundary as e } from "../../internal/useThemeBoundary.js";
import { browserThemeContainer as t } from "../../adapters/index.js";
import { IconButtonControl as n } from "./TooltiplessIconButton.js";
import { Tooltip as r, TooltipTrigger as i } from "react-aria-components";
import { jsx as a, jsxs as o } from "react/jsx-runtime";
import "react";
// src/components/IconButton/IconButton.tsx
function s({ ref: s, ...c }) {
	let { variant: l = "standard", ...u } = c, [d, f] = e(t, s);
	return /* @__PURE__ */ o(i, { children: [/* @__PURE__ */ a(n, {
		...u,
		"data-variant": l,
		controlRef: d
	}), /* @__PURE__ */ a(r, {
		className: "kit-icon-button__tooltip",
		offset: 0,
		UNSTABLE_portalContainer: f,
		children: u.label
	})] });
}
export { s as IconButton };
