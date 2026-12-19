"use client";
// src/components/Snackbar/parts/state.ts
var e = {
	min: 4e3,
	default: 6e3,
	max: 1e4
}, t = {
	shown: null,
	remainingMs: null,
	runningSince: null,
	holds: {
		hover: !1,
		focus: !1
	},
	lastKey: 0
};
function n(t) {
	return t === null ? null : t === void 0 || !Number.isFinite(t) ? e.default : Math.min(e.max, Math.max(e.min, t));
}
var r = (e) => e.holds.hover || e.holds.focus, i = (e) => e.shown !== null && e.remainingMs !== null && !r(e);
function a(e, t) {
	return e.runningSince === null || e.remainingMs === null ? e : {
		...e,
		remainingMs: Math.max(0, e.remainingMs - (t - e.runningSince)),
		runningSince: null
	};
}
function o(e, t) {
	return e.runningSince === null && i(e) ? {
		...e,
		runningSince: t
	} : e;
}
function s(e, t, r) {
	let i = e.lastKey + 1;
	return o({
		...e,
		shown: {
			...t,
			key: i
		},
		remainingMs: n(t.durationMs),
		runningSince: null,
		lastKey: i
	}, r);
}
function c(e, t, n, r) {
	if (e.holds[t] === n) return e;
	let i = a(e, r);
	return o({
		...i,
		holds: {
			...i.holds,
			[t]: n
		}
	}, r);
}
function l(e, t, n) {
	return e.holds.focus && !t ? c(e, "focus", !1, n) : e;
}
function u(e) {
	return {
		...t,
		lastKey: e.lastKey
	};
}
function d(e, t) {
	return e.runningSince === null || e.remainingMs === null ? null : Math.max(0, e.remainingMs - (t - e.runningSince));
}
export { n as clampDuration, u as close, t as initialSnackbarState, d as msUntilExpiry, l as releaseLostFocus, c as setHold, s as show, e as snackbarDuration };
