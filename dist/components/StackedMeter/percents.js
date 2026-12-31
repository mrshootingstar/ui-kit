"use client";
// src/components/StackedMeter/percents.ts
var e = (e) => Number.isFinite(e) && e > 0 ? e : 0;
function t(t) {
	let n = t.map(e), r = n.reduce((e, t) => e + t, 0);
	if (r === 0) return n.map(() => 0);
	let i = n.map((e) => e / r * 100), a = i.map(Math.floor), o = 100 - a.reduce((e, t) => e + t, 0), s = i.map((e, t) => ({
		index: t,
		remainder: e - a[t]
	})).sort((e, t) => t.remainder - e.remainder || e.index - t.index);
	for (let { index: e } of s.slice(0, o)) a[e] += 1;
	return a;
}
export { e as countable, t as stackedMeterPercents };
