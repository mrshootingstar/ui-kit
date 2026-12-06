"use client";
import { cx as e } from "../../internal/cx.js";
import { layoutChart as t } from "./layout.js";
import { Fragment as n, jsx as r, jsxs as i } from "react/jsx-runtime";
import { useId as a } from "react";
// src/components/Chart/Chart.tsx
var o = (e) => `${e}%`, s = (e) => e < 20 ? "start" : e > 80 ? "end" : void 0;
function c({ slot: e, series: t, formatX: n, formatY: a, missingLabel: o }) {
	return /* @__PURE__ */ i("span", {
		className: "kit-chart__readout",
		children: [/* @__PURE__ */ r("span", {
			className: "kit-chart__readout-x",
			children: n(e.x)
		}), e.ys.map((e, n) => {
			let s = e === null ? o : a(e);
			return s ? /* @__PURE__ */ i("span", {
				className: "kit-chart__readout-value",
				children: [t.length > 1 && /* @__PURE__ */ r("span", {
					className: "kit-chart__key",
					"data-series": n + 1
				}), t.length > 1 ? `${t[n].label} ${s}` : s]
			}, n) : null;
		})]
	});
}
function l({ kind: l, label: u, series: d, formatX: f, formatY: p, missingLabel: m = "", xLabel: h, yLabel: g, emptyLabel: _, tableLabel: v, chartLabel: y, className: b, ref: x }) {
	let S = a(), { slots: C, xTicks: w, yTicks: T, paths: E, zero: D, callout: O } = t(l, d), k = d.length > 1, A = O ? C[O.slot] : null;
	return /* @__PURE__ */ i("figure", {
		ref: x,
		className: e("kit-chart", b),
		"data-kind": l,
		"aria-labelledby": S,
		children: [/* @__PURE__ */ r("figcaption", {
			id: S,
			className: "kit-chart__label",
			children: u
		}), C.length === 0 ? /* @__PURE__ */ r("p", {
			className: "kit-chart__empty",
			children: _
		}) : /* @__PURE__ */ i(n, { children: [
			/* @__PURE__ */ i("details", {
				className: "kit-chart__data",
				children: [/* @__PURE__ */ i("summary", {
					className: "kit-chart__toggle",
					children: [/* @__PURE__ */ r("span", {
						className: "kit-chart__toggle-table",
						children: v
					}), /* @__PURE__ */ r("span", {
						className: "kit-chart__toggle-chart",
						children: y
					})]
				}), /* @__PURE__ */ r("div", {
					className: "kit-chart__table-scroll",
					role: "region",
					"aria-label": u,
					tabIndex: 0,
					children: /* @__PURE__ */ i("table", {
						className: "kit-chart__table",
						children: [
							/* @__PURE__ */ r("caption", {
								className: "kit-chart__table-caption",
								children: u
							}),
							/* @__PURE__ */ r("thead", { children: /* @__PURE__ */ i("tr", { children: [/* @__PURE__ */ r("th", {
								scope: "col",
								children: h
							}), d.map((e, t) => /* @__PURE__ */ r("th", {
								scope: "col",
								children: e.label
							}, t))] }) }),
							/* @__PURE__ */ r("tbody", { children: C.map((e, t) => /* @__PURE__ */ i("tr", { children: [/* @__PURE__ */ r("th", {
								scope: "row",
								children: f(e.x)
							}), e.ys.map((e, t) => /* @__PURE__ */ r("td", { children: e === null ? m : p(e) }, t))] }, t)) })
						]
					})
				})]
			}),
			k && /* @__PURE__ */ r("ul", {
				className: "kit-chart__legend",
				children: d.map((e, t) => /* @__PURE__ */ i("li", {
					className: "kit-chart__legend-item",
					children: [/* @__PURE__ */ r("span", {
						className: "kit-chart__key",
						"data-series": t + 1,
						"aria-hidden": "true"
					}), e.label]
				}, t))
			}),
			g && /* @__PURE__ */ r("p", {
				className: "kit-chart__y-label",
				children: g
			}),
			/* @__PURE__ */ i("div", {
				className: "kit-chart__frame",
				"aria-hidden": "true",
				style: { "--_kit-chart-readout-lines": d.length + 1 },
				children: [
					/* @__PURE__ */ r("div", {
						className: "kit-chart__y-axis",
						children: T.map((e) => /* @__PURE__ */ r("span", {
							className: "kit-chart__tick",
							style: { insetBlockEnd: o(e.at) },
							children: p(e.value)
						}, e.value))
					}),
					/* @__PURE__ */ i("div", {
						className: "kit-chart__plot",
						children: [
							T.map((e) => /* @__PURE__ */ r("span", {
								className: "kit-chart__grid",
								"data-baseline": e.value === 0 || void 0,
								style: { insetBlockEnd: o(e.at) }
							}, e.value)),
							l === "line" && /* @__PURE__ */ r("svg", {
								className: "kit-chart__lines",
								viewBox: "0 0 100 100",
								preserveAspectRatio: "none",
								children: E.map((e, t) => /* @__PURE__ */ r("path", {
									className: "kit-chart__line",
									"data-series": t + 1,
									d: e,
									vectorEffect: "non-scaling-stroke"
								}, t))
							}),
							C.map((e, t) => /* @__PURE__ */ i("span", {
								className: "kit-chart__slot",
								"data-last": t === C.length - 1 || void 0,
								style: { inlineSize: o(e.to - e.from) },
								children: [
									/* @__PURE__ */ r("span", {
										className: "kit-chart__crosshair",
										style: l === "line" ? { insetInlineStart: o(e.at) } : {
											insetInlineStart: o(e.from),
											inlineSize: o(e.to - e.from)
										}
									}),
									e.heights.map((t, n) => {
										if (t === null) return null;
										if (l === "line") return /* @__PURE__ */ r("span", {
											className: "kit-chart__marker",
											"data-series": n + 1,
											"data-alone": e.alone[n] || void 0,
											style: {
												insetInlineStart: o(e.at),
												insetBlockEnd: o(t)
											}
										}, n);
										let i = {
											"--_kit-chart-from": e.from,
											"--_kit-chart-to": e.to,
											"--_kit-chart-index": n,
											"--_kit-chart-count": e.heights.length,
											insetBlockEnd: o(Math.min(t, D)),
											blockSize: o(Math.abs(t - D))
										};
										return /* @__PURE__ */ r("span", {
											className: "kit-chart__bar",
											"data-series": n + 1,
											"data-negative": t < D || void 0,
											"data-zero": e.ys[n] === 0 || void 0,
											style: i
										}, n);
									}),
									/* @__PURE__ */ r(c, {
										slot: e,
										series: d,
										formatX: f,
										formatY: p,
										missingLabel: m
									})
								]
							}, t)),
							A && /* @__PURE__ */ r("span", {
								className: "kit-chart__callout",
								"data-align": s(A.at),
								style: {
									insetInlineStart: o(A.at),
									insetBlockEnd: o(Math.max(A.heights[0], D))
								},
								children: l === "bar" ? `${p(A.ys[0])} · ${f(A.x)}` : p(A.ys[0])
							})
						]
					}),
					/* @__PURE__ */ r("div", {
						className: "kit-chart__x-axis",
						children: w.map((e, t) => /* @__PURE__ */ r("span", {
							className: "kit-chart__tick",
							"data-edge": t === 0 ? "start" : t === w.length - 1 ? "end" : void 0,
							"data-minor": t % 2 == 1 && t !== w.length - 1 || void 0,
							style: { insetInlineStart: o(e.at) },
							children: f(e.value)
						}, t))
					})
				]
			})
		] })]
	});
}
function u(e) {
	return /* @__PURE__ */ r(l, {
		kind: "line",
		...e
	});
}
function d(e) {
	return /* @__PURE__ */ r(l, {
		kind: "bar",
		...e
	});
}
export { d as BarChart, u as LineChart };
