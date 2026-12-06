"use client";
import { Link as e, VisuallyHidden as t } from "react-aria-components";
import { jsx as n, jsxs as r } from "react/jsx-runtime";
// src/components/DataTable/Stacked.tsx
function i(e, t) {
	return e.stackedRole ? e.stackedRole : t === 0 ? "title" : e.numeric ? "figure" : "line";
}
function a({ caption: a, columns: o, rows: s, idOf: c, contentOf: l, rowHref: u, currentRowId: d, sortDescriptor: f, sortLabels: p }) {
	let m = o.map((e, t) => ({
		column: e,
		role: i(e, t)
	})), h = m.find((e) => e.role === "title")?.column ?? o[0], g = m.filter((e) => e.role === "line").map((e) => e.column), _ = f?.column, v = m.filter((e) => e.role === "figure").map((e) => e.column).sort((e, t) => Number(t.key === _) - Number(e.key === _));
	return /* @__PURE__ */ n("ul", {
		className: "kit-data-table__cards",
		"aria-label": a,
		children: s.map((i, a) => {
			let o = c(i, a), s = d !== void 0 && o === d, m = u?.(i), y = h ? l(i, h) : null;
			return /* @__PURE__ */ r("li", {
				className: "kit-data-table__card",
				"data-current": s || void 0,
				"data-link": m ? !0 : void 0,
				children: [m ? /* @__PURE__ */ n(e, {
					href: m,
					className: "kit-data-table__card-title kit-data-table__card-link",
					"aria-current": s ? "true" : void 0,
					children: y
				}) : /* @__PURE__ */ n("span", {
					className: "kit-data-table__card-title",
					"aria-current": s ? "true" : void 0,
					children: y
				}), (g.length > 0 || v.length > 0) && /* @__PURE__ */ r("dl", {
					className: "kit-data-table__card-fields",
					children: [g.map((e) => /* @__PURE__ */ r("div", {
						className: "kit-data-table__card-line",
						children: [/* @__PURE__ */ n("dt", { children: e.header }), /* @__PURE__ */ n("dd", { children: l(i, e) })]
					}, e.key)), v.map((e) => /* @__PURE__ */ r("div", {
						className: "kit-data-table__card-figure",
						"data-sorted": e.key === _ || void 0,
						children: [/* @__PURE__ */ r("dt", { children: [e.header, e.key === _ && f && /* @__PURE__ */ n(t, {
							elementType: "span",
							children: `, ${p[f.direction]}`
						})] }), /* @__PURE__ */ n("dd", { children: l(i, e) })]
					}, e.key))]
				})]
			}, o);
		})
	});
}
export { a as Stacked, i as roleOf };
