"use client";
import { CaptionWithAside as e } from "../../internal/Caption.js";
import { cx as t } from "../../internal/cx.js";
import { LoadingStatus as n, Placeholder as r } from "../../internal/Placeholder.js";
import { layoutChart as i, placeEndLabel as a, tickRoom as o } from "./layout.js";
import { Fragment as s, jsx as c, jsxs as l } from "react/jsx-runtime";
import { useId as u } from "react";
// src/components/Chart/Chart.tsx
var d = (e) => `${e}%`;
function f({ slot: e, series: t, formatX: n, formatY: r, missingLabel: i }) {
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
function p({ kind: p, compact: m, loading: h, label: g, subtitle: _, headingLevel: v, series: y, formatX: b, formatY: x, missingLabel: S = "", xLabel: C, yLabel: w, emptyLabel: T, tableLabel: E, chartLabel: D, className: O, ref: k }) {
	let A = u(), j = u(), { slots: M, xTicks: N, yTicks: P, paths: F, zero: I, callout: L } = i(p, y), R = y.map((e, t) => M.findLastIndex((e) => e.ys[t] !== null)), z = y.length > 1, B = L ? M[L.slot] : null, V = B && p === "line" ? a(B.heights[0], P.map((e) => e.at), L.side) : null;
	return /* @__PURE__ */ l("figure", {
		ref: k,
		className: t("kit-chart", O),
		"data-kind": p,
		"data-compact": m || void 0,
		"data-loading": h !== void 0 || void 0,
		"aria-busy": h !== void 0 || void 0,
		"aria-labelledby": A,
		"aria-describedby": _ ? j : void 0,
		children: [/* @__PURE__ */ c(e, {
			id: A,
			label: g,
			subtitle: _,
			subtitleId: j,
			headingLevel: v,
			block: "kit-chart",
			aside: m && (M.length > 0 || h !== void 0) ? /* @__PURE__ */ l("span", {
				className: "kit-chart__toggle-room",
				"aria-hidden": "true",
				children: [/* @__PURE__ */ c("span", { children: E }), /* @__PURE__ */ c("span", { children: D })]
			}) : void 0
		}), h === void 0 ? M.length === 0 ? /* @__PURE__ */ c("p", {
			className: "kit-chart__empty",
			children: T
		}) : /* @__PURE__ */ l(s, { children: [
			/* @__PURE__ */ l("details", {
				className: "kit-chart__data",
				children: [/* @__PURE__ */ l("summary", {
					className: "kit-chart__toggle",
					children: [/* @__PURE__ */ c("span", {
						className: "kit-chart__toggle-table",
						children: E
					}), /* @__PURE__ */ c("span", {
						className: "kit-chart__toggle-chart",
						children: D
					})]
				}), /* @__PURE__ */ c("div", {
					className: "kit-chart__table-scroll",
					role: "region",
					"aria-label": g,
					tabIndex: 0,
					children: /* @__PURE__ */ l("table", {
						className: "kit-chart__table",
						children: [
							/* @__PURE__ */ c("caption", {
								className: "kit-chart__table-caption",
								children: g
							}),
							/* @__PURE__ */ c("thead", { children: /* @__PURE__ */ l("tr", { children: [/* @__PURE__ */ c("th", {
								scope: "col",
								children: C
							}), y.map((e, t) => /* @__PURE__ */ c("th", {
								scope: "col",
								children: e.label
							}, t))] }) }),
							/* @__PURE__ */ c("tbody", { children: M.map((e, t) => /* @__PURE__ */ l("tr", { children: [/* @__PURE__ */ c("th", {
								scope: "row",
								children: b(e.x)
							}), e.ys.map((e, t) => /* @__PURE__ */ c("td", { children: e === null ? S : x(e) }, t))] }, t)) })
						]
					})
				})]
			}),
			z && /* @__PURE__ */ c("ul", {
				className: "kit-chart__legend",
				children: y.map((e, t) => /* @__PURE__ */ l("li", {
					className: "kit-chart__legend-item",
					children: [/* @__PURE__ */ c("span", {
						className: "kit-chart__key",
						"data-series": t + 1,
						"aria-hidden": "true"
					}), e.label]
				}, t))
			}),
			w && /* @__PURE__ */ c("p", {
				className: "kit-chart__y-label",
				children: w
			}),
			/* @__PURE__ */ l("div", {
				className: "kit-chart__frame",
				"aria-hidden": "true",
				"data-callout": B && p === "bar" || void 0,
				style: { "--_kit-chart-readout-full": y.length + 1 },
				children: [
					B && p === "bar" && /* @__PURE__ */ c("div", {
						className: "kit-chart__callout-row",
						children: /* @__PURE__ */ c("span", {
							className: "kit-chart__callout",
							"data-align": B.at < 50 ? "start" : "end",
							style: {
								insetInlineStart: d(B.at),
								maxInlineSize: d(B.at < 50 ? 100 - B.at : B.at)
							},
							children: `${x(B.ys[0])} · ${b(B.x)}`
						})
					}),
					/* @__PURE__ */ c("div", {
						className: "kit-chart__y-axis",
						children: P.map((e) => /* @__PURE__ */ c("span", {
							className: "kit-chart__tick",
							style: { insetBlockEnd: d(e.at) },
							children: x(e.value)
						}, e.value))
					}),
					/* @__PURE__ */ l("div", {
						className: "kit-chart__plot",
						children: [
							P.map((e) => /* @__PURE__ */ c("span", {
								className: "kit-chart__grid",
								"data-baseline": e.value === 0 || void 0,
								style: { insetBlockEnd: d(e.at) }
							}, e.value)),
							p === "line" && /* @__PURE__ */ c("svg", {
								className: "kit-chart__lines",
								viewBox: "0 0 100 100",
								preserveAspectRatio: "none",
								children: F.map((e, t) => /* @__PURE__ */ c("path", {
									className: "kit-chart__line",
									"data-series": t + 1,
									d: e,
									vectorEffect: "non-scaling-stroke"
								}, t))
							}),
							M.map((e, t) => /* @__PURE__ */ l("span", {
								className: "kit-chart__slot",
								"data-last": t === M.length - 1 || void 0,
								style: { inlineSize: d(e.to - e.from) },
								children: [
									/* @__PURE__ */ c("span", {
										className: "kit-chart__crosshair",
										style: p === "line" ? { insetInlineStart: d(e.at) } : {
											insetInlineStart: d(e.from),
											inlineSize: d(e.to - e.from)
										}
									}),
									e.heights.map((n, r) => {
										if (n === null) return null;
										if (p === "line") return /* @__PURE__ */ c("span", {
											className: "kit-chart__marker",
											"data-series": r + 1,
											"data-alone": e.alone[r] || void 0,
											"data-end": R[r] === t || void 0,
											style: {
												insetInlineStart: d(e.at),
												insetBlockEnd: d(n)
											}
										}, r);
										let i = {
											"--_kit-chart-from": e.from,
											"--_kit-chart-to": e.to,
											"--_kit-chart-index": r,
											"--_kit-chart-count": e.heights.length,
											insetBlockEnd: d(Math.min(n, I)),
											blockSize: d(Math.abs(n - I))
										};
										return /* @__PURE__ */ c("span", {
											className: "kit-chart__bar",
											"data-series": r + 1,
											"data-negative": n < I || void 0,
											"data-zero": e.ys[r] === 0 || void 0,
											style: i
										}, r);
									}),
									/* @__PURE__ */ c(f, {
										slot: e,
										series: y,
										formatX: b,
										formatY: x,
										missingLabel: S
									})
								]
							}, t)),
							B && p === "line" && /* @__PURE__ */ c("span", {
								className: "kit-chart__callout",
								"data-align": B.at < 50 ? "start" : "end",
								"data-side": V.side,
								style: {
									insetInlineStart: d(B.at),
									insetBlockEnd: d(B.heights[0] + (V.side ? -V.shift : V.shift)),
									maxInlineSize: d(B.at < 50 ? 100 - B.at : B.at)
								},
								children: x(B.ys[0])
							})
						]
					}),
					/* @__PURE__ */ c("div", {
						className: "kit-chart__x-axis",
						style: {
							"--_kit-chart-tick-room": o(N),
							"--_kit-chart-tick-span": N.length > 1 ? N.at(-1).at - N[0].at : 100
						},
						children: N.map((e, t) => /* @__PURE__ */ c("span", {
							className: "kit-chart__tick",
							"data-edge": t === 0 ? "start" : t === N.length - 1 ? "end" : void 0,
							"data-minor": t % 2 == 1 && t !== N.length - 1 || void 0,
							"data-before-end": t > 0 && t === N.length - 2 || void 0,
							style: { insetInlineStart: d(e.at) },
							children: b(e.value)
						}, t))
					})
				]
			})
		] }) : /* @__PURE__ */ l("div", {
			className: "kit-chart__loading",
			style: { "--_kit-chart-readout-full": Math.max(y.length, 1) + 1 },
			children: [/* @__PURE__ */ c(n, { words: h }), /* @__PURE__ */ c(r, { className: "kit-chart__placeholder" })]
		})]
	});
}
function m(e) {
	return /* @__PURE__ */ c(p, {
		kind: "line",
		...e
	});
}
function h(e) {
	return /* @__PURE__ */ c(p, {
		kind: "bar",
		...e
	});
}
export { h as BarChart, m as LineChart };
