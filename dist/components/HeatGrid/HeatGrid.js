"use client";
import { cx as e } from "../../internal/cx.js";
import { heatStep as t, heatSteps as n } from "./steps.js";
import { jsx as r, jsxs as i } from "react/jsx-runtime";
import { useId as a } from "react";
// src/components/HeatGrid/HeatGrid.tsx
function o(e, t, n, r) {
	let i = e.map((e, r) => ({
		header: e,
		cells: Array.from({ length: n }, (e, n) => t(r, n))
	})), a = (e) => e.cells.every((e) => e?.value == null), o = [];
	for (let e = 0; e < i.length;) {
		let t = e;
		for (; r && t + 1 < i.length && a(i[e]) && a(i[t + 1]);) t += 1;
		t > e ? o.push({
			kind: "fold",
			header: r(i[e].header, i[t].header)
		}) : o.push({
			kind: "row",
			...i[e]
		}), e = t + 1;
	}
	return o;
}
function s({ form: e, headers: n, lines: a, labelId: o, legendId: s, steps: c }) {
	return /* @__PURE__ */ i("table", {
		className: "kit-heat-grid__table",
		"data-form": e,
		"aria-labelledby": o,
		"aria-describedby": s,
		children: [/* @__PURE__ */ r("thead", { children: /* @__PURE__ */ i("tr", { children: [/* @__PURE__ */ r("td", {}), n.map((e, t) => /* @__PURE__ */ r("th", {
			scope: "col",
			className: "kit-heat-grid__header",
			children: e
		}, t))] }) }), /* @__PURE__ */ r("tbody", { children: a.map((e, a) => /* @__PURE__ */ i("tr", { children: [/* @__PURE__ */ r("th", {
			scope: "row",
			className: "kit-heat-grid__header",
			children: e.header
		}), e.kind === "fold" ? /* @__PURE__ */ r("td", {
			className: "kit-heat-grid__cell",
			"data-step": "empty",
			"data-fold": !0,
			colSpan: n.length
		}) : e.cells.map((e, n) => /* @__PURE__ */ r("td", {
			className: "kit-heat-grid__cell",
			"data-step": t(e?.value ?? null, c),
			"data-marked": e?.marked || void 0,
			children: e?.label ?? ""
		}, n))] }, a)) })]
	});
}
function c({ label: t, rows: c, columns: u, cells: d, formatValue: f, legendLabel: p, missingLabel: m, emptyRunLabel: h, className: g, ref: _ }) {
	let v = a(), y = a(), b = d.flatMap((e) => e.map((e) => e.value).filter((e) => e !== null)), x = n(Math.max(0, ...b)), S = c.some((e, t) => u.some((e, n) => d[t]?.[n]?.value == null)), C = u.length > c.length;
	return /* @__PURE__ */ i("figure", {
		ref: _,
		className: e("kit-heat-grid", g),
		"data-turns": C || void 0,
		"aria-labelledby": v,
		children: [
			/* @__PURE__ */ r("figcaption", {
				id: v,
				className: "kit-heat-grid__label",
				children: t
			}),
			/* @__PURE__ */ i("div", {
				className: "kit-heat-grid__scroll",
				role: "region",
				"aria-labelledby": v,
				tabIndex: 0,
				children: [/* @__PURE__ */ r(s, {
					form: "wide",
					headers: u,
					lines: o(c, (e, t) => d[e]?.[t], u.length, h),
					labelId: v,
					legendId: y,
					steps: x
				}), C && /* @__PURE__ */ r(s, {
					form: "turned",
					headers: c,
					lines: o(u, (e, t) => d[t]?.[e], c.length, h),
					labelId: v,
					legendId: y,
					steps: x
				})]
			}),
			/* @__PURE__ */ i("div", {
				className: "kit-heat-grid__legend",
				id: y,
				children: [/* @__PURE__ */ r("span", {
					className: "kit-heat-grid__legend-label",
					children: p
				}), /* @__PURE__ */ i("ul", {
					className: "kit-heat-grid__keys",
					children: [S && m && /* @__PURE__ */ i("li", {
						className: "kit-heat-grid__key-item",
						children: [/* @__PURE__ */ r("span", {
							className: "kit-heat-grid__key",
							"data-step": "empty",
							"aria-hidden": "true"
						}), m]
					}), x.map((e) => /* @__PURE__ */ i("li", {
						className: "kit-heat-grid__key-item",
						children: [/* @__PURE__ */ r("span", {
							className: "kit-heat-grid__key",
							"data-step": e.step,
							"aria-hidden": "true"
						}), l(e, f)]
					}, e.step))]
				})]
			})
		]
	});
}
function l(e, t) {
	return e.from === e.to ? t(e.from) : `${t(e.from)}–${t(e.to)}`;
}
export { c as HeatGrid };
