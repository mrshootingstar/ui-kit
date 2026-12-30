"use client";
import { browserWordMeasure as e } from "../../adapters/index.js";
import { assignRef as t } from "../../internal/assignRef.js";
import { cx as n } from "../../internal/cx.js";
import { useHiddenDescription as r } from "../../internal/HiddenDescription.js";
import { Menu as i } from "../Menu/Menu.js";
import { useLabelFit as a } from "./parts/labelFit.js";
import { Button as o, Link as s, RouterProvider as c, useLocale as l } from "react-aria-components";
import { Fragment as u, jsx as d, jsxs as f } from "react/jsx-runtime";
import { useCallback as p, useState as m } from "react";
// src/components/Navigation/Navigation.tsx
var h = 999;
function g({ badge: e }) {
	let { locale: t } = l();
	if (e.count === void 0) return /* @__PURE__ */ d("span", {
		className: "kit-navigation__badge",
		"data-dot": ""
	});
	let n = new Intl.NumberFormat(t), r = e.count > h ? `${n.format(h)}+` : n.format(e.count);
	return /* @__PURE__ */ d("span", {
		className: "kit-navigation__badge",
		children: r
	});
}
function _({ destination: e }) {
	let { icon: t, label: n, badge: r } = e;
	return /* @__PURE__ */ f(u, { children: [/* @__PURE__ */ f("span", {
		className: "kit-navigation__indicator",
		"aria-hidden": "true",
		children: [t, r !== void 0 && /* @__PURE__ */ d(g, { badge: r })]
	}), /* @__PURE__ */ d("span", {
		className: "kit-navigation__label",
		children: n
	})] });
}
var v = ({ label: e, badge: t }) => t === void 0 ? void 0 : `${e}, ${t.label}`;
function y({ destination: e, current: t }) {
	let n = r(e.description, void 0);
	return /* @__PURE__ */ f(s, {
		href: e.href,
		"aria-current": e.id === t ? "page" : void 0,
		"aria-label": v(e),
		"aria-describedby": n.describedBy,
		className: "kit-navigation__item",
		children: [n.node, /* @__PURE__ */ d(_, { destination: e })]
	});
}
function b({ destination: e, menu: t, onAction: n }) {
	let a = r(e.description, void 0);
	return /* @__PURE__ */ d(i, {
		onAction: n,
		trigger: /* @__PURE__ */ f(o, {
			"aria-label": v(e),
			"aria-describedby": a.describedBy,
			className: "kit-navigation__item",
			children: [a.node, /* @__PURE__ */ d(_, { destination: e })]
		}),
		children: t
	});
}
function x({ label: r, items: i, current: o, onNavigate: s, footer: l, footerMenu: h, onFooterAction: g, className: _, ref: v, layout: x, header: S }) {
	let C = /* @__PURE__ */ f(u, { children: [/* @__PURE__ */ d("ul", {
		className: "kit-navigation__list",
		children: i.map((e) => /* @__PURE__ */ d("li", {
			className: "kit-navigation__entry",
			children: /* @__PURE__ */ d(y, {
				destination: e,
				current: o
			})
		}, e.id))
	}), l !== void 0 && /* @__PURE__ */ d("div", {
		className: "kit-navigation__footer",
		children: h === void 0 ? /* @__PURE__ */ d(y, {
			destination: l,
			current: o
		}) : /* @__PURE__ */ d(b, {
			destination: l,
			menu: h,
			onAction: g
		})
	})] }), w = l === void 0 ? i : [...i, l], T = (e) => w.find((t) => t.href === e)?.id, [E, D] = m(null), O = a(e, E, x === "bar" ? ".kit-navigation__label" : void 0, w.map((e) => e.label).join("\n")), k = {
		...l === void 0 ? void 0 : { "--_kit-navigation-count": i.length },
		...O.scale < 1 ? { "--_kit-navigation-label-fit": O.scale } : void 0
	}, A = p((e) => {
		D(e), t(v, e);
	}, [v]);
	return /* @__PURE__ */ f("nav", {
		ref: A,
		"aria-label": r,
		className: n("kit-navigation", _),
		"data-layout": x,
		"data-labels": O.hidden ? "hidden" : void 0,
		style: k,
		children: [S !== void 0 && /* @__PURE__ */ d("div", {
			className: "kit-navigation__header",
			children: S
		}), s ? /* @__PURE__ */ d(c, {
			navigate: (e) => {
				let t = T(e);
				t !== void 0 && s(t);
			},
			children: C
		}) : C]
	});
}
function S(e) {
	return /* @__PURE__ */ d(x, {
		...e,
		layout: "bar"
	});
}
function C(e) {
	return /* @__PURE__ */ d(x, {
		...e,
		layout: "rail"
	});
}
export { S as NavigationBar, C as NavigationRail };
