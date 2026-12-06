"use client";
import { Link as e, VisuallyHidden as t } from "react-aria-components";
import { jsx as n, jsxs as r } from "react/jsx-runtime";
// src/components/DataTable/Stacked.tsx
function i(e, t) {
	return e.stackedRole ? e.stackedRole : t === 0 ? "title" : e.numeric ? "figure" : "line";
}
function a({ caption: a, columns: o, rows: s, idOf: c, contentOf: l, rowHref: u, currentRowId: d, spanOf: f, sortDescriptor: p, sortLabels: m }) {
	let h = o.map((e, t) => ({
		column: e,
		role: i(e, t)
	})), g = h.find((e) => e.role === "title")?.column ?? o[0], _ = h.filter((e) => e.role === "line").map((e) => e.column), v = p?.column, y = h.filter((e) => e.role === "figure").map((e) => e.column).sort((e, t) => Number(t.key === v) - Number(e.key === v));
	return /* @__PURE__ */ n("ul", {
		className: "kit-data-table__cards",
		"aria-label": a,
		children: s.map((i, a) => {
			let s = c(i, a), h = d !== void 0 && s === d, b = u?.(i), x = g ? l(i, g) : null, S = f(i), C = new Set(S ? o.slice(o.findIndex((e) => e.key === S.from), o.findIndex((e) => e.key === S.to) + 1).map((e) => e.key) : []), w = _.filter((e) => !C.has(e.key)), T = y.filter((e) => !C.has(e.key));
			return /* @__PURE__ */ r("li", {
				className: "kit-data-table__card",
				"data-current": h || void 0,
				"data-link": b ? !0 : void 0,
				children: [
					b ? /* @__PURE__ */ n(e, {
						href: b,
						className: "kit-data-table__card-title kit-data-table__card-link",
						"aria-current": h ? "true" : void 0,
						children: x
					}) : /* @__PURE__ */ n("span", {
						className: "kit-data-table__card-title",
						"aria-current": h ? "true" : void 0,
						children: x
					}),
					S && /* @__PURE__ */ n("p", {
						className: "kit-data-table__card-span",
						children: S.content
					}),
					(w.length > 0 || T.length > 0) && /* @__PURE__ */ r("dl", {
						className: "kit-data-table__card-fields",
						children: [w.map((e) => /* @__PURE__ */ r("div", {
							className: "kit-data-table__card-line",
							children: [/* @__PURE__ */ n("dt", { children: e.header }), /* @__PURE__ */ n("dd", { children: l(i, e) })]
						}, e.key)), T.map((e) => /* @__PURE__ */ r("div", {
							className: "kit-data-table__card-figure",
							"data-sorted": e.key === v || void 0,
							children: [/* @__PURE__ */ r("dt", { children: [e.header, e.key === v && p && /* @__PURE__ */ n(t, {
								elementType: "span",
								children: `, ${m[p.direction]}`
							})] }), /* @__PURE__ */ n("dd", { children: l(i, e) })]
						}, e.key))]
					})
				]
			}, s);
		})
	});
}
export { a as Stacked, i as roleOf };
