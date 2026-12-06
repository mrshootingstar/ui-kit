"use client";
import { CaptionWithAside as e } from "../../internal/Caption.js";
import { cx as t } from "../../internal/cx.js";
import { LoadingStatus as n, Placeholder as r } from "../../internal/Placeholder.js";
import { layoutChart as i, tickRoom as a } from "./layout.js";
import { Fragment as o, jsx as s, jsxs as c } from "react/jsx-runtime";
import { useId as l } from "react";
// src/components/Chart/Chart.tsx
var u = (e) => `${e}%`;
function d({ slot: e, series: t, formatX: n, formatY: r, missingLabel: i }) {
	return /* @__PURE__ */ c("span", {
		className: "kit-chart__readout",
		children: [/* @__PURE__ */ s("span", {
			className: "kit-chart__readout-x",
			children: n(e.x)
		}), e.ys.map((e, n) => {
			let a = e === null ? i : r(e);
			return a ? /* @__PURE__ */ c("span", {
				className: "kit-chart__readout-value",
				children: [t.length > 1 && /* @__PURE__ */ s("span", {
					className: "kit-chart__key",
					"data-series": n + 1
				}), t.length > 1 ? `${t[n].label} ${a}` : a]
			}, n) : null;
		})]
	});
}
function f({ kind: f, compact: p, loading: m, label: h, subtitle: g, headingLevel: _, series: v, formatX: y, formatY: b, missingLabel: x = "", xLabel: S, yLabel: C, emptyLabel: w, tableLabel: T, chartLabel: E, className: D, ref: O }) {
	let k = l(), A = l(), { slots: j, xTicks: M, yTicks: N, paths: P, zero: F, callout: I } = i(f, v), L = v.map((e, t) => j.findLastIndex((e) => e.ys[t] !== null)), R = v.length > 1, z = I ? j[I.slot] : null;
	return /* @__PURE__ */ c("figure", {
		ref: O,
		className: t("kit-chart", D),
		"data-kind": f,
		"data-compact": p || void 0,
		"data-loading": m !== void 0 || void 0,
		"aria-busy": m !== void 0 || void 0,
		"aria-labelledby": k,
		"aria-describedby": g ? A : void 0,
		children: [/* @__PURE__ */ s(e, {
			id: k,
			label: h,
			subtitle: g,
			subtitleId: A,
			headingLevel: _,
			block: "kit-chart",
			aside: p && (j.length > 0 || m !== void 0) ? /* @__PURE__ */ c("span", {
				className: "kit-chart__toggle-room",
				"aria-hidden": "true",
				children: [/* @__PURE__ */ s("span", { children: T }), /* @__PURE__ */ s("span", { children: E })]
			}) : void 0
		}), m === void 0 ? j.length === 0 ? /* @__PURE__ */ s("p", {
			className: "kit-chart__empty",
			children: w
		}) : /* @__PURE__ */ c(o, { children: [
			/* @__PURE__ */ c("details", {
				className: "kit-chart__data",
				children: [/* @__PURE__ */ c("summary", {
					className: "kit-chart__toggle",
					children: [/* @__PURE__ */ s("span", {
						className: "kit-chart__toggle-table",
						children: T
					}), /* @__PURE__ */ s("span", {
						className: "kit-chart__toggle-chart",
						children: E
					})]
				}), /* @__PURE__ */ s("div", {
					className: "kit-chart__table-scroll",
					role: "region",
					"aria-label": h,
					tabIndex: 0,
					children: /* @__PURE__ */ c("table", {
						className: "kit-chart__table",
						children: [
							/* @__PURE__ */ s("caption", {
								className: "kit-chart__table-caption",
								children: h
							}),
							/* @__PURE__ */ s("thead", { children: /* @__PURE__ */ c("tr", { children: [/* @__PURE__ */ s("th", {
								scope: "col",
								children: S
							}), v.map((e, t) => /* @__PURE__ */ s("th", {
								scope: "col",
								children: e.label
							}, t))] }) }),
							/* @__PURE__ */ s("tbody", { children: j.map((e, t) => /* @__PURE__ */ c("tr", { children: [/* @__PURE__ */ s("th", {
								scope: "row",
								children: y(e.x)
							}), e.ys.map((e, t) => /* @__PURE__ */ s("td", { children: e === null ? x : b(e) }, t))] }, t)) })
						]
					})
				})]
			}),
			R && /* @__PURE__ */ s("ul", {
				className: "kit-chart__legend",
				children: v.map((e, t) => /* @__PURE__ */ c("li", {
					className: "kit-chart__legend-item",
					children: [/* @__PURE__ */ s("span", {
						className: "kit-chart__key",
						"data-series": t + 1,
						"aria-hidden": "true"
					}), e.label]
				}, t))
			}),
			C && /* @__PURE__ */ s("p", {
				className: "kit-chart__y-label",
				children: C
			}),
			/* @__PURE__ */ c("div", {
				className: "kit-chart__frame",
				"aria-hidden": "true",
				"data-callout": z && f === "bar" || void 0,
				style: { "--_kit-chart-readout-lines": p ? 1 : v.length + 1 },
				children: [
					z && f === "bar" && /* @__PURE__ */ s("div", {
						className: "kit-chart__callout-row",
						children: /* @__PURE__ */ s("span", {
							className: "kit-chart__callout",
							"data-align": z.at < 50 ? "start" : "end",
							style: {
								insetInlineStart: u(z.at),
								maxInlineSize: u(z.at < 50 ? 100 - z.at : z.at)
							},
							children: `${b(z.ys[0])} · ${y(z.x)}`
						})
					}),
					/* @__PURE__ */ s("div", {
						className: "kit-chart__y-axis",
						children: N.map((e) => /* @__PURE__ */ s("span", {
							className: "kit-chart__tick",
							style: { insetBlockEnd: u(e.at) },
							children: b(e.value)
						}, e.value))
					}),
					/* @__PURE__ */ c("div", {
						className: "kit-chart__plot",
						children: [
							N.map((e) => /* @__PURE__ */ s("span", {
								className: "kit-chart__grid",
								"data-baseline": e.value === 0 || void 0,
								style: { insetBlockEnd: u(e.at) }
							}, e.value)),
							f === "line" && /* @__PURE__ */ s("svg", {
								className: "kit-chart__lines",
								viewBox: "0 0 100 100",
								preserveAspectRatio: "none",
								children: P.map((e, t) => /* @__PURE__ */ s("path", {
									className: "kit-chart__line",
									"data-series": t + 1,
									d: e,
									vectorEffect: "non-scaling-stroke"
								}, t))
							}),
							j.map((e, t) => /* @__PURE__ */ c("span", {
								className: "kit-chart__slot",
								"data-last": t === j.length - 1 || void 0,
								style: { inlineSize: u(e.to - e.from) },
								children: [
									/* @__PURE__ */ s("span", {
										className: "kit-chart__crosshair",
										style: f === "line" ? { insetInlineStart: u(e.at) } : {
											insetInlineStart: u(e.from),
											inlineSize: u(e.to - e.from)
										}
									}),
									e.heights.map((n, r) => {
										if (n === null) return null;
										if (f === "line") return /* @__PURE__ */ s("span", {
											className: "kit-chart__marker",
											"data-series": r + 1,
											"data-alone": e.alone[r] || void 0,
											"data-end": L[r] === t || void 0,
											style: {
												insetInlineStart: u(e.at),
												insetBlockEnd: u(n)
											}
										}, r);
										let i = {
											"--_kit-chart-from": e.from,
											"--_kit-chart-to": e.to,
											"--_kit-chart-index": r,
											"--_kit-chart-count": e.heights.length,
											insetBlockEnd: u(Math.min(n, F)),
											blockSize: u(Math.abs(n - F))
										};
										return /* @__PURE__ */ s("span", {
											className: "kit-chart__bar",
											"data-series": r + 1,
											"data-negative": n < F || void 0,
											"data-zero": e.ys[r] === 0 || void 0,
											style: i
										}, r);
									}),
									/* @__PURE__ */ s(d, {
										slot: e,
										series: v,
										formatX: y,
										formatY: b,
										missingLabel: x
									})
								]
							}, t)),
							z && f === "line" && /* @__PURE__ */ s("span", {
								className: "kit-chart__callout",
								"data-align": z.at < 50 ? "start" : "end",
								"data-side": I?.side,
								style: {
									insetInlineStart: u(z.at),
									insetBlockEnd: u(z.heights[0]),
									maxInlineSize: u(z.at < 50 ? 100 - z.at : z.at)
								},
								children: b(z.ys[0])
							})
						]
					}),
					/* @__PURE__ */ s("div", {
						className: "kit-chart__x-axis",
						style: {
							"--_kit-chart-tick-room": a(M),
							"--_kit-chart-tick-span": M.length > 1 ? M.at(-1).at - M[0].at : 100
						},
						children: M.map((e, t) => /* @__PURE__ */ s("span", {
							className: "kit-chart__tick",
							"data-edge": t === 0 ? "start" : t === M.length - 1 ? "end" : void 0,
							"data-minor": t % 2 == 1 && t !== M.length - 1 || void 0,
							"data-before-end": t > 0 && t === M.length - 2 || void 0,
							style: { insetInlineStart: u(e.at) },
							children: y(e.value)
						}, t))
					})
				]
			})
		] }) : /* @__PURE__ */ c("div", {
			className: "kit-chart__loading",
			style: { "--_kit-chart-readout-lines": p ? 1 : Math.max(v.length, 1) + 1 },
			children: [/* @__PURE__ */ s(n, { words: m }), /* @__PURE__ */ s(r, { className: "kit-chart__placeholder" })]
		})]
	});
}
function p(e) {
	return /* @__PURE__ */ s(f, {
		kind: "line",
		...e
	});
}
function m(e) {
	return /* @__PURE__ */ s(f, {
		kind: "bar",
		...e
	});
}
export { m as BarChart, p as LineChart };
