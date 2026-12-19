"use client";
import { IconButton as e } from "../IconButton/IconButton.js";
import { cx as t } from "../../internal/cx.js";
import { LoadingStatus as n, Placeholder as r } from "../../internal/Placeholder.js";
import { Mark as i } from "../../internal/Mark.js";
import { Stacked as a } from "./Stacked.js";
import { Cell as o, Column as s, Row as c, Table as l, TableBody as u, TableHeader as d, VisuallyHidden as f, useLocale as p } from "react-aria-components";
import { Fragment as m, jsx as h, jsxs as g } from "react/jsx-runtime";
// src/components/DataTable/DataTable.tsx
var _ = 3, v = ({ start: e, end: t, total: n }) => `${e}–${t} of ${n}`, y = {
	ascending: "sorted ascending",
	descending: "sorted descending"
}, b = (e) => /* @__PURE__ */ h("tr", {
	...e,
	"aria-current": "true"
});
function x(e, t) {
	if (!t) return null;
	let n = e.findIndex((e) => e.key === t.from), r = e.findIndex((e) => e.key === t.to);
	return n > 0 && r >= n ? {
		first: n,
		last: r
	} : null;
}
var S = (e) => e.align ?? (e.numeric ? "end" : "start");
function C(e, t) {
	if (t.render) return t.render(e);
	let n = e[t.key];
	return n == null || typeof n == "boolean" ? null : typeof n == "string" || typeof n == "number" ? n : String(n);
}
function w({ page: t, pageSize: n, total: r, onPageChange: a, previousLabel: o = "Previous page", nextLabel: s = "Next page", rangeLabel: c = v }) {
	let { locale: l } = p(), u = new Intl.NumberFormat(l), d = r === 0 ? 0 : (t - 1) * n + 1, f = Math.min(t * n, r);
	return /* @__PURE__ */ g("div", {
		className: "kit-data-table__footer",
		children: [/* @__PURE__ */ h("span", {
			className: "kit-data-table__range",
			"aria-live": "polite",
			children: c({
				start: u.format(d),
				end: u.format(f),
				total: u.format(r)
			})
		}), /* @__PURE__ */ g("div", {
			className: "kit-data-table__paging",
			children: [/* @__PURE__ */ h(e, {
				label: o,
				className: "kit-data-table__previous",
				isDisabled: t <= 1,
				onPress: () => a(t - 1),
				icon: /* @__PURE__ */ h(i, {
					kind: "chevron",
					className: "kit-data-table__previous-mark"
				})
			}), /* @__PURE__ */ h(e, {
				label: s,
				className: "kit-data-table__next",
				isDisabled: f >= r,
				onPress: () => a(t + 1),
				icon: /* @__PURE__ */ h(i, {
					kind: "chevron",
					className: "kit-data-table__next-mark"
				})
			})]
		})]
	});
}
function T({ caption: e, columns: p, rows: v, getRowId: T, rowHref: E, currentRowId: D, spanCell: O, sortDescriptor: k, onSortChange: A, pagination: j, layout: M = "table", sortLabels: N = y, cardOrder: P = "grouped", loading: F, className: I, ref: L }) {
	let R = F !== void 0, z = (e, t) => T ? T(e) : t, B = p.filter((e) => !e.cardOnly), V = (e) => {
		let t = O?.(e);
		return x(B, t) ? t : void 0;
	};
	return /* @__PURE__ */ g("div", {
		ref: L,
		className: t("kit-data-table", I),
		"data-layout": M,
		"data-loading": R || void 0,
		"aria-busy": R || void 0,
		children: [
			R && /* @__PURE__ */ h(n, { words: F }),
			M !== "table" && /* @__PURE__ */ h(a, {
				caption: e,
				columns: p,
				rows: R ? [] : v,
				placeholders: R ? _ : 0,
				idOf: z,
				contentOf: C,
				rowHref: E,
				currentRowId: D,
				spanOf: V,
				sortDescriptor: k,
				sortLabels: N,
				order: P
			}),
			M !== "stacked" && /* @__PURE__ */ h("div", {
				className: "kit-data-table__scroller",
				children: /* @__PURE__ */ g(l, {
					"aria-label": e,
					className: "kit-data-table__table",
					sortDescriptor: k,
					onSortChange: A && ((e) => A({
						column: String(e.column),
						direction: e.direction
					})),
					children: [/* @__PURE__ */ h(d, {
						className: "kit-data-table__head",
						children: B.map((e, t) => /* @__PURE__ */ h(s, {
							id: e.key,
							isRowHeader: t === 0,
							allowsSorting: e.sortable,
							className: "kit-data-table__column",
							"data-align": S(e),
							"data-wrap": e.wrap || void 0,
							children: /* @__PURE__ */ g("span", {
								className: "kit-data-table__column-content",
								children: [/* @__PURE__ */ h("span", {
									className: "kit-data-table__column-label",
									children: e.header
								}), e.sortable && /* @__PURE__ */ h(i, {
									kind: "chevron",
									className: "kit-data-table__sort-mark"
								})]
							})
						}, e.key))
					}), /* @__PURE__ */ g(u, {
						className: "kit-data-table__body",
						children: [R && Array.from({ length: _ }, (e, t) => /* @__PURE__ */ h(c, {
							id: `placeholder-${t}`,
							className: "kit-data-table__row",
							"data-placeholder": !0,
							children: /* @__PURE__ */ g(o, {
								className: "kit-data-table__cell",
								colSpan: B.length,
								children: [/* @__PURE__ */ h(r, { className: "kit-data-table__placeholder" }), /* @__PURE__ */ h(f, {
									elementType: "span",
									children: F
								})]
							})
						}, `placeholder-${t}`)), (R ? [] : v).map((e, t) => {
							let n = z(e, t), r = D !== void 0 && n === D, i = V(e), a = x(B, i);
							return /* @__PURE__ */ h(c, {
								id: n,
								href: E?.(e),
								className: "kit-data-table__row",
								"data-current": r || void 0,
								render: r ? b : void 0,
								children: B.map((t, n) => {
									if (a && n > a.first && n <= a.last) return null;
									if (a && n === a.first) return /* @__PURE__ */ h(o, {
										className: "kit-data-table__cell",
										colSpan: a.last - a.first + 1,
										"data-span": !0,
										children: i.content
									}, t.key);
									let r = C(e, t);
									return /* @__PURE__ */ h(o, {
										className: "kit-data-table__cell",
										"data-align": S(t),
										"data-numeric": t.numeric || void 0,
										"data-truncate": t.truncate || void 0,
										"data-wrap": t.wrap || void 0,
										children: t.truncate ? ({ isHovered: e, isFocusVisible: t }) => /* @__PURE__ */ g(m, { children: [/* @__PURE__ */ h("span", {
											className: "kit-data-table__text",
											children: r
										}), (e || t) && /* @__PURE__ */ h("span", {
											className: "kit-data-table__reveal",
											"aria-hidden": "true",
											children: r
										})] }) : r
									}, t.key);
								})
							}, n);
						})]
					})]
				})
			}),
			j && /* @__PURE__ */ h(w, { ...j })
		]
	});
}
export { T as DataTable };
