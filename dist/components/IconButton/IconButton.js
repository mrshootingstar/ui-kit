"use client";
import { useThemeBoundary as e } from "../../internal/useThemeBoundary.js";
import { browserThemeContainer as t } from "../../adapters/index.js";
import { IconButtonBadgeContext as n, IconButtonControl as r } from "./TooltiplessIconButton.js";
import { Tooltip as i, TooltipTrigger as a } from "react-aria-components";
import { jsx as o, jsxs as s } from "react/jsx-runtime";
import "react";
// src/components/IconButton/IconButton.tsx
function c({ ref: c, ...l }) {
	let { variant: u = "standard", badge: d, badgeMax: f, ...p } = l, [m, h] = e(t, c);
	return /* @__PURE__ */ s(a, { children: [/* @__PURE__ */ o(n.Provider, {
		value: {
			count: d,
			max: f
		},
		children: /* @__PURE__ */ o(r, {
			...p,
			"data-variant": u,
			controlRef: m
		})
	}), /* @__PURE__ */ o(i, {
		className: "kit-icon-button__tooltip",
		offset: 0,
		UNSTABLE_portalContainer: h,
		children: p.label
	})] });
}
export { c as IconButton };
