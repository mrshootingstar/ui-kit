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
var c = (e) => Math.min(100, ...e.slice(1).map((t, n) => t.at - e[n].at)), l = (e) => typeof e == "number" ? e : e.getTime(), u = {
	width: 25,
	height: 10
};
function d(r, c, d = u) {
	if (c.length > 3) throw Error("A chart takes 1 to 3 series; fold the rest into one, or use more charts.");
	let f = /* @__PURE__ */ new Map();
	c.forEach((e, t) => {
		for (let n of e.points) {
			if (!Number.isFinite(l(n.x))) continue;
			let e = f.get(l(n.x)) ?? {
				x: n.x,
				ys: c.map(() => null)
			};
			n.y !== null && Number.isFinite(n.y) && (e.ys[t] = n.y), f.set(l(n.x), e);
		}
	});
	let p = [...f.entries()].sort(([e], [t]) => e - t).map(([, e]) => e), m = p.flatMap((e) => e.ys.filter((e) => e !== null));
	if (m.length === 0) return {
		slots: [],
		xTicks: [],
		yTicks: [],
		paths: c.map(() => ""),
		zero: 0,
		callout: null,
		endLabel: null
	};
	let h = Math.min(...m), _ = Math.max(...m), v = h === _, y = m.every(Number.isInteger), b = r === "bar" || v ? [Math.min(0, h), Math.max(0, _)] : [h, _];
	b[0] === b[1] && (b[1] = b[0] + 1);
	let x = e().domain(b).nice(n), [S, C] = x.domain();
	if (C - Math.max(...b) < i * (C - S)) {
		let e = Math.max(x.ticks(n)[1] - x.ticks(n)[0], +!!y);
		x.domain([S, C + e]);
	}
	let w = x.ticks(n).filter((e) => !y || Number.isInteger(e)), T = p.map((e) => e.ys[0]).filter((e) => e != null), E = r === "line" && c.length === 1 && T.length > 1 && T.at(-2) > T.at(-1);
	if (E) {
		let [e, t] = x.domain(), n = T.at(-1);
		n - e < a * (t - e) && x.domain([(n - a * t) / .8, t]);
	}
	x.range([0, 100]);
	let D = l(p[0].x), O = l(p.at(-1).x), k = D === O ? [D - 1, O + 1] : [D, O], A = e().domain(k).range([0, 100]), j = (e) => A(l(e)), M = r === "line" && c.length === 1 ? p.findLastIndex((e) => e.ys[0] !== null) : -1, N = null;
	if (M >= 0) {
		let e = p.map((e) => ({
			at: j(e.x),
			value: e.ys[0] ?? null
		})), t = null;
		for (let n = 0; n <= 6; n += 1) {
			let n = g(e.map((e) => ({
				at: e.at,
				height: e.value === null ? null : x(e.value)
			})), M, w.map((e) => x(e)), d, E), r = x.domain();
			if (n && (!t || n.shift < t.placed.shift) && (t = {
				placed: n,
				domain: r
			}), n && n.shift <= d.height) break;
			let [i, a] = r, s = o * (a - i);
			x.domain([i - s, a + s]);
		}
		t && x.domain(t.domain), N = t?.placed ?? null;
	}
	let P = (e) => x(e), F = w.map((e) => ({
		value: e,
		at: P(e)
	})), I = Math.max(0, Math.min(100, P(0))), L = (e) => e.map((e) => e === null ? null : P(e)), R = (e, t) => p.map((n, r) => ({
		...n,
		at: e[r],
		from: t === void 0 ? r === 0 ? 0 : (e[r - 1] + e[r]) / 2 : r * t,
		to: t === void 0 ? r === p.length - 1 ? 100 : (e[r] + e[r + 1]) / 2 : (r + 1) * t,
		heights: L(n.ys),
		alone: n.ys.map((e, t) => e !== null && p[r - 1]?.ys[t] == null && p[r + 1]?.ys[t] == null)
	})), z = c.length === 1;
	if (r === "bar") {
		let e = 100 / p.length, t = R(p.map((t, n) => (n + .5) * e), e), n = s(t), r = _ > 0 ? t.findIndex((e) => e.ys[0] === _) : -1;
		return {
			slots: t,
			xTicks: n,
			yTicks: F,
			paths: c.map(() => ""),
			zero: I,
			callout: z && r >= 0 ? {
				series: 0,
				slot: r
			} : null,
			endLabel: null
		};
	}
	let B = R(p.map((e) => j(e.x))), V = s(B), H = c.map((e, n) => t().defined((e) => e.heights[n] !== null).x((e) => e.at).y((e) => 100 - e.heights[n])(B) ?? ""), U = B.findLastIndex((e) => e.ys[0] !== null), W = N ?? {
		...E ? { side: "below" } : {},
		shift: 0
	};
	return {
		slots: B,
		xTicks: V,
		yTicks: F,
		paths: H,
		zero: I,
		callout: z && U >= 0 ? {
			series: 0,
			slot: U,
			...W.side ? { side: W.side } : {}
		} : null,
		endLabel: z && U >= 0 ? W : null
	};
}
var f = 2.5, p = 1, m = 1.5;
function h(e, t, n) {
	let r = [];
	return e.forEach((i, a) => {
		i.height !== null && i.at >= t && i.at <= n && r.push(i.height);
		let o = e[a + 1];
		if (i.height !== null && o && o.height !== null && o.at !== i.at) for (let e of [t, n]) e > i.at && e < o.at && r.push(i.height + (o.height - i.height) * (e - i.at) / (o.at - i.at));
	}), r.length > 0 ? [Math.min(...r), Math.max(...r)] : null;
}
function g(e, t, n, r, i) {
	let a = e[t], o = a.height, s = r.width + 1, [c, l] = a.at < 50 ? [a.at, a.at + s] : [a.at - s, a.at], [u, d] = h(e, c, l) ?? [o, o], g = f, _ = 4.5 + r.height, v = (e) => {
		let t = Math.max(0, e ? o - g - (u - m) : d + m - (o + g));
		for (let r = 0; r <= n.length; r += 1) {
			let r = e ? o - t - _ : o + t + g, i = e ? o - t - g : o + t + _;
			if (r < 0 || i > 100) return null;
			let a = n.filter((e) => e > r - p && e < i + p);
			if (a.length === 0) return {
				...e ? { side: "below" } : {},
				shift: t
			};
			t = e ? o - g - (Math.min(...a) - p) : Math.max(...a) + p - (o + g);
		}
		return null;
	};
	return [v(i), v(!i)].filter((e) => e !== null).sort((e, t) => e.shift - t.shift)[0] ?? null;
}
export { d as layoutChartFor, c as tickRoom };
