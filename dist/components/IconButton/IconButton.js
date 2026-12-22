"use client";
import { useThemeBoundary as e } from "../../internal/useThemeBoundary.js";
import { browserThemeContainer as t } from "../../adapters/index.js";
import { IconButtonBadgeContext as n, IconButtonControl as r, IconButtonToggleContext as i } from "./TooltiplessIconButton.js";
import { Tooltip as a, TooltipTrigger as o } from "react-aria-components";
import { jsx as s, jsxs as c } from "react/jsx-runtime";
import "react";
// src/components/IconButton/IconButton.tsx
function l({ ref: l, ...u }) {
	let { variant: d = "standard", badge: f, badgeMax: p, isSelected: m, ...h } = u, [g, _] = e(t, l);
	return /* @__PURE__ */ c(o, { children: [/* @__PURE__ */ s(n.Provider, {
		value: {
			count: f,
			max: p
		},
		children: /* @__PURE__ */ s(i.Provider, {
			value: m,
			children: /* @__PURE__ */ s(r, {
				...h,
				"data-variant": d,
				controlRef: g
			})
		})
	}), /* @__PURE__ */ s(a, {
		className: "kit-icon-button__tooltip",
		offset: 0,
		UNSTABLE_portalContainer: _,
		children: h.label
	})] });
}
export { l as IconButton };
