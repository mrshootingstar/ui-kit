"use client";
import { Placeholder as e } from "../../internal/Placeholder.js";
import { Link as t, VisuallyHidden as n } from "react-aria-components";
import { jsx as r, jsxs as i } from "react/jsx-runtime";
// src/components/DataTable/Stacked.tsx
var a = (e) => e == null || e === "" || typeof e == "boolean";
function o(e, t) {
	return e.stackedRole ? e.stackedRole : t === 0 ? "title" : e.numeric ? "figure" : "line";
}
function s({ caption: s, columns: c, rows: l, placeholders: u = 0, idOf: d, contentOf: f, rowHref: p, currentRowId: m, spanOf: h, sortDescriptor: g, sortLabels: _, order: v }) {
	let y = c.map((e, t) => ({
		column: e,
		role: o(e, t)
	})), b = y.find((e) => e.role === "title")?.column ?? c[0], x = y.filter((e) => e.role === "line").map((e) => e.column), S = g?.column, C = y.filter((e) => e.role === "figure").map((e) => e.column).sort((e, t) => Number(t.key === S) - Number(e.key === S));
	return /* @__PURE__ */ i("ul", {
		className: "kit-data-table__cards",
		"aria-label": s,
		children: [Array.from({ length: u }, (t, n) => /* @__PURE__ */ i("li", {
			className: "kit-data-table__card",
			"data-placeholder": !0,
			children: [/* @__PURE__ */ r(e, { className: "kit-data-table__placeholder kit-data-table__card-title" }), /* @__PURE__ */ r(e, { className: "kit-data-table__placeholder kit-data-table__card-line" })]
		}, `placeholder-${n}`)), l.map((e, o) => {
			let s = d(e, o), l = m !== void 0 && s === m, u = p?.(e), w = b ? f(e, b) : null, T = h(e), E = new Set(T ? c.slice(c.findIndex((e) => e.key === T.from), c.findIndex((e) => e.key === T.to) + 1).map((e) => e.key) : []), D = (v === "columns" ? y.filter((e) => e.role === "line" || e.role === "figure") : [...x.map((e) => ({
				column: e,
				role: "line"
			})), ...C.map((e) => ({
				column: e,
				role: "figure"
			}))]).filter((t) => !E.has(t.column.key) && !a(f(e, t.column)));
			return /* @__PURE__ */ i("li", {
				className: "kit-data-table__card",
				"data-current": l || void 0,
				"data-link": u ? !0 : void 0,
				children: [
					u ? /* @__PURE__ */ r(t, {
						href: u,
						className: "kit-data-table__card-title kit-data-table__card-link",
						"aria-current": l ? "true" : void 0,
						children: w
					}) : /* @__PURE__ */ r("span", {
						className: "kit-data-table__card-title",
						"aria-current": l ? "true" : void 0,
						children: w
					}),
					T && /* @__PURE__ */ r("p", {
						className: "kit-data-table__card-span",
						children: T.content
					}),
					D.length > 0 && /* @__PURE__ */ r("dl", {
						className: "kit-data-table__card-fields",
						children: D.map(({ column: t, role: a }) => a === "line" ? /* @__PURE__ */ i("div", {
							className: "kit-data-table__card-line",
							children: [/* @__PURE__ */ r("dt", { children: t.header }), /* @__PURE__ */ r("dd", { children: f(e, t) })]
						}, t.key) : /* @__PURE__ */ i("div", {
							className: "kit-data-table__card-figure",
							"data-sorted": t.key === S || void 0,
							children: [/* @__PURE__ */ i("dt", { children: [t.header, t.key === S && g && /* @__PURE__ */ r(n, {
								elementType: "span",
								children: `, ${_[g.direction]}`
							})] }), /* @__PURE__ */ r("dd", { children: f(e, t) })]
						}, t.key))
					})
				]
			}, s);
		})]
	});
}
export { s as Stacked, o as roleOf };
