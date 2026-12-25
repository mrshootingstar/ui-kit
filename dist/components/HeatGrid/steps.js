"use client";
function e(e) {
	let t = {
		step: "none",
		from: 0,
		to: 0
	};
	if (!(e > 0)) return [t];
	let n = e / 4;
	return [t, ...Array.from({ length: 4 }, (e, t) => ({
		step: String(t + 1),
		from: t * n,
		to: (t + 1) * n
	}))];
}
function t(e, t) {
	return e === null || Number.isNaN(e) ? "empty" : e > 0 ? t.find((t) => t.step !== "none" && e <= t.to)?.step ?? t.at(-1).step : "none";
}
export { t as heatStep, e as heatSteps };
