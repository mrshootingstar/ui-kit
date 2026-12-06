"use client";
import { IconButton as e } from "../IconButton/IconButton.js";
import { cx as t } from "../../internal/cx.js";
import { Mark as n } from "../../internal/Mark.js";
import { Stacked as r } from "./Stacked.js";
import { Cell as i, Column as a, Row as o, Table as s, TableBody as c, TableHeader as l, useLocale as u } from "react-aria-components";
import { Fragment as d, jsx as f, jsxs as p } from "react/jsx-runtime";
// src/components/DataTable/DataTable.tsx
var m = ({ start: e, end: t, total: n }) => `${e}–${t} of ${n}`, h = {
	ascending: "sorted ascending",
	descending: "sorted descending"
}, g = (e) => /* @__PURE__ */ f("tr", {
	...e,
	"aria-current": "true"
});
function _(e, t) {
	if (!t) return null;
	let n = e.findIndex((e) => e.key === t.from), r = e.findIndex((e) => e.key === t.to);
	return n > 0 && r >= n ? {
		first: n,
		last: r
	} : null;
}
var v = (e) => e.align ?? (e.numeric ? "end" : "start");
function y(e, t) {
	if (t.render) return t.render(e);
	let n = e[t.key];
	return n == null || typeof n == "boolean" ? null : typeof n == "string" || typeof n == "number" ? n : String(n);
}
function b({ page: t, pageSize: r, total: i, onPageChange: a, previousLabel: o = "Previous page", nextLabel: s = "Next page", rangeLabel: c = m }) {
	let { locale: l } = u(), d = new Intl.NumberFormat(l), h = i === 0 ? 0 : (t - 1) * r + 1, g = Math.min(t * r, i);
	return /* @__PURE__ */ p("div", {
		className: "kit-data-table__footer",
		children: [/* @__PURE__ */ f("span", {
			className: "kit-data-table__range",
			"aria-live": "polite",
			children: c({
				start: d.format(h),
				end: d.format(g),
				total: d.format(i)
			})
		}), /* @__PURE__ */ p("div", {
			className: "kit-data-table__paging",
			children: [/* @__PURE__ */ f(e, {
				label: o,
				className: "kit-data-table__previous",
				isDisabled: t <= 1,
				onPress: () => a(t - 1),
				icon: /* @__PURE__ */ f(n, {
					kind: "chevron",
					className: "kit-data-table__previous-mark"
				})
			}), /* @__PURE__ */ f(e, {
				label: s,
				className: "kit-data-table__next",
				isDisabled: g >= i,
				onPress: () => a(t + 1),
				icon: /* @__PURE__ */ f(n, {
					kind: "chevron",
					className: "kit-data-table__next-mark"
				})
			})]
		})]
	});
}
function x({ caption: e, columns: u, rows: m, getRowId: x, rowHref: S, currentRowId: C, spanCell: w, sortDescriptor: T, onSortChange: E, pagination: D, layout: O = "table", sortLabels: k = h, cardOrder: A = "grouped", className: j, ref: M }) {
	let N = (e, t) => x ? x(e) : t, P = u.filter((e) => !e.cardOnly), F = (e) => {
		let t = w?.(e);
		return _(P, t) ? t : void 0;
	};
	return /* @__PURE__ */ p("div", {
		ref: M,
		className: t("kit-data-table", j),
		"data-layout": O,
		children: [
			O !== "table" && /* @__PURE__ */ f(r, {
				caption: e,
				columns: u,
				rows: m,
				idOf: N,
				contentOf: y,
				rowHref: S,
				currentRowId: C,
				spanOf: F,
				sortDescriptor: T,
				sortLabels: k,
				order: A
			}),
			O !== "stacked" && /* @__PURE__ */ f("div", {
				className: "kit-data-table__scroller",
				children: /* @__PURE__ */ p(s, {
					"aria-label": e,
					className: "kit-data-table__table",
					sortDescriptor: T,
					onSortChange: E && ((e) => E({
						column: String(e.column),
						direction: e.direction
					})),
					children: [/* @__PURE__ */ f(l, {
						className: "kit-data-table__head",
						children: P.map((e, t) => /* @__PURE__ */ f(a, {
							id: e.key,
							isRowHeader: t === 0,
							allowsSorting: e.sortable,
							className: "kit-data-table__column",
							"data-align": v(e),
							"data-wrap": e.wrap || void 0,
							children: /* @__PURE__ */ p("span", {
								className: "kit-data-table__column-content",
								children: [/* @__PURE__ */ f("span", {
									className: "kit-data-table__column-label",
									children: e.header
								}), e.sortable && /* @__PURE__ */ f(n, {
									kind: "chevron",
									className: "kit-data-table__sort-mark"
								})]
							})
						}, e.key))
					}), /* @__PURE__ */ f(c, {
						className: "kit-data-table__body",
						children: m.map((e, t) => {
							let n = N(e, t), r = C !== void 0 && n === C, a = F(e), s = _(P, a);
							return /* @__PURE__ */ f(o, {
								id: n,
								href: S?.(e),
								className: "kit-data-table__row",
								"data-current": r || void 0,
								render: r ? g : void 0,
								children: P.map((t, n) => {
									if (s && n > s.first && n <= s.last) return null;
									if (s && n === s.first) return /* @__PURE__ */ f(i, {
										className: "kit-data-table__cell",
										colSpan: s.last - s.first + 1,
										"data-span": !0,
										children: a.content
									}, t.key);
									let r = y(e, t);
									return /* @__PURE__ */ f(i, {
										className: "kit-data-table__cell",
										"data-align": v(t),
										"data-numeric": t.numeric || void 0,
										"data-truncate": t.truncate || void 0,
										"data-wrap": t.wrap || void 0,
										children: t.truncate ? ({ isHovered: e, isFocusVisible: t }) => /* @__PURE__ */ p(d, { children: [/* @__PURE__ */ f("span", {
											className: "kit-data-table__text",
											children: r
										}), (e || t) && /* @__PURE__ */ f("span", {
											className: "kit-data-table__reveal",
											"aria-hidden": "true",
											children: r
										})] }) : r
									}, t.key);
								})
							}, n);
						})
					})]
				})
			}),
			D && /* @__PURE__ */ f(b, { ...D })
		]
	});
}
export { x as DataTable };
