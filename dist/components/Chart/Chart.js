"use client";
import { browserShare as e } from "../../adapters/index.js";
import { CaptionWithAside as t } from "../../internal/Caption.js";
import { cx as n } from "../../internal/cx.js";
import { LoadingStatus as r, Placeholder as i } from "../../internal/Placeholder.js";
import { layoutChartFor as a, tickRoom as o } from "./layout.js";
import { Fragment as s, jsx as c, jsxs as l } from "react/jsx-runtime";
import { useEffect as u, useId as d, useState as f } from "react";
// src/components/Chart/Chart.tsx
var p = (e) => `${e}%`;
function m({ slot: e, series: t, formatX: n, formatY: r, missingLabel: i }) {
	return /* @__PURE__ */ l("span", {
		className: "kit-chart__readout",
		children: [/* @__PURE__ */ c("span", {
			className: "kit-chart__readout-x",
			children: n(e.x)
		}), e.ys.map((e, n) => {
			let a = e === null ? i : r(e);
			return a ? /* @__PURE__ */ l("span", {
				className: "kit-chart__readout-value",
				children: [t.length > 1 && /* @__PURE__ */ c("span", {
					className: "kit-chart__key",
					"data-series": n + 1
				}), t.length > 1 ? `${t[n].label} ${a}` : a]
			}, n) : null;
		})]
	});
}
function h({ kind: h, compact: g, loading: _, label: v, subtitle: y, headingLevel: b, series: x, formatX: S, formatY: C, missingLabel: w = "", xLabel: T, yLabel: E, emptyLabel: D, tableLabel: O, chartLabel: k, className: A, ref: j }) {
	let M = d(), N = d(), [P, F] = f(null), [I, L] = f(null), [R, z] = f();
	u(() => P && I ? e.watchShare(I, P, (e) => z((t) => t && Math.abs(t.width - e.width) < .5 && Math.abs(t.height - e.height) < .5 ? t : e)) : void 0, [P, I]);
	let { slots: B, xTicks: V, yTicks: H, paths: U, zero: W, callout: G, endLabel: K } = a(h, x, R), q = x.map((e, t) => B.findLastIndex((e) => e.ys[t] !== null)), J = x.length > 1, Y = G ? B[G.slot] : null;
	return /* @__PURE__ */ l("figure", {
		ref: j,
		className: n("kit-chart", A),
		"data-kind": h,
		"data-compact": g || void 0,
		"data-loading": _ !== void 0 || void 0,
		"aria-busy": _ !== void 0 || void 0,
		"aria-labelledby": M,
		"aria-describedby": y ? N : void 0,
		children: [/* @__PURE__ */ c(t, {
			id: M,
			label: v,
			subtitle: y,
			subtitleId: N,
			headingLevel: b,
			block: "kit-chart",
			aside: g && (B.length > 0 || _ !== void 0) ? /* @__PURE__ */ l("span", {
				className: "kit-chart__toggle-room",
				"aria-hidden": "true",
				children: [/* @__PURE__ */ c("span", { children: O }), /* @__PURE__ */ c("span", { children: k })]
			}) : void 0
		}), _ === void 0 ? B.length === 0 ? /* @__PURE__ */ c("p", {
			className: "kit-chart__empty",
			children: D
		}) : /* @__PURE__ */ l(s, { children: [
			/* @__PURE__ */ l("details", {
				className: "kit-chart__data",
				children: [/* @__PURE__ */ l("summary", {
					className: "kit-chart__toggle",
					children: [/* @__PURE__ */ c("span", {
						className: "kit-chart__toggle-table",
						children: O
					}), /* @__PURE__ */ c("span", {
						className: "kit-chart__toggle-chart",
						children: k
					})]
				}), /* @__PURE__ */ c("div", {
					className: "kit-chart__table-scroll",
					role: "region",
					"aria-label": v,
					tabIndex: 0,
					children: /* @__PURE__ */ l("table", {
						className: "kit-chart__table",
						children: [
							/* @__PURE__ */ c("caption", {
								className: "kit-chart__table-caption",
								children: v
							}),
							/* @__PURE__ */ c("thead", { children: /* @__PURE__ */ l("tr", { children: [/* @__PURE__ */ c("th", {
								scope: "col",
								children: T
							}), x.map((e, t) => /* @__PURE__ */ c("th", {
								scope: "col",
								children: e.label
							}, t))] }) }),
							/* @__PURE__ */ c("tbody", { children: B.map((e, t) => /* @__PURE__ */ l("tr", { children: [/* @__PURE__ */ c("th", {
								scope: "row",
								children: S(e.x)
							}), e.ys.map((e, t) => /* @__PURE__ */ c("td", { children: e === null ? w : C(e) }, t))] }, t)) })
						]
					})
				})]
			}),
			J && /* @__PURE__ */ c("ul", {
				className: "kit-chart__legend",
				children: x.map((e, t) => /* @__PURE__ */ l("li", {
					className: "kit-chart__legend-item",
					children: [/* @__PURE__ */ c("span", {
						className: "kit-chart__key",
						"data-series": t + 1,
						"aria-hidden": "true"
					}), e.label]
				}, t))
			}),
			E && /* @__PURE__ */ c("p", {
				className: "kit-chart__y-label",
				children: E
			}),
			/* @__PURE__ */ l("div", {
				className: "kit-chart__frame",
				"aria-hidden": "true",
				"data-callout": Y && h === "bar" || void 0,
				style: { "--_kit-chart-readout-full": x.length + 1 },
				children: [
					Y && h === "bar" && /* @__PURE__ */ c("div", {
						className: "kit-chart__callout-row",
						children: /* @__PURE__ */ c("span", {
							className: "kit-chart__callout",
							"data-align": Y.at < 50 ? "start" : "end",
							style: {
								insetInlineStart: p(Y.at),
								maxInlineSize: p(Y.at < 50 ? 100 - Y.at : Y.at)
							},
							children: `${C(Y.ys[0])} · ${S(Y.x)}`
						})
					}),
					/* @__PURE__ */ c("div", {
						className: "kit-chart__y-axis",
						children: H.map((e) => /* @__PURE__ */ c("span", {
							className: "kit-chart__tick",
							style: { insetBlockEnd: p(e.at) },
							children: C(e.value)
						}, e.value))
					}),
					/* @__PURE__ */ l("div", {
						ref: F,
						className: "kit-chart__plot",
						children: [
							H.map((e) => /* @__PURE__ */ c("span", {
								className: "kit-chart__grid",
								"data-baseline": e.value === 0 || void 0,
								style: { insetBlockEnd: p(e.at) }
							}, e.value)),
							h === "line" && /* @__PURE__ */ c("svg", {
								className: "kit-chart__lines",
								viewBox: "0 0 100 100",
								preserveAspectRatio: "none",
								children: U.map((e, t) => /* @__PURE__ */ c("path", {
									className: "kit-chart__line",
									"data-series": t + 1,
									d: e,
									vectorEffect: "non-scaling-stroke"
								}, t))
							}),
							B.map((e, t) => /* @__PURE__ */ l("span", {
								className: "kit-chart__slot",
								"data-last": t === B.length - 1 || void 0,
								style: { inlineSize: p(e.to - e.from) },
								children: [
									/* @__PURE__ */ c("span", {
										className: "kit-chart__crosshair",
										style: h === "line" ? { insetInlineStart: p(e.at) } : {
											insetInlineStart: p(e.from),
											inlineSize: p(e.to - e.from)
										}
									}),
									e.heights.map((n, r) => {
										if (n === null) return null;
										if (h === "line") return /* @__PURE__ */ c("span", {
											className: "kit-chart__marker",
											"data-series": r + 1,
											"data-alone": e.alone[r] || void 0,
											"data-end": q[r] === t || void 0,
											style: {
												insetInlineStart: p(e.at),
												insetBlockEnd: p(n)
											}
										}, r);
										let i = {
											"--_kit-chart-from": e.from,
											"--_kit-chart-to": e.to,
											"--_kit-chart-index": r,
											"--_kit-chart-count": e.heights.length,
											insetBlockEnd: p(Math.min(n, W)),
											blockSize: p(Math.abs(n - W))
										};
										return /* @__PURE__ */ c("span", {
											className: "kit-chart__bar",
											"data-series": r + 1,
											"data-negative": n < W || void 0,
											"data-zero": e.ys[r] === 0 || void 0,
											style: i
										}, r);
									}),
									/* @__PURE__ */ c(m, {
										slot: e,
										series: x,
										formatX: S,
										formatY: C,
										missingLabel: w
									})
								]
							}, t)),
							Y && h === "line" && /* @__PURE__ */ c("span", {
								ref: L,
								className: "kit-chart__callout",
								"data-align": Y.at < 50 ? "start" : "end",
								"data-side": K.side,
								style: {
									insetInlineStart: p(Y.at),
									insetBlockEnd: p(Y.heights[0] + (K.side ? -K.shift : K.shift)),
									maxInlineSize: p(Y.at < 50 ? 100 - Y.at : Y.at)
								},
								children: C(Y.ys[0])
							})
						]
					}),
					/* @__PURE__ */ c("div", {
						className: "kit-chart__x-axis",
						style: {
							"--_kit-chart-tick-room": o(V),
							"--_kit-chart-tick-span": V.length > 1 ? V.at(-1).at - V[0].at : 100
						},
						children: V.map((e, t) => /* @__PURE__ */ c("span", {
							className: "kit-chart__tick",
							"data-edge": t === 0 ? "start" : t === V.length - 1 ? "end" : void 0,
							"data-minor": t % 2 == 1 && t !== V.length - 1 || void 0,
							"data-before-end": t > 0 && t === V.length - 2 || void 0,
							style: { insetInlineStart: p(e.at) },
							children: S(e.value)
						}, t))
					})
				]
			})
		] }) : /* @__PURE__ */ l("div", {
			className: "kit-chart__loading",
			style: { "--_kit-chart-readout-full": Math.max(x.length, 1) + 1 },
			children: [/* @__PURE__ */ c(r, { words: _ }), /* @__PURE__ */ c(i, { className: "kit-chart__placeholder" })]
		})]
	});
}
function g(e) {
	return /* @__PURE__ */ c(h, {
		kind: "line",
		...e
	});
}
function _(e) {
	return /* @__PURE__ */ c(h, {
		kind: "bar",
		...e
	});
}
export { _ as BarChart, g as LineChart };
