"use client";
import { cx as e } from "../../internal/cx.js";
import { jsx as t } from "react/jsx-runtime";
import { createContext as n, useContext as r } from "react";
// src/components/Grid/Grid.tsx
var i = n(!1), a = n(null);
function o(e) {
	return e === void 0 ? null : e === "12" ? {
		compact: 12,
		medium: 12,
		expanded: 12
	} : {
		compact: 12,
		medium: e.medium ?? 12,
		expanded: e.expanded ?? 12
	};
}
function s({ children: n, as: r = "div", columns: s, className: c, ref: l }) {
	let u = r !== "div", d = o(s), f = d ? {
		"--_kit-grid-columns-compact": d.compact,
		"--_kit-grid-columns-medium": d.medium,
		"--_kit-grid-columns-expanded": d.expanded
	} : void 0;
	return /* @__PURE__ */ t("div", {
		ref: l,
		className: e("kit-grid", c),
		"data-columns": d ? "" : void 0,
		style: f,
		children: /* @__PURE__ */ t(r, {
			className: "kit-grid__track",
			role: u ? "list" : void 0,
			children: /* @__PURE__ */ t(a.Provider, {
				value: d,
				children: /* @__PURE__ */ t(i.Provider, {
					value: u,
					children: n
				})
			})
		})
	});
}
function c(n) {
	let { span: o = 12, spanMedium: s = 8, spanCompact: c = 4, rowSpan: l = 1, rowSpanMedium: u = 1, spans: d, subgrid: f, children: p, className: m, ref: h } = n, g = r(i), _ = r(a), v = _ ? {
		expanded: Math.min(d?.expanded ?? n.span ?? _.expanded, _.expanded),
		medium: Math.min(d?.medium ?? n.spanMedium ?? _.medium, _.medium),
		compact: Math.min(d?.compact ?? n.spanCompact ?? _.compact, _.compact)
	} : {
		expanded: d?.expanded ?? o,
		medium: Math.min(d?.medium ?? s, 8),
		compact: Math.min(d?.compact ?? c, 4)
	}, y = {
		"--_kit-grid-span": v.expanded,
		"--_kit-grid-span-medium": v.medium,
		"--_kit-grid-span-compact": v.compact,
		"--_kit-grid-row-span": l,
		"--_kit-grid-row-span-medium": u
	}, b = e("kit-grid__item", m), x = l > 1 ? l : void 0, S = u > 1 ? u : void 0;
	return g ? /* @__PURE__ */ t("li", {
		className: b,
		"data-span": o,
		"data-span-medium": s,
		"data-span-compact": c,
		"data-row-span": x,
		"data-row-span-medium": S,
		"data-columns": _ ? "" : void 0,
		"data-subgrid": f ? "" : void 0,
		style: y,
		children: /* @__PURE__ */ t("div", {
			ref: h,
			className: "kit-grid__content",
			children: p
		})
	}) : /* @__PURE__ */ t("div", {
		ref: h,
		className: b,
		"data-span": o,
		"data-span-medium": s,
		"data-span-compact": c,
		"data-row-span": x,
		"data-row-span-medium": S,
		"data-columns": _ ? "" : void 0,
		"data-subgrid": f ? "" : void 0,
		style: y,
		children: p
	});
}
var l = /*#__PURE__*/ Object.assign(s, { Item: c });
export { l as Grid };
