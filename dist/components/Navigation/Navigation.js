"use client";
import { browserWordMeasure as e } from "../../adapters/index.js";
import { assignRef as t } from "../../internal/assignRef.js";
import { cx as n } from "../../internal/cx.js";
import { useHiddenDescription as r } from "../../internal/HiddenDescription.js";
import { useLabelFit as i } from "./parts/labelFit.js";
import { Link as a, RouterProvider as o, useLocale as s } from "react-aria-components";
import { Fragment as c, jsx as l, jsxs as u } from "react/jsx-runtime";
import { useCallback as d, useState as f } from "react";
// src/components/Navigation/Navigation.tsx
var p = 999;
function m({ badge: e }) {
	let { locale: t } = s();
	if (e.count === void 0) return /* @__PURE__ */ l("span", {
		className: "kit-navigation__badge",
		"data-dot": ""
	});
	let n = new Intl.NumberFormat(t), r = e.count > p ? `${n.format(p)}+` : n.format(e.count);
	return /* @__PURE__ */ l("span", {
		className: "kit-navigation__badge",
		children: r
	});
}
function h({ destination: e, current: t }) {
	let { id: n, label: i, icon: o, href: s, badge: c, description: d } = e, f = r(d, void 0);
	return /* @__PURE__ */ u(a, {
		href: s,
		"aria-current": n === t ? "page" : void 0,
		"aria-label": c === void 0 ? void 0 : `${i}, ${c.label}`,
		"aria-describedby": f.describedBy,
		className: "kit-navigation__item",
		children: [
			f.node,
			/* @__PURE__ */ u("span", {
				className: "kit-navigation__indicator",
				"aria-hidden": "true",
				children: [o, c !== void 0 && /* @__PURE__ */ l(m, { badge: c })]
			}),
			/* @__PURE__ */ l("span", {
				className: "kit-navigation__label",
				children: i
			})
		]
	});
}
function g({ label: r, items: a, current: s, onNavigate: p, footer: m, className: g, ref: _, layout: v, header: y }) {
	let b = /* @__PURE__ */ u(c, { children: [/* @__PURE__ */ l("ul", {
		className: "kit-navigation__list",
		children: a.map((e) => /* @__PURE__ */ l("li", {
			className: "kit-navigation__entry",
			children: /* @__PURE__ */ l(h, {
				destination: e,
				current: s
			})
		}, e.id))
	}), m !== void 0 && /* @__PURE__ */ l("div", {
		className: "kit-navigation__footer",
		children: /* @__PURE__ */ l(h, {
			destination: m,
			current: s
		})
	})] }), x = m === void 0 ? a : [...a, m], S = (e) => x.find((t) => t.href === e)?.id, [C, w] = f(null), T = i(e, C, v === "bar" ? ".kit-navigation__label" : void 0, x.map((e) => e.label).join("\n")), E = {
		...m === void 0 ? void 0 : { "--_kit-navigation-count": a.length },
		...T.scale < 1 ? { "--_kit-navigation-label-fit": T.scale } : void 0
	}, D = d((e) => {
		w(e), t(_, e);
	}, [_]);
	return /* @__PURE__ */ u("nav", {
		ref: D,
		"aria-label": r,
		className: n("kit-navigation", g),
		"data-layout": v,
		"data-labels": T.hidden ? "hidden" : void 0,
		style: E,
		children: [y !== void 0 && /* @__PURE__ */ l("div", {
			className: "kit-navigation__header",
			children: y
		}), p ? /* @__PURE__ */ l(o, {
			navigate: (e) => {
				let t = S(e);
				t !== void 0 && p(t);
			},
			children: b
		}) : b]
	});
}
function _(e) {
	return /* @__PURE__ */ l(g, {
		...e,
		layout: "bar"
	});
}
function v(e) {
	return /* @__PURE__ */ l(g, {
		...e,
		layout: "rail"
	});
}
export { _ as NavigationBar, v as NavigationRail };
