"use client";
import { scaleLinear as e } from "../../node_modules/.pnpm/d3-scale@4.0.3/node_modules/d3-scale/dist/d3-scale.js";
import { line as t } from "../../node_modules/.pnpm/d3-shape@3.2.1/node_modules/d3-shape/dist/d3-shape.js";
var n = 4, r = 6, i = .15, a = .2, o = .08;
function s(e) {
	let t = Math.min(e.length, r);
	return (t === 1 ? [0] : [...new Set(Array.from({ length: t }, (n, r) => Math.round(r * (e.length - 1) / (t - 1))))]).map((t) => ({
		value: e[t].x,
		at: e[t].at
	}));
}
var c = (e) => Math.min(100, ...e.slice(1).map((t, n) => t.at - e[n].at)), l = (e) => typeof e == "number" ? e : e.getTime();
function u(r, c) {
	if (c.length > 3) throw Error("A chart takes 1 to 3 series; fold the rest into one, or use more charts.");
	let u = /* @__PURE__ */ new Map();
	c.forEach((e, t) => {
		for (let n of e.points) {
			if (!Number.isFinite(l(n.x))) continue;
			let e = u.get(l(n.x)) ?? {
				x: n.x,
				ys: c.map(() => null)
			};
			n.y !== null && Number.isFinite(n.y) && (e.ys[t] = n.y), u.set(l(n.x), e);
		}
	});
	let d = [...u.entries()].sort(([e], [t]) => e - t).map(([, e]) => e), f = d.flatMap((e) => e.ys.filter((e) => e !== null));
	if (f.length === 0) return {
		slots: [],
		xTicks: [],
		yTicks: [],
		paths: c.map(() => ""),
		zero: 0,
		callout: null
	};
	let p = Math.min(...f), m = Math.max(...f), g = p === m, _ = f.every(Number.isInteger), v = r === "bar" || g ? [Math.min(0, p), Math.max(0, m)] : [p, m];
	v[0] === v[1] && (v[1] = v[0] + 1);
	let y = e().domain(v).nice(n), [b, x] = y.domain();
	if (x - Math.max(...v) < i * (x - b)) {
		let e = Math.max(y.ticks(n)[1] - y.ticks(n)[0], +!!_);
		y.domain([b, x + e]);
	}
	let S = y.ticks(n).filter((e) => !_ || Number.isInteger(e)), C = d.map((e) => e.ys[0]).filter((e) => e != null), w = r === "line" && c.length === 1 && C.length > 1 && C.at(-2) > C.at(-1);
	if (w) {
		let [e, t] = y.domain(), n = C.at(-1);
		n - e < a * (t - e) && y.domain([(n - a * t) / .8, t]);
	}
	if (y.range([0, 100]), r === "line" && c.length === 1 && C.length > 0) for (let e = 0; e < 6 && !h(y(C.at(-1)), S.map((e) => y(e)), w); e += 1) {
		let [e, t] = y.domain(), n = o * (t - e);
		y.domain(w ? [e - n, t] : [e, t + n]);
	}
	let T = (e) => y(e), E = S.map((e) => ({
		value: e,
		at: T(e)
	})), D = Math.max(0, Math.min(100, T(0))), O = (e) => e.map((e) => e === null ? null : T(e)), k = (e, t) => d.map((n, r) => ({
		...n,
		at: e[r],
		from: t === void 0 ? r === 0 ? 0 : (e[r - 1] + e[r]) / 2 : r * t,
		to: t === void 0 ? r === d.length - 1 ? 100 : (e[r] + e[r + 1]) / 2 : (r + 1) * t,
		heights: O(n.ys),
		alone: n.ys.map((e, t) => e !== null && d[r - 1]?.ys[t] == null && d[r + 1]?.ys[t] == null)
	})), A = c.length === 1;
	if (r === "bar") {
		let e = 100 / d.length, t = k(d.map((t, n) => (n + .5) * e), e), n = s(t), r = m > 0 ? t.findIndex((e) => e.ys[0] === m) : -1;
		return {
			slots: t,
			xTicks: n,
			yTicks: E,
			paths: c.map(() => ""),
			zero: D,
			callout: A && r >= 0 ? {
				series: 0,
				slot: r
			} : null
		};
	}
	let j = l(d[0].x), M = l(d.at(-1).x), N = j === M ? [j - 1, M + 1] : [j, M], P = e().domain(N).range([0, 100]), F = (e) => P(l(e)), I = k(d.map((e) => F(e.x))), L = s(I), R = c.map((e, n) => t().defined((e) => e.heights[n] !== null).x((e) => e.at).y((e) => 100 - e.heights[n])(I) ?? ""), z = I.findLastIndex((e) => e.ys[0] !== null);
	return {
		slots: I,
		xTicks: L,
		yTicks: E,
		paths: R,
		zero: D,
		callout: A && z >= 0 ? {
			series: 0,
			slot: z,
			...w ? { side: "below" } : {}
		} : null
	};
}
var d = 2.5, f = 15.5, p = 1;
function m(e, t, n) {
	let r = n === "below";
	return h(e, t, r) ?? h(e, t, !r) ?? {
		...n ? { side: n } : {},
		shift: 0
	};
}
function h(e, t, n) {
	let r = 0;
	for (let i = 0; i <= t.length; i += 1) {
		let i = n ? e - r - f : e + r + d, a = n ? e - r - d : e + r + f;
		if (i < 0 || a > 100) return null;
		let o = t.filter((e) => e > i - p && e < a + p);
		if (o.length === 0) return {
			...n ? { side: "below" } : {},
			shift: r
		};
		r = n ? e - d - (Math.min(...o) - p) : Math.max(...o) + p - (e + d);
	}
	return null;
}
export { u as layoutChart, m as placeEndLabel, c as tickRoom };
