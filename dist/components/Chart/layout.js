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
var o = (e) => typeof e == "number" ? e : e.getTime();
function s(r, s) {
	if (s.length > 3) throw Error("A chart takes 1 to 3 series; fold the rest into one, or use more charts.");
	let c = /* @__PURE__ */ new Map();
	s.forEach((e, t) => {
		for (let n of e.points) {
			if (!Number.isFinite(o(n.x))) continue;
			let e = c.get(o(n.x)) ?? {
				x: n.x,
				ys: s.map(() => null)
			};
			n.y !== null && Number.isFinite(n.y) && (e.ys[t] = n.y), c.set(o(n.x), e);
		}
	});
	let l = [...c.entries()].sort(([e], [t]) => e - t).map(([, e]) => e), u = l.flatMap((e) => e.ys.filter((e) => e !== null));
	if (u.length === 0) return {
		slots: [],
		xTicks: [],
		yTicks: [],
		paths: s.map(() => ""),
		zero: 0,
		callout: null
	};
	let d = Math.min(...u), f = Math.max(...u), p = r === "bar" || d === f ? [Math.min(0, d), Math.max(0, f)] : [d, f];
	p[0] === p[1] && (p[1] = p[0] + 1);
	let m = e().domain(p).nice(n), [h, g] = m.domain();
	if (g - Math.max(...p) < i * (g - h)) {
		let e = m.ticks(n)[1] - m.ticks(n)[0];
		m.domain([h, g + e]);
	}
	m.range([0, 100]);
	let _ = (e) => m(e), v = m.ticks(n).map((e) => ({
		value: e,
		at: _(e)
	})), y = Math.max(0, Math.min(100, _(0))), b = (e) => e.map((e) => e === null ? null : _(e)), x = (e, t) => l.map((n, r) => ({
		...n,
		at: e[r],
		from: t === void 0 ? r === 0 ? 0 : (e[r - 1] + e[r]) / 2 : r * t,
		to: t === void 0 ? r === l.length - 1 ? 100 : (e[r] + e[r + 1]) / 2 : (r + 1) * t,
		heights: b(n.ys),
		alone: n.ys.map((e, t) => e !== null && l[r - 1]?.ys[t] == null && l[r + 1]?.ys[t] == null)
	})), S = s.length === 1;
	if (r === "bar") {
		let e = 100 / l.length, t = x(l.map((t, n) => (n + .5) * e), e), n = a(t), r = t.findIndex((e) => e.ys[0] === f);
		return {
			slots: t,
			xTicks: n,
			yTicks: v,
			paths: s.map(() => ""),
			zero: y,
			callout: S && r >= 0 ? {
				series: 0,
				slot: r
			} : null
		};
	}
	let C = o(l[0].x), w = o(l.at(-1).x), T = C === w ? [C - 1, w + 1] : [C, w], E = e().domain(T).range([0, 100]), D = (e) => E(o(e)), O = x(l.map((e) => D(e.x))), k = a(O), A = s.map((e, n) => t().defined((e) => e.heights[n] !== null).x((e) => e.at).y((e) => 100 - e.heights[n])(O) ?? ""), j = O.findLastIndex((e) => e.ys[0] !== null);
	return {
		slots: O,
		xTicks: k,
		yTicks: v,
		paths: A,
		zero: y,
		callout: S && j >= 0 ? {
			series: 0,
			slot: j
		} : null
	};
}
export { s as layoutChart };
