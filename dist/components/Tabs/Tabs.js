"use client";
import { browserRowScroll as e } from "../../adapters/index.js";
import { iconPath as t, iconViewBox as n } from "../../icons.js";
import { cx as r } from "../../internal/cx.js";
import { useRowOverflow as i } from "./rowOverflow.js";
import { Link as a, RouterProvider as o, Tab as s, TabList as c, TabPanel as l, Tabs as u, useLocale as d } from "react-aria-components";
import { jsx as f, jsxs as p } from "react/jsx-runtime";
// src/components/Tabs/Tabs.tsx
var m = 999, h = (e, r) => /* @__PURE__ */ f("svg", {
	className: r,
	viewBox: n,
	fill: "currentColor",
	"aria-hidden": "true",
	children: /* @__PURE__ */ f("path", { d: t(e) })
});
function g({ badge: e }) {
	let { locale: t } = d(), n = new Intl.NumberFormat(t), r = e.count === void 0 ? void 0 : e.count > m ? `${n.format(m)}+` : n.format(e.count), i = e.status ?? "neutral";
	return /* @__PURE__ */ p("span", {
		className: "kit-tabs__badge",
		"data-status": i,
		"data-dot": r === void 0 && i === "neutral" ? "" : void 0,
		"aria-hidden": "true",
		children: [i === "error" && h("error", "kit-tabs__badge-glyph"), r]
	});
}
function _({ children: e, count: t, badge: n }) {
	let { locale: r } = d(), i = n ? void 0 : t;
	return /* @__PURE__ */ p("span", {
		className: "kit-tabs__content",
		children: [
			/* @__PURE__ */ f("span", {
				className: "kit-tabs__label",
				children: e
			}),
			i !== void 0 && " ",
			i !== void 0 && /* @__PURE__ */ f("span", {
				className: "kit-tabs__count",
				children: new Intl.NumberFormat(r).format(i)
			}),
			n && " ",
			n && /* @__PURE__ */ f(g, { badge: n })
		]
	});
}
function v({ variant: e = "primary", onSelectionChange: t, className: n, ...i }) {
	return /* @__PURE__ */ f(u, {
		...i,
		onSelectionChange: t && ((e) => t(String(e))),
		className: r("kit-tabs", n),
		"data-variant": e
	});
}
function y({ className: e, ...t }) {
	return /* @__PURE__ */ f(c, {
		...t,
		className: r("kit-tabs__list", e)
	});
}
function b({ children: e, count: t, className: n, ...i }) {
	return /* @__PURE__ */ f(s, {
		...i,
		className: r("kit-tabs__tab", n),
		children: /* @__PURE__ */ f(_, {
			count: t,
			children: e
		})
	});
}
function x({ className: e, ...t }) {
	return /* @__PURE__ */ f(l, {
		...t,
		className: r("kit-tabs__panel", e)
	});
}
var S = /*#__PURE__*/ Object.assign(v, {
	List: y,
	Tab: b,
	Panel: x
});
function C({ label: t, variant: n = "primary", items: s, current: c, onNavigate: l, keepCurrentInView: u = n === "primary", overflowHint: d = "auto", className: m, ref: g }) {
	let { rowRef: v, edges: y, page: b } = i(e, c, u, "[aria-current=\"page\"]"), x = d === "auto", S = (e) => x && /* @__PURE__ */ f("button", {
		type: "button",
		tabIndex: -1,
		"aria-hidden": "true",
		className: "kit-tab-links__scroll",
		"data-toward": e,
		onClick: () => b(e),
		children: h(e === "start" ? "chevron_left" : "chevron_right", "kit-tab-links__scroll-glyph")
	}), C = /* @__PURE__ */ p("div", {
		className: "kit-tab-links__row",
		"data-overflow-start": x && y.start || void 0,
		"data-overflow-end": x && y.end || void 0,
		children: [
			S("start"),
			/* @__PURE__ */ f("ul", {
				ref: v,
				className: "kit-tabs__list",
				children: s.map((e) => /* @__PURE__ */ f("li", {
					className: "kit-tabs__entry",
					children: /* @__PURE__ */ f(a, {
						href: e.href,
						"aria-current": e.id === c ? "page" : void 0,
						"aria-label": e.badge ? `${e.label}, ${e.badge.label}` : void 0,
						className: "kit-tabs__tab",
						children: /* @__PURE__ */ f(_, {
							count: e.count,
							badge: e.badge,
							children: e.label
						})
					})
				}, e.id))
			}),
			S("end")
		]
	}), w = (e) => s.find((t) => t.href === e)?.id;
	return /* @__PURE__ */ f("nav", {
		ref: g,
		"aria-label": t,
		className: r("kit-tabs", "kit-tab-links", m),
		"data-variant": n,
		children: l ? /* @__PURE__ */ f(o, {
			navigate: (e) => {
				let t = w(e);
				t !== void 0 && l(t);
			},
			children: C
		}) : C
	});
}
export { C as TabLinks, S as Tabs };
