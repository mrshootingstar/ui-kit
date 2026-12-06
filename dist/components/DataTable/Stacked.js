"use client";
import { Link as e, VisuallyHidden as t } from "react-aria-components";
import { jsx as n, jsxs as r } from "react/jsx-runtime";
// src/components/DataTable/Stacked.tsx
function i(e, t) {
	return e.stackedRole ? e.stackedRole : t === 0 ? "title" : e.numeric ? "figure" : "line";
}
function a({ caption: a, columns: o, rows: s, idOf: c, contentOf: l, rowHref: u, currentRowId: d, spanOf: f, sortDescriptor: p, sortLabels: m, order: h }) {
	let g = o.map((e, t) => ({
		column: e,
		role: i(e, t)
	})), _ = g.find((e) => e.role === "title")?.column ?? o[0], v = g.filter((e) => e.role === "line").map((e) => e.column), y = p?.column, b = g.filter((e) => e.role === "figure").map((e) => e.column).sort((e, t) => Number(t.key === y) - Number(e.key === y));
	return /* @__PURE__ */ n("ul", {
		className: "kit-data-table__cards",
		"aria-label": a,
		children: s.map((i, a) => {
			let s = c(i, a), x = d !== void 0 && s === d, S = u?.(i), C = _ ? l(i, _) : null, w = f(i), T = new Set(w ? o.slice(o.findIndex((e) => e.key === w.from), o.findIndex((e) => e.key === w.to) + 1).map((e) => e.key) : []), E = (h === "columns" ? g.filter((e) => e.role === "line" || e.role === "figure") : [...v.map((e) => ({
				column: e,
				role: "line"
			})), ...b.map((e) => ({
				column: e,
				role: "figure"
			}))]).filter((e) => !T.has(e.column.key));
			return /* @__PURE__ */ r("li", {
				className: "kit-data-table__card",
				"data-current": x || void 0,
				"data-link": S ? !0 : void 0,
				children: [
					S ? /* @__PURE__ */ n(e, {
						href: S,
						className: "kit-data-table__card-title kit-data-table__card-link",
						"aria-current": x ? "true" : void 0,
						children: C
					}) : /* @__PURE__ */ n("span", {
						className: "kit-data-table__card-title",
						"aria-current": x ? "true" : void 0,
						children: C
					}),
					w && /* @__PURE__ */ n("p", {
						className: "kit-data-table__card-span",
						children: w.content
					}),
					E.length > 0 && /* @__PURE__ */ n("dl", {
						className: "kit-data-table__card-fields",
						children: E.map(({ column: e, role: a }) => a === "line" ? /* @__PURE__ */ r("div", {
							className: "kit-data-table__card-line",
							children: [/* @__PURE__ */ n("dt", { children: e.header }), /* @__PURE__ */ n("dd", { children: l(i, e) })]
						}, e.key) : /* @__PURE__ */ r("div", {
							className: "kit-data-table__card-figure",
							"data-sorted": e.key === y || void 0,
							children: [/* @__PURE__ */ r("dt", { children: [e.header, e.key === y && p && /* @__PURE__ */ n(t, {
								elementType: "span",
								children: `, ${m[p.direction]}`
							})] }), /* @__PURE__ */ n("dd", { children: l(i, e) })]
						}, e.key))
					})
				]
			}, s);
		})
	});
}
export { a as Stacked, i as roleOf };
