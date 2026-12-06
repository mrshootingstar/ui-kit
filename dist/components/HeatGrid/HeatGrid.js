"use client";
import { Caption as e } from "../../internal/Caption.js";
import { cx as t } from "../../internal/cx.js";
import { heatStep as n, heatSteps as r } from "./steps.js";
import { VisuallyHidden as i } from "react-aria-components";
import { Fragment as a, jsx as o, jsxs as s } from "react/jsx-runtime";
import { useId as c } from "react";
// src/components/HeatGrid/HeatGrid.tsx
var l = (e, t) => e.map((e, n) => ({
	label: e,
	short: t?.[n]
}));
function u({ header: e }) {
	return e.short ? /* @__PURE__ */ s(a, { children: [/* @__PURE__ */ o("span", {
		"aria-hidden": "true",
		children: e.short
	}), /* @__PURE__ */ o(i, {
		elementType: "span",
		children: e.label
	})] }) : e.label;
}
function d(e, t, n, r) {
	let i = e.map((e, r) => ({
		header: e,
		cells: Array.from({ length: n }, (e, n) => t(r, n))
	})), a = (e) => e.cells.every((e) => e?.value == null), o = [];
	for (let e = 0; e < i.length;) {
		let t = e;
		for (; r && t + 1 < i.length && a(i[e]) && a(i[t + 1]);) t += 1;
		t > e ? o.push({
			kind: "fold",
			header: r(i[e].header.label, i[t].header.label)
		}) : o.push({
			kind: "row",
			...i[e]
		}), e = t + 1;
	}
	return o;
}
function f({ form: e, headers: t, lines: r, labelId: c, legendId: l, steps: d, figures: f }) {
	return /* @__PURE__ */ s("table", {
		className: "kit-heat-grid__table",
		"data-form": e,
		"aria-labelledby": c,
		"aria-describedby": l,
		children: [/* @__PURE__ */ o("thead", { children: /* @__PURE__ */ s("tr", { children: [/* @__PURE__ */ o("td", {}), t.map((e, t) => /* @__PURE__ */ o("th", {
			scope: "col",
			className: "kit-heat-grid__header",
			children: /* @__PURE__ */ o(u, { header: e })
		}, t))] }) }), /* @__PURE__ */ o("tbody", { children: r.map((e, r) => /* @__PURE__ */ o("tr", { children: e.kind === "fold" ? /* @__PURE__ */ o("th", {
			scope: "row",
			className: "kit-heat-grid__header kit-heat-grid__fold",
			"data-step": "empty",
			"data-fold": !0,
			colSpan: t.length + 1,
			children: e.header
		}) : /* @__PURE__ */ s(a, { children: [/* @__PURE__ */ o("th", {
			scope: "row",
			className: "kit-heat-grid__header",
			children: /* @__PURE__ */ o(u, { header: e.header })
		}), e.cells.map((e, t) => {
			let r = f === "all" || e?.marked;
			return /* @__PURE__ */ o("td", {
				className: "kit-heat-grid__cell",
				"data-step": n(e?.value ?? null, d),
				"data-marked": e?.marked || void 0,
				children: r ? e?.label ?? "" : /* @__PURE__ */ o(i, {
					elementType: "span",
					children: e?.label ?? ""
				})
			}, t);
		})] }) }, r)) })]
	});
}
function p({ label: n, subtitle: i, headingLevel: a, rows: u, columns: p, shortRows: h, shortColumns: g, figures: _ = "all", cells: v, formatValue: y, legendLabel: b, missingLabel: x, emptyRunLabel: S, className: C, ref: w }) {
	let T = c(), E = c(), D = c(), O = v.flatMap((e) => e.map((e) => e.value).filter((e) => e !== null)), k = r(Math.max(0, ...O)), A = O.some((e) => !(e > 0)), j = u.some((e, t) => p.some((e, n) => v[t]?.[n]?.value == null)), M = p.length > u.length, N = l(u, h), P = l(p, g);
	return /* @__PURE__ */ s("figure", {
		ref: w,
		className: t("kit-heat-grid", C),
		"data-turns": M || void 0,
		"data-figures": _,
		"aria-labelledby": T,
		"aria-describedby": i ? E : void 0,
		children: [
			/* @__PURE__ */ o(e, {
				id: T,
				label: n,
				subtitle: i,
				subtitleId: E,
				headingLevel: a,
				block: "kit-heat-grid"
			}),
			/* @__PURE__ */ s("div", {
				className: "kit-heat-grid__scroll",
				role: "region",
				"aria-labelledby": T,
				tabIndex: 0,
				children: [/* @__PURE__ */ o(f, {
					form: "wide",
					headers: P,
					lines: d(N, (e, t) => v[e]?.[t], p.length, S),
					labelId: T,
					legendId: D,
					steps: k,
					figures: _
				}), M && /* @__PURE__ */ o(f, {
					form: "turned",
					headers: N,
					lines: d(P, (e, t) => v[t]?.[e], u.length, S),
					labelId: T,
					legendId: D,
					steps: k,
					figures: _
				})]
			}),
			/* @__PURE__ */ s("div", {
				className: "kit-heat-grid__legend",
				id: D,
				children: [/* @__PURE__ */ o("span", {
					className: "kit-heat-grid__legend-label",
					children: b
				}), /* @__PURE__ */ s("ul", {
					className: "kit-heat-grid__keys",
					children: [j && x && /* @__PURE__ */ s("li", {
						className: "kit-heat-grid__key-item",
						children: [/* @__PURE__ */ o("span", {
							className: "kit-heat-grid__key",
							"data-step": "empty",
							"aria-hidden": "true"
						}), x]
					}), k.filter((e) => e.step !== "none" || A).map((e) => /* @__PURE__ */ s("li", {
						className: "kit-heat-grid__key-item",
						children: [/* @__PURE__ */ o("span", {
							className: "kit-heat-grid__key",
							"data-step": e.step,
							"aria-hidden": "true"
						}), m(e, y)]
					}, e.step))]
				})]
			})
		]
	});
}
function m(e, t) {
	return e.from === e.to ? t(e.from) : `${t(e.from)}–${t(e.to)}`;
}
export { p as HeatGrid };
