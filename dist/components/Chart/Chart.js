"use client";
import { Caption as e } from "../../internal/Caption.js";
import { cx as t } from "../../internal/cx.js";
import { layoutChart as n, tickRoom as r } from "./layout.js";
import { Fragment as i, jsx as a, jsxs as o } from "react/jsx-runtime";
import { useId as s } from "react";
// src/components/Chart/Chart.tsx
var c = (e) => `${e}%`;
function l({ slot: e, series: t, formatX: n, formatY: r, missingLabel: i }) {
	return /* @__PURE__ */ o("span", {
		className: "kit-chart__readout",
		children: [/* @__PURE__ */ a("span", {
			className: "kit-chart__readout-x",
			children: n(e.x)
		}), e.ys.map((e, n) => {
			let s = e === null ? i : r(e);
			return s ? /* @__PURE__ */ o("span", {
				className: "kit-chart__readout-value",
				children: [t.length > 1 && /* @__PURE__ */ a("span", {
					className: "kit-chart__key",
					"data-series": n + 1
				}), t.length > 1 ? `${t[n].label} ${s}` : s]
			}, n) : null;
		})]
	});
}
function u({ kind: u, label: d, subtitle: f, headingLevel: p, series: m, formatX: h, formatY: g, missingLabel: _ = "", xLabel: v, yLabel: y, emptyLabel: b, tableLabel: x, chartLabel: S, className: C, ref: w }) {
	let T = s(), E = s(), { slots: D, xTicks: O, yTicks: k, paths: A, zero: j, callout: M } = n(u, m), N = m.map((e, t) => D.findLastIndex((e) => e.ys[t] !== null)), P = m.length > 1, F = M ? D[M.slot] : null;
	return /* @__PURE__ */ o("figure", {
		ref: w,
		className: t("kit-chart", C),
		"data-kind": u,
		"aria-labelledby": T,
		"aria-describedby": f ? E : void 0,
		children: [/* @__PURE__ */ a(e, {
			id: T,
			label: d,
			subtitle: f,
			subtitleId: E,
			headingLevel: p,
			block: "kit-chart"
		}), D.length === 0 ? /* @__PURE__ */ a("p", {
			className: "kit-chart__empty",
			children: b
		}) : /* @__PURE__ */ o(i, { children: [
			/* @__PURE__ */ o("details", {
				className: "kit-chart__data",
				children: [/* @__PURE__ */ o("summary", {
					className: "kit-chart__toggle",
					children: [/* @__PURE__ */ a("span", {
						className: "kit-chart__toggle-table",
						children: x
					}), /* @__PURE__ */ a("span", {
						className: "kit-chart__toggle-chart",
						children: S
					})]
				}), /* @__PURE__ */ a("div", {
					className: "kit-chart__table-scroll",
					role: "region",
					"aria-label": d,
					tabIndex: 0,
					children: /* @__PURE__ */ o("table", {
						className: "kit-chart__table",
						children: [
							/* @__PURE__ */ a("caption", {
								className: "kit-chart__table-caption",
								children: d
							}),
							/* @__PURE__ */ a("thead", { children: /* @__PURE__ */ o("tr", { children: [/* @__PURE__ */ a("th", {
								scope: "col",
								children: v
							}), m.map((e, t) => /* @__PURE__ */ a("th", {
								scope: "col",
								children: e.label
							}, t))] }) }),
							/* @__PURE__ */ a("tbody", { children: D.map((e, t) => /* @__PURE__ */ o("tr", { children: [/* @__PURE__ */ a("th", {
								scope: "row",
								children: h(e.x)
							}), e.ys.map((e, t) => /* @__PURE__ */ a("td", { children: e === null ? _ : g(e) }, t))] }, t)) })
						]
					})
				})]
			}),
			P && /* @__PURE__ */ a("ul", {
				className: "kit-chart__legend",
				children: m.map((e, t) => /* @__PURE__ */ o("li", {
					className: "kit-chart__legend-item",
					children: [/* @__PURE__ */ a("span", {
						className: "kit-chart__key",
						"data-series": t + 1,
						"aria-hidden": "true"
					}), e.label]
				}, t))
			}),
			y && /* @__PURE__ */ a("p", {
				className: "kit-chart__y-label",
				children: y
			}),
			/* @__PURE__ */ o("div", {
				className: "kit-chart__frame",
				"aria-hidden": "true",
				"data-callout": F && u === "bar" || void 0,
				style: { "--_kit-chart-readout-lines": m.length + 1 },
				children: [
					F && u === "bar" && /* @__PURE__ */ a("div", {
						className: "kit-chart__callout-row",
						children: /* @__PURE__ */ a("span", {
							className: "kit-chart__callout",
							"data-align": F.at < 50 ? "start" : "end",
							style: {
								insetInlineStart: c(F.at),
								maxInlineSize: c(F.at < 50 ? 100 - F.at : F.at)
							},
							children: `${g(F.ys[0])} · ${h(F.x)}`
						})
					}),
					/* @__PURE__ */ a("div", {
						className: "kit-chart__y-axis",
						children: k.map((e) => /* @__PURE__ */ a("span", {
							className: "kit-chart__tick",
							style: { insetBlockEnd: c(e.at) },
							children: g(e.value)
						}, e.value))
					}),
					/* @__PURE__ */ o("div", {
						className: "kit-chart__plot",
						children: [
							k.map((e) => /* @__PURE__ */ a("span", {
								className: "kit-chart__grid",
								"data-baseline": e.value === 0 || void 0,
								style: { insetBlockEnd: c(e.at) }
							}, e.value)),
							u === "line" && /* @__PURE__ */ a("svg", {
								className: "kit-chart__lines",
								viewBox: "0 0 100 100",
								preserveAspectRatio: "none",
								children: A.map((e, t) => /* @__PURE__ */ a("path", {
									className: "kit-chart__line",
									"data-series": t + 1,
									d: e,
									vectorEffect: "non-scaling-stroke"
								}, t))
							}),
							D.map((e, t) => /* @__PURE__ */ o("span", {
								className: "kit-chart__slot",
								"data-last": t === D.length - 1 || void 0,
								style: { inlineSize: c(e.to - e.from) },
								children: [
									/* @__PURE__ */ a("span", {
										className: "kit-chart__crosshair",
										style: u === "line" ? { insetInlineStart: c(e.at) } : {
											insetInlineStart: c(e.from),
											inlineSize: c(e.to - e.from)
										}
									}),
									e.heights.map((n, r) => {
										if (n === null) return null;
										if (u === "line") return /* @__PURE__ */ a("span", {
											className: "kit-chart__marker",
											"data-series": r + 1,
											"data-alone": e.alone[r] || void 0,
											"data-end": N[r] === t || void 0,
											style: {
												insetInlineStart: c(e.at),
												insetBlockEnd: c(n)
											}
										}, r);
										let i = {
											"--_kit-chart-from": e.from,
											"--_kit-chart-to": e.to,
											"--_kit-chart-index": r,
											"--_kit-chart-count": e.heights.length,
											insetBlockEnd: c(Math.min(n, j)),
											blockSize: c(Math.abs(n - j))
										};
										return /* @__PURE__ */ a("span", {
											className: "kit-chart__bar",
											"data-series": r + 1,
											"data-negative": n < j || void 0,
											"data-zero": e.ys[r] === 0 || void 0,
											style: i
										}, r);
									}),
									/* @__PURE__ */ a(l, {
										slot: e,
										series: m,
										formatX: h,
										formatY: g,
										missingLabel: _
									})
								]
							}, t)),
							F && u === "line" && /* @__PURE__ */ a("span", {
								className: "kit-chart__callout",
								"data-align": F.at < 50 ? "start" : "end",
								"data-side": M?.side,
								style: {
									insetInlineStart: c(F.at),
									insetBlockEnd: c(F.heights[0]),
									maxInlineSize: c(F.at < 50 ? 100 - F.at : F.at)
								},
								children: g(F.ys[0])
							})
						]
					}),
					/* @__PURE__ */ a("div", {
						className: "kit-chart__x-axis",
						style: {
							"--_kit-chart-tick-room": r(O),
							"--_kit-chart-tick-span": O.length > 1 ? O.at(-1).at - O[0].at : 100
						},
						children: O.map((e, t) => /* @__PURE__ */ a("span", {
							className: "kit-chart__tick",
							"data-edge": t === 0 ? "start" : t === O.length - 1 ? "end" : void 0,
							"data-minor": t % 2 == 1 && t !== O.length - 1 || void 0,
							"data-before-end": t > 0 && t === O.length - 2 || void 0,
							style: { insetInlineStart: c(e.at) },
							children: h(e.value)
						}, t))
					})
				]
			})
		] })]
	});
}
function d(e) {
	return /* @__PURE__ */ a(u, {
		kind: "line",
		...e
	});
}
function f(e) {
	return /* @__PURE__ */ a(u, {
		kind: "bar",
		...e
	});
}
export { f as BarChart, d as LineChart };
