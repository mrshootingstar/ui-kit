"use client";
import { browserRowScroll as e } from "../../adapters/index.js";
import { iconViewBox as t } from "../../icons.js";
import { cx as n } from "../../internal/cx.js";
import { useRowOverflow as r } from "./rowOverflow.js";
import { Link as i, RouterProvider as a, Tab as o, TabList as s, TabPanel as c, Tabs as l, useLocale as u } from "react-aria-components";
import { jsx as d, jsxs as f } from "react/jsx-runtime";
// src/components/Tabs/Tabs.tsx
var p = 999, m = (e, n) => /* @__PURE__ */ d("svg", {
	className: n,
	viewBox: t,
	fill: "currentColor",
	"aria-hidden": "true",
	children: /* @__PURE__ */ d("path", { d: e })
});
function h({ badge: e }) {
	let { locale: t } = u(), n = new Intl.NumberFormat(t), r = e.count === void 0 ? void 0 : e.count > p ? `${n.format(p)}+` : n.format(e.count), i = e.status ?? "neutral";
	return /* @__PURE__ */ f("span", {
		className: "kit-tabs__badge",
		"data-status": i,
		"data-dot": r === void 0 && i === "neutral" ? "" : void 0,
		"aria-hidden": "true",
		children: [i === "error" && m("M503.5-289.48q9.5-9.48 9.5-23.5t-9.48-23.52q-9.48-9.5-23.5-9.5t-23.52 9.48q-9.5 9.48-9.5 23.5t9.48 23.52q9.48 9.5 23.5 9.5t23.52-9.48ZM453-433h60v-253h-60v253Zm27.27 353q-82.74 0-155.5-31.5Q252-143 197.5-197.5t-86-127.34Q80-397.68 80-480.5t31.5-155.66Q143-709 197.5-763t127.34-85.5Q397.68-880 480.5-880t155.66 31.5Q709-817 763-763t85.5 127Q880-563 880-480.27q0 82.74-31.5 155.5Q817-252 763-197.68q-54 54.31-127 86Q563-80 480.27-80Zm.23-60Q622-140 721-239.5t99-241Q820-622 721.19-721T480-820q-141 0-240.5 98.81T140-480q0 141 99.5 240.5t241 99.5Zm-.5-340Z", "kit-tabs__badge-glyph"), r]
	});
}
function g({ children: e, count: t, badge: n }) {
	let { locale: r } = u(), i = n ? void 0 : t;
	return /* @__PURE__ */ f("span", {
		className: "kit-tabs__content",
		children: [
			/* @__PURE__ */ d("span", {
				className: "kit-tabs__label",
				children: e
			}),
			i !== void 0 && " ",
			i !== void 0 && /* @__PURE__ */ d("span", {
				className: "kit-tabs__count",
				children: new Intl.NumberFormat(r).format(i)
			}),
			n && " ",
			n && /* @__PURE__ */ d(h, { badge: n })
		]
	});
}
function _({ variant: e = "primary", onSelectionChange: t, className: r, ...i }) {
	return /* @__PURE__ */ d(l, {
		...i,
		onSelectionChange: t && ((e) => t(String(e))),
		className: n("kit-tabs", r),
		"data-variant": e
	});
}
function v({ className: e, ...t }) {
	return /* @__PURE__ */ d(s, {
		...t,
		className: n("kit-tabs__list", e)
	});
}
function y({ children: e, count: t, className: r, ...i }) {
	return /* @__PURE__ */ d(o, {
		...i,
		className: n("kit-tabs__tab", r),
		children: /* @__PURE__ */ d(g, {
			count: t,
			children: e
		})
	});
}
function b({ className: e, ...t }) {
	return /* @__PURE__ */ d(c, {
		...t,
		className: n("kit-tabs__panel", e)
	});
}
var x = /*#__PURE__*/ Object.assign(_, {
	List: v,
	Tab: y,
	Panel: b
});
function S({ label: t, variant: o = "primary", items: s, current: c, onNavigate: l, keepCurrentInView: u = o === "primary", overflowHint: p = "auto", className: h, ref: _ }) {
	let { rowRef: v, edges: y, page: b } = r(e, c, u, "[aria-current=\"page\"]"), x = p === "auto", S = (e) => x && /* @__PURE__ */ d("button", {
		type: "button",
		tabIndex: -1,
		"aria-hidden": "true",
		className: "kit-tab-links__scroll",
		"data-toward": e,
		onClick: () => b(e),
		children: m(e === "start" ? "M561-240 320-481l241-241 43 43-198 198 198 198-43 43Z" : "M530-481 332-679l43-43 241 241-241 241-43-43 198-198Z", "kit-tab-links__scroll-glyph")
	}), C = /* @__PURE__ */ f("div", {
		className: "kit-tab-links__row",
		"data-overflow-start": x && y.start || void 0,
		"data-overflow-end": x && y.end || void 0,
		children: [
			S("start"),
			/* @__PURE__ */ d("ul", {
				ref: v,
				className: "kit-tabs__list",
				children: s.map((e) => /* @__PURE__ */ d("li", {
					className: "kit-tabs__entry",
					children: /* @__PURE__ */ d(i, {
						href: e.href,
						"aria-current": e.id === c ? "page" : void 0,
						"aria-label": e.badge ? `${e.label}, ${e.badge.label}` : void 0,
						className: "kit-tabs__tab",
						children: /* @__PURE__ */ d(g, {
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
	return /* @__PURE__ */ d("nav", {
		ref: _,
		"aria-label": t,
		className: n("kit-tabs", "kit-tab-links", h),
		"data-variant": o,
		children: l ? /* @__PURE__ */ d(a, {
			navigate: (e) => {
				let t = w(e);
				t !== void 0 && l(t);
			},
			children: C
		}) : C
	});
}
export { S as TabLinks, x as Tabs };
