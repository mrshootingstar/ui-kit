"use client";
import { scaleLinear as e } from "../../node_modules/.pnpm/d3-scale@4.0.3/node_modules/d3-scale/dist/d3-scale.js";
import { line as t } from "../../node_modules/.pnpm/d3-shape@3.2.1/node_modules/d3-shape/dist/d3-shape.js";
var n = 4, r = 6, i = .15;
function a(e) {
	let t = Math.min(e.length, r);
	return (t === 1 ? [0] : [...new Set(Array.from({ length: t }, (n, r) => Math.round(r * (e.length - 1) / (t - 1))))]).map((t) => ({
		value: e[t].x,
		at: e[t].at
	}));
}
var o = (e) => Math.min(100, ...e.slice(1).map((t, n) => t.at - e[n].at)), s = (e) => typeof e == "number" ? e : e.getTime();
function c(r, o) {
	if (o.length > 3) throw Error("A chart takes 1 to 3 series; fold the rest into one, or use more charts.");
	let c = /* @__PURE__ */ new Map();
	o.forEach((e, t) => {
		for (let n of e.points) {
			if (!Number.isFinite(s(n.x))) continue;
			let e = c.get(s(n.x)) ?? {
				x: n.x,
				ys: o.map(() => null)
			};
			n.y !== null && Number.isFinite(n.y) && (e.ys[t] = n.y), c.set(s(n.x), e);
		}
	});
	let l = [...c.entries()].sort(([e], [t]) => e - t).map(([, e]) => e), u = l.flatMap((e) => e.ys.filter((e) => e !== null));
	if (u.length === 0) return {
		slots: [],
		xTicks: [],
		yTicks: [],
		paths: o.map(() => ""),
		zero: 0,
		callout: null
	};
	let d = Math.min(...u), f = Math.max(...u), p = d === f, m = u.every(Number.isInteger), h = r === "bar" || p ? [Math.min(0, d), Math.max(0, f)] : [d, f];
	h[0] === h[1] && (h[1] = h[0] + 1);
	let g = e().domain(h).nice(n), [_, v] = g.domain();
	if (v - Math.max(...h) < i * (v - _)) {
		let e = Math.max(g.ticks(n)[1] - g.ticks(n)[0], +!!m);
		g.domain([_, v + e]);
	}
	g.range([0, 100]);
	let y = (e) => g(e), b = g.ticks(n).filter((e) => !m || Number.isInteger(e)).map((e) => ({
		value: e,
		at: y(e)
	})), x = Math.max(0, Math.min(100, y(0))), S = (e) => e.map((e) => e === null ? null : y(e)), C = (e, t) => l.map((n, r) => ({
		...n,
		at: e[r],
		from: t === void 0 ? r === 0 ? 0 : (e[r - 1] + e[r]) / 2 : r * t,
		to: t === void 0 ? r === l.length - 1 ? 100 : (e[r] + e[r + 1]) / 2 : (r + 1) * t,
		heights: S(n.ys),
		alone: n.ys.map((e, t) => e !== null && l[r - 1]?.ys[t] == null && l[r + 1]?.ys[t] == null)
	})), w = o.length === 1;
	if (r === "bar") {
		let e = 100 / l.length, t = C(l.map((t, n) => (n + .5) * e), e), n = a(t), r = f > 0 ? t.findIndex((e) => e.ys[0] === f) : -1;
		return {
			slots: t,
			xTicks: n,
			yTicks: b,
			paths: o.map(() => ""),
			zero: x,
			callout: w && r >= 0 ? {
				series: 0,
				slot: r
			} : null
		};
	}
	let T = s(l[0].x), E = s(l.at(-1).x), D = T === E ? [T - 1, E + 1] : [T, E], O = e().domain(D).range([0, 100]), k = (e) => O(s(e)), A = C(l.map((e) => k(e.x))), j = a(A), M = o.map((e, n) => t().defined((e) => e.heights[n] !== null).x((e) => e.at).y((e) => 100 - e.heights[n])(A) ?? ""), N = A.findLastIndex((e) => e.ys[0] !== null);
	return {
		slots: A,
		xTicks: j,
		yTicks: b,
		paths: M,
		zero: x,
		callout: w && N >= 0 ? {
			series: 0,
			slot: N
		} : null
	};
}
export { c as layoutChart, o as tickRoom };
