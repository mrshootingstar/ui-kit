"use client";
import { Link as e, VisuallyHidden as t } from "react-aria-components";
import { jsx as n, jsxs as r } from "react/jsx-runtime";
// src/components/DataTable/Stacked.tsx
var i = (e) => e == null || e === "" || typeof e == "boolean";
function a(e, t) {
	return e.stackedRole ? e.stackedRole : t === 0 ? "title" : e.numeric ? "figure" : "line";
}
function o({ caption: o, columns: s, rows: c, idOf: l, contentOf: u, rowHref: d, currentRowId: f, spanOf: p, sortDescriptor: m, sortLabels: h, order: g }) {
	let _ = s.map((e, t) => ({
		column: e,
		role: a(e, t)
	})), v = _.find((e) => e.role === "title")?.column ?? s[0], y = _.filter((e) => e.role === "line").map((e) => e.column), b = m?.column, x = _.filter((e) => e.role === "figure").map((e) => e.column).sort((e, t) => Number(t.key === b) - Number(e.key === b));
	return /* @__PURE__ */ n("ul", {
		className: "kit-data-table__cards",
		"aria-label": o,
		children: c.map((a, o) => {
			let c = l(a, o), S = f !== void 0 && c === f, C = d?.(a), w = v ? u(a, v) : null, T = p(a), E = new Set(T ? s.slice(s.findIndex((e) => e.key === T.from), s.findIndex((e) => e.key === T.to) + 1).map((e) => e.key) : []), D = (g === "columns" ? _.filter((e) => e.role === "line" || e.role === "figure") : [...y.map((e) => ({
				column: e,
				role: "line"
			})), ...x.map((e) => ({
				column: e,
				role: "figure"
			}))]).filter((e) => !E.has(e.column.key) && !i(u(a, e.column)));
			return /* @__PURE__ */ r("li", {
				className: "kit-data-table__card",
				"data-current": S || void 0,
				"data-link": C ? !0 : void 0,
				children: [
					C ? /* @__PURE__ */ n(e, {
						href: C,
						className: "kit-data-table__card-title kit-data-table__card-link",
						"aria-current": S ? "true" : void 0,
						children: w
					}) : /* @__PURE__ */ n("span", {
						className: "kit-data-table__card-title",
						"aria-current": S ? "true" : void 0,
						children: w
					}),
					T && /* @__PURE__ */ n("p", {
						className: "kit-data-table__card-span",
						children: T.content
					}),
					D.length > 0 && /* @__PURE__ */ n("dl", {
						className: "kit-data-table__card-fields",
						children: D.map(({ column: e, role: i }) => i === "line" ? /* @__PURE__ */ r("div", {
							className: "kit-data-table__card-line",
							children: [/* @__PURE__ */ n("dt", { children: e.header }), /* @__PURE__ */ n("dd", { children: u(a, e) })]
						}, e.key) : /* @__PURE__ */ r("div", {
							className: "kit-data-table__card-figure",
							"data-sorted": e.key === b || void 0,
							children: [/* @__PURE__ */ r("dt", { children: [e.header, e.key === b && m && /* @__PURE__ */ n(t, {
								elementType: "span",
								children: `, ${h[m.direction]}`
							})] }), /* @__PURE__ */ n("dd", { children: u(a, e) })]
						}, e.key))
					})
				]
			}, c);
		})
	});
}
export { o as Stacked, a as roleOf };
