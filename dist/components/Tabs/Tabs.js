"use client";
import { cx as e } from "../../internal/cx.js";
import { Link as t, RouterProvider as n, Tab as r, TabList as i, TabPanel as a, Tabs as o, useLocale as s } from "react-aria-components";
import { jsx as c, jsxs as l } from "react/jsx-runtime";
// src/components/Tabs/Tabs.tsx
function u({ children: e, count: t }) {
	let { locale: n } = s();
	return /* @__PURE__ */ l("span", {
		className: "kit-tabs__content",
		children: [
			/* @__PURE__ */ c("span", {
				className: "kit-tabs__label",
				children: e
			}),
			t !== void 0 && " ",
			t !== void 0 && /* @__PURE__ */ c("span", {
				className: "kit-tabs__count",
				children: new Intl.NumberFormat(n).format(t)
			})
		]
	});
}
function d({ variant: t = "primary", onSelectionChange: n, className: r, ...i }) {
	return /* @__PURE__ */ c(o, {
		...i,
		onSelectionChange: n && ((e) => n(String(e))),
		className: e("kit-tabs", r),
		"data-variant": t
	});
}
function f({ className: t, ...n }) {
	return /* @__PURE__ */ c(i, {
		...n,
		className: e("kit-tabs__list", t)
	});
}
function p({ children: t, count: n, className: i, ...a }) {
	return /* @__PURE__ */ c(r, {
		...a,
		className: e("kit-tabs__tab", i),
		children: /* @__PURE__ */ c(u, {
			count: n,
			children: t
		})
	});
}
function m({ className: t, ...n }) {
	return /* @__PURE__ */ c(a, {
		...n,
		className: e("kit-tabs__panel", t)
	});
}
var h = /*#__PURE__*/ Object.assign(d, {
	List: f,
	Tab: p,
	Panel: m
});
function g({ label: r, variant: i = "primary", items: a, current: o, onNavigate: s, className: l, ref: d }) {
	let f = /* @__PURE__ */ c("ul", {
		className: "kit-tabs__list",
		children: a.map((e) => /* @__PURE__ */ c("li", {
			className: "kit-tabs__entry",
			children: /* @__PURE__ */ c(t, {
				href: e.href,
				"aria-current": e.id === o ? "page" : void 0,
				className: "kit-tabs__tab",
				children: /* @__PURE__ */ c(u, {
					count: e.count,
					children: e.label
				})
			})
		}, e.id))
	}), p = (e) => a.find((t) => t.href === e)?.id;
	return /* @__PURE__ */ c("nav", {
		ref: d,
		"aria-label": r,
		className: e("kit-tabs", "kit-tab-links", l),
		"data-variant": i,
		children: s ? /* @__PURE__ */ c(n, {
			navigate: (e) => {
				let t = p(e);
				t !== void 0 && s(t);
			},
			children: f
		}) : f
	});
}
export { g as TabLinks, h as Tabs };
