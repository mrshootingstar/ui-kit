"use client";
import { IconButton as e } from "../IconButton/IconButton.js";
import { cx as t } from "../../internal/cx.js";
import { Mark as n } from "../../internal/Mark.js";
import { Cell as r, Column as i, Row as a, Table as o, TableBody as s, TableHeader as c, useLocale as l } from "react-aria-components";
import { Fragment as u, jsx as d, jsxs as f } from "react/jsx-runtime";
// src/components/DataTable/DataTable.tsx
var p = ({ start: e, end: t, total: n }) => `${e}–${t} of ${n}`, m = (e) => /* @__PURE__ */ d("tr", {
	...e,
	"aria-current": "true"
}), h = (e) => e.align ?? (e.numeric ? "end" : "start");
function g(e, t) {
	if (t.render) return t.render(e);
	let n = e[t.key];
	return n == null || typeof n == "boolean" ? null : typeof n == "string" || typeof n == "number" ? n : String(n);
}
function _({ page: t, pageSize: r, total: i, onPageChange: a, previousLabel: o = "Previous page", nextLabel: s = "Next page", rangeLabel: c = p }) {
	let { locale: u } = l(), m = new Intl.NumberFormat(u), h = i === 0 ? 0 : (t - 1) * r + 1, g = Math.min(t * r, i);
	return /* @__PURE__ */ f("div", {
		className: "kit-data-table__footer",
		children: [/* @__PURE__ */ d("span", {
			className: "kit-data-table__range",
			"aria-live": "polite",
			children: c({
				start: m.format(h),
				end: m.format(g),
				total: m.format(i)
			})
		}), /* @__PURE__ */ f("div", {
			className: "kit-data-table__paging",
			children: [/* @__PURE__ */ d(e, {
				label: o,
				className: "kit-data-table__previous",
				isDisabled: t <= 1,
				onPress: () => a(t - 1),
				icon: /* @__PURE__ */ d(n, {
					kind: "chevron",
					className: "kit-data-table__previous-mark"
				})
			}), /* @__PURE__ */ d(e, {
				label: s,
				className: "kit-data-table__next",
				isDisabled: g >= i,
				onPress: () => a(t + 1),
				icon: /* @__PURE__ */ d(n, {
					kind: "chevron",
					className: "kit-data-table__next-mark"
				})
			})]
		})]
	});
}
function v({ caption: e, columns: l, rows: p, getRowId: v, rowHref: y, currentRowId: b, sortDescriptor: x, onSortChange: S, pagination: C, className: w, ref: T }) {
	return /* @__PURE__ */ f("div", {
		ref: T,
		className: t("kit-data-table", w),
		children: [/* @__PURE__ */ d("div", {
			className: "kit-data-table__scroller",
			children: /* @__PURE__ */ f(o, {
				"aria-label": e,
				className: "kit-data-table__table",
				sortDescriptor: x,
				onSortChange: S && ((e) => S({
					column: String(e.column),
					direction: e.direction
				})),
				children: [/* @__PURE__ */ d(c, {
					className: "kit-data-table__head",
					children: l.map((e, t) => /* @__PURE__ */ d(i, {
						id: e.key,
						isRowHeader: t === 0,
						allowsSorting: e.sortable,
						className: "kit-data-table__column",
						"data-align": h(e),
						children: /* @__PURE__ */ f("span", {
							className: "kit-data-table__column-content",
							children: [/* @__PURE__ */ d("span", {
								className: "kit-data-table__column-label",
								children: e.header
							}), e.sortable && /* @__PURE__ */ d(n, {
								kind: "chevron",
								className: "kit-data-table__sort-mark"
							})]
						})
					}, e.key))
				}), /* @__PURE__ */ d(s, {
					className: "kit-data-table__body",
					children: p.map((e, t) => {
						let n = v ? v(e) : t, i = b !== void 0 && n === b;
						return /* @__PURE__ */ d(a, {
							id: n,
							href: y?.(e),
							className: "kit-data-table__row",
							"data-current": i || void 0,
							render: i ? m : void 0,
							children: l.map((t) => {
								let n = g(e, t);
								return /* @__PURE__ */ d(r, {
									className: "kit-data-table__cell",
									"data-align": h(t),
									"data-numeric": t.numeric || void 0,
									"data-truncate": t.truncate || void 0,
									children: t.truncate ? ({ isHovered: e, isFocusVisible: t }) => /* @__PURE__ */ f(u, { children: [/* @__PURE__ */ d("span", {
										className: "kit-data-table__text",
										children: n
									}), (e || t) && /* @__PURE__ */ d("span", {
										className: "kit-data-table__reveal",
										"aria-hidden": "true",
										children: n
									})] }) : n
								}, t.key);
							})
						}, n);
					})
				})]
			})
		}), C && /* @__PURE__ */ d(_, { ...C })]
	});
}
export { v as DataTable };
