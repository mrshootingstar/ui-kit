"use client";
import { themeAttributes as e } from "../ports/index.js";
import { getLocalTimeZone as t, today as n } from "@internationalized/date";
// src/adapters/index.ts
var r = { now: () => Date.now() }, i = { today: () => n(t()).toString() }, a = { after: (e, t) => {
	let n = setTimeout(t, e);
	return () => clearTimeout(n);
} }, o = {
	isWithin: (e) => !!e?.contains(e.ownerDocument.activeElement),
	moveTo: (e) => {
		e?.isConnected && e.focus();
	},
	enteredFrom: (e, t) => t instanceof HTMLElement && !e.contains(t) ? t : null,
	leaves: (e, t) => !(t instanceof Node && e.contains(t)),
	pressFocuses: (e, t) => !(!e || e.matches(":disabled") || t instanceof Node && e.contains(t))
}, s = { writeText: async (e) => {
	await navigator.clipboard.writeText(e);
} }, c = { open: (e) => {
	try {
		e?.showPicker?.();
	} catch {}
} }, l = e.map((e) => `[${e}]`).join(", "), u = { around: (e) => {
	let t = e?.closest(l);
	return t && t !== e?.ownerDocument.documentElement ? t : void 0;
} }, d = { watchBand: (e, t, n) => {
	let r = t.ownerDocument, i = r.defaultView, a = () => {
		let r = e.getBoundingClientRect(), i = t.getBoundingClientRect();
		n({
			collapsed: i.height > 0 && i.bottom <= r.bottom + 1,
			bandSize: i.height
		});
	}, o = 0, s = () => {
		!o && i && (o = i.requestAnimationFrame(() => {
			o = 0, a();
		}));
	};
	r.addEventListener("scroll", s, {
		capture: !0,
		passive: !0
	});
	let c = typeof ResizeObserver == "function" ? new ResizeObserver(s) : void 0;
	return c?.observe(e), c?.observe(t), a(), () => {
		r.removeEventListener("scroll", s, { capture: !0 }), c?.disconnect(), o && i?.cancelAnimationFrame(o);
	};
} };
function f(e, t) {
	let n = e.ownerDocument, r = n.defaultView, i = Infinity, a = [];
	for (let o of e.querySelectorAll(t)) {
		let e = o.parentElement;
		if (e && r) {
			let t = r.getComputedStyle(e);
			i = Math.min(i, e.clientWidth - parseFloat(t.paddingInlineStart) - parseFloat(t.paddingInlineEnd));
		}
		let t = n.createElement("span");
		t.style.cssText = "position: absolute; visibility: hidden; white-space: nowrap;", o.append(t);
		for (let e of (o.textContent ?? "").split(/\s+/).filter(Boolean)) t.textContent = e, a.push(t.getBoundingClientRect().width);
		t.remove();
	}
	let o = r ? parseFloat(r.getComputedStyle(n.documentElement).fontSize) : NaN;
	return {
		availableWidth: Number.isFinite(i) ? i : 0,
		wordWidths: a,
		rootFontSize: o
	};
}
var p = { watchWords: (e, t, n) => {
	let r = e.ownerDocument, i = r.defaultView, a = !1, o = 0, s = () => {
		a || o || !i || (o = i.requestAnimationFrame(() => {
			o = 0, n(f(e, t));
		}));
	}, c = typeof ResizeObserver == "function" ? new ResizeObserver(s) : void 0;
	return c?.observe(e), r.fonts?.ready.then(s), n(f(e, t)), () => {
		a = !0, c?.disconnect(), o && i?.cancelAnimationFrame(o);
	};
} };
export { s as browserClipboard, r as browserClock, i as browserDayClock, o as browserFocus, c as browserPicker, a as browserScheduler, d as browserScroll, u as browserThemeContainer, p as browserWordMeasure };
