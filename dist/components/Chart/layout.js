"use client";
import { scaleLinear as e } from "../../node_modules/.pnpm/d3-scale@4.0.3/node_modules/d3-scale/dist/d3-scale.js";
import { line as t } from "../../node_modules/.pnpm/d3-shape@3.2.1/node_modules/d3-shape/dist/d3-shape.js";
var n = 4, r = 6, i = .15, a = .2;
function o(e) {
	let t = Math.min(e.length, r);
	return (t === 1 ? [0] : [...new Set(Array.from({ length: t }, (n, r) => Math.round(r * (e.length - 1) / (t - 1))))]).map((t) => ({
		value: e[t].x,
		at: e[t].at
	}));
}
var s = (e) => Math.min(100, ...e.slice(1).map((t, n) => t.at - e[n].at)), c = (e) => typeof e == "number" ? e : e.getTime();
function l(r, s) {
	if (s.length > 3) throw Error("A chart takes 1 to 3 series; fold the rest into one, or use more charts.");
	let l = /* @__PURE__ */ new Map();
	s.forEach((e, t) => {
		for (let n of e.points) {
			if (!Number.isFinite(c(n.x))) continue;
			let e = l.get(c(n.x)) ?? {
				x: n.x,
				ys: s.map(() => null)
			};
			n.y !== null && Number.isFinite(n.y) && (e.ys[t] = n.y), l.set(c(n.x), e);
		}
	});
	let u = [...l.entries()].sort(([e], [t]) => e - t).map(([, e]) => e), d = u.flatMap((e) => e.ys.filter((e) => e !== null));
	if (d.length === 0) return {
		slots: [],
		xTicks: [],
		yTicks: [],
		paths: s.map(() => ""),
		zero: 0,
		callout: null
	};
	let f = Math.min(...d), p = Math.max(...d), m = f === p, h = d.every(Number.isInteger), g = r === "bar" || m ? [Math.min(0, f), Math.max(0, p)] : [f, p];
	g[0] === g[1] && (g[1] = g[0] + 1);
	let _ = e().domain(g).nice(n), [v, y] = _.domain();
	if (y - Math.max(...g) < i * (y - v)) {
		let e = Math.max(_.ticks(n)[1] - _.ticks(n)[0], +!!h);
		_.domain([v, y + e]);
	}
	let b = _.ticks(n).filter((e) => !h || Number.isInteger(e)), x = u.map((e) => e.ys[0]).filter((e) => e != null), S = r === "line" && s.length === 1 && x.length > 1 && x.at(-2) > x.at(-1);
	if (S) {
		let [e, t] = _.domain(), n = x.at(-1);
		n - e < a * (t - e) && _.domain([(n - a * t) / .8, t]);
	}
	_.range([0, 100]);
	let C = (e) => _(e), w = b.map((e) => ({
		value: e,
		at: C(e)
	})), T = Math.max(0, Math.min(100, C(0))), E = (e) => e.map((e) => e === null ? null : C(e)), D = (e, t) => u.map((n, r) => ({
		...n,
		at: e[r],
		from: t === void 0 ? r === 0 ? 0 : (e[r - 1] + e[r]) / 2 : r * t,
		to: t === void 0 ? r === u.length - 1 ? 100 : (e[r] + e[r + 1]) / 2 : (r + 1) * t,
		heights: E(n.ys),
		alone: n.ys.map((e, t) => e !== null && u[r - 1]?.ys[t] == null && u[r + 1]?.ys[t] == null)
	})), O = s.length === 1;
	if (r === "bar") {
		let e = 100 / u.length, t = D(u.map((t, n) => (n + .5) * e), e), n = o(t), r = p > 0 ? t.findIndex((e) => e.ys[0] === p) : -1;
		return {
			slots: t,
			xTicks: n,
			yTicks: w,
			paths: s.map(() => ""),
			zero: T,
			callout: O && r >= 0 ? {
				series: 0,
				slot: r
			} : null
		};
	}
	let k = c(u[0].x), A = c(u.at(-1).x), j = k === A ? [k - 1, A + 1] : [k, A], M = e().domain(j).range([0, 100]), N = (e) => M(c(e)), P = D(u.map((e) => N(e.x))), F = o(P), I = s.map((e, n) => t().defined((e) => e.heights[n] !== null).x((e) => e.at).y((e) => 100 - e.heights[n])(P) ?? ""), L = P.findLastIndex((e) => e.ys[0] !== null);
	return {
		slots: P,
		xTicks: F,
		yTicks: w,
		paths: I,
		zero: T,
		callout: O && L >= 0 ? {
			series: 0,
			slot: L,
			...S ? { side: "below" } : {}
		} : null
	};
}
export { l as layoutChart, s as tickRoom };
