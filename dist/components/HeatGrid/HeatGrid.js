"use client";
import { Caption as e } from "../../internal/Caption.js";
import { cx as t } from "../../internal/cx.js";
import { LoadingStatus as n } from "../../internal/Placeholder.js";
import { heatStep as r, heatSteps as i } from "./steps.js";
import { VisuallyHidden as a } from "react-aria-components";
import { Fragment as o, jsx as s, jsxs as c } from "react/jsx-runtime";
import { useId as l } from "react";
// src/components/HeatGrid/HeatGrid.tsx
var u = (e, t) => e.map((e, n) => ({
	label: e,
	short: t?.[n]
}));
function d({ header: e, hidden: t }) {
	return t ? /* @__PURE__ */ s(a, {
		elementType: "span",
		children: e.label
	}) : e.short ? /* @__PURE__ */ c(o, { children: [/* @__PURE__ */ s("span", {
		"aria-hidden": "true",
		children: e.short
	}), /* @__PURE__ */ s(a, {
		elementType: "span",
		children: e.label
	})] }) : e.label;
}
function f(e, t, n, r) {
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
function p({ form: e, headers: t, lines: n, labelId: i, legendId: l, steps: u, figures: f, labelEvery: p = 1 }) {
	return /* @__PURE__ */ c("table", {
		className: "kit-heat-grid__table",
		"data-form": e,
		"aria-labelledby": i,
		"aria-describedby": l,
		children: [/* @__PURE__ */ s("thead", { children: /* @__PURE__ */ c("tr", { children: [/* @__PURE__ */ s("td", {}), t.map((e, t) => /* @__PURE__ */ s("th", {
			scope: "col",
			className: "kit-heat-grid__header",
			children: /* @__PURE__ */ s(d, {
				header: e,
				hidden: t % p !== 0
			})
		}, t))] }) }), /* @__PURE__ */ s("tbody", { children: n.map((e, n) => /* @__PURE__ */ s("tr", { children: e.kind === "fold" ? /* @__PURE__ */ s("th", {
			scope: "row",
			className: "kit-heat-grid__header kit-heat-grid__fold",
			"data-step": "empty",
			"data-fold": !0,
			colSpan: t.length + 1,
			children: e.header
		}) : /* @__PURE__ */ c(o, { children: [/* @__PURE__ */ s("th", {
			scope: "row",
			className: "kit-heat-grid__header",
			children: /* @__PURE__ */ s(d, { header: e.header })
		}), e.cells.map((e, t) => {
			let n = f === "all" || e?.marked;
			return /* @__PURE__ */ s("td", {
				className: "kit-heat-grid__cell",
				"data-step": r(e?.value ?? null, u),
				"data-marked": e?.marked || void 0,
				children: n ? e?.label ?? "" : /* @__PURE__ */ s(a, {
					elementType: "span",
					children: e?.label ?? ""
				})
			}, t);
		})] }) }, n)) })]
	});
}
function m({ label: r, subtitle: a, headingLevel: o, rows: d, columns: m, shortRows: g, shortColumns: _, columnLabelEvery: v, loading: y, figures: b = "all", cells: x, formatValue: S, legendLabel: C, missingLabel: w, emptyRunLabel: T, className: E, ref: D }) {
	let O = l(), k = l(), A = l(), j = x.flatMap((e) => e.map((e) => e.value).filter((e) => e !== null)), M = i(Math.max(0, ...j)), N = j.some((e) => !(e > 0)), P = d.some((e, t) => m.some((e, n) => x[t]?.[n]?.value == null)), F = m.length > d.length, I = (e, t) => y === void 0 ? x[e]?.[t] : void 0, L = u(d, g), R = u(m, _);
	return /* @__PURE__ */ c("figure", {
		ref: D,
		className: t("kit-heat-grid", E),
		"data-turns": F || void 0,
		"data-figures": b,
		"data-loading": y !== void 0 || void 0,
		"aria-busy": y !== void 0 || void 0,
		"aria-labelledby": O,
		"aria-describedby": a ? k : void 0,
		children: [
			/* @__PURE__ */ s(e, {
				id: O,
				label: r,
				subtitle: a,
				subtitleId: k,
				headingLevel: o,
				block: "kit-heat-grid"
			}),
			y !== void 0 && /* @__PURE__ */ s(n, { words: y }),
			/* @__PURE__ */ c("div", {
				className: "kit-heat-grid__scroll",
				role: "region",
				"aria-labelledby": O,
				tabIndex: 0,
				children: [/* @__PURE__ */ s(p, {
					form: "wide",
					labelEvery: Math.max(1, Math.floor(v ?? 1)),
					headers: R,
					lines: f(L, (e, t) => I(e, t), m.length, y === void 0 ? T : void 0),
					labelId: O,
					legendId: A,
					steps: M,
					figures: b
				}), F && /* @__PURE__ */ s(p, {
					form: "turned",
					headers: L,
					lines: f(R, (e, t) => I(t, e), d.length, y === void 0 ? T : void 0),
					labelId: O,
					legendId: A,
					steps: M,
					figures: b
				})]
			}),
			/* @__PURE__ */ c("div", {
				className: "kit-heat-grid__legend",
				id: A,
				children: [/* @__PURE__ */ s("span", {
					className: "kit-heat-grid__legend-label",
					children: C
				}), /* @__PURE__ */ c("ul", {
					className: "kit-heat-grid__keys",
					children: [P && w && /* @__PURE__ */ c("li", {
						className: "kit-heat-grid__key-item",
						children: [/* @__PURE__ */ s("span", {
							className: "kit-heat-grid__key",
							"data-step": "empty",
							"aria-hidden": "true"
						}), w]
					}), M.filter((e) => e.step !== "none" || N).map((e) => /* @__PURE__ */ c("li", {
						className: "kit-heat-grid__key-item",
						children: [/* @__PURE__ */ s("span", {
							className: "kit-heat-grid__key",
							"data-step": e.step,
							"aria-hidden": "true"
						}), h(e, S)]
					}, e.step))]
				})]
			})
		]
	});
}
function h(e, t) {
	return e.from === e.to ? t(e.from) : `${t(e.from)}–${t(e.to)}`;
}
export { m as HeatGrid };
