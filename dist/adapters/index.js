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
} }, f = { watchShare: (e, t, n) => {
	let r = () => {
		let r = e.getBoundingClientRect(), i = t.getBoundingClientRect();
		i.width > 0 && i.height > 0 && n({
			width: r.width / i.width * 100,
			height: r.height / i.height * 100
		});
	}, i = typeof ResizeObserver == "function" ? new ResizeObserver(r) : void 0;
	return i?.observe(e), i?.observe(t), r(), () => i?.disconnect();
} }, p = { watchRem: (e, t) => {
	let n = e.ownerDocument.defaultView, r = () => {
		let r = n ? parseFloat(n.getComputedStyle(e.ownerDocument.documentElement).fontSize) : NaN;
		t(e.getBoundingClientRect().width / (r || 16));
	}, i = typeof ResizeObserver == "function" ? new ResizeObserver(r) : void 0;
	return i?.observe(e), i?.observe(e.ownerDocument.documentElement), r(), () => i?.disconnect();
} };
function m(e) {
	let t = e.ownerDocument.defaultView;
	for (let n = e.parentElement; n; n = n.parentElement) {
		let e = t?.getComputedStyle(n).overflowY;
		if ((e === "auto" || e === "scroll") && n.scrollHeight > n.clientHeight) return n;
	}
	return e.ownerDocument.scrollingElement;
}
var h = {
	watchVisible: (e, t) => {
		if (typeof IntersectionObserver != "function") return t(!0), () => void 0;
		let n = new IntersectionObserver((e) => t(e.some((e) => e.isIntersecting)));
		return n.observe(e), () => n.disconnect();
	},
	hold: (e) => {
		let t = e.ownerDocument, n = e.getBoundingClientRect().top, r = () => {
			n = e.getBoundingClientRect().top;
		};
		return t.addEventListener("scroll", r, {
			capture: !0,
			passive: !0
		}), {
			restore: () => {
				let t = e.getBoundingClientRect().top - n;
				Math.abs(t) >= 1 && m(e)?.scrollBy({
					top: t,
					behavior: "instant"
				}), r();
			},
			stop: () => t.removeEventListener("scroll", r, { capture: !0 })
		};
	},
	bringToTop: (e, t) => {
		let n = e.ownerDocument.defaultView?.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
		e.scrollIntoView?.({
			block: "start",
			behavior: t && !n ? "smooth" : "instant"
		});
	}
}, g = { keepClear: (e, t) => {
	if (!(e instanceof Element) || t.contains(e)) return;
	let n = e, r = n.getBoundingClientRect(), i = t.getBoundingClientRect();
	r.bottom > i.top && r.top < i.bottom && r.right > i.left && r.left < i.right && m(n)?.scrollBy({
		top: r.bottom - i.top,
		behavior: "instant"
	});
} }, _ = (e) => e.ownerDocument.defaultView?.getComputedStyle(e).direction === "rtl";
function v(e) {
	let t = Math.abs(e.scrollLeft), n = e.scrollWidth - e.clientWidth;
	return {
		start: t > 1,
		end: t < n - 1
	};
}
var y = (e) => e.ownerDocument.defaultView?.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", b = {
	watchRow: (e, t) => {
		let n = e.ownerDocument.defaultView, r = 0, i = () => {
			!r && n && (r = n.requestAnimationFrame(() => {
				r = 0, t(v(e));
			}));
		};
		e.addEventListener("scroll", i, { passive: !0 });
		let a = typeof ResizeObserver == "function" ? new ResizeObserver(i) : void 0;
		a?.observe(e);
		for (let t of e.children) a?.observe(t);
		return t(v(e)), () => {
			e.removeEventListener("scroll", i), a?.disconnect(), r && n?.cancelAnimationFrame(r);
		};
	},
	reveal: (e, t) => {
		let n = e.querySelector(t);
		if (!n) return;
		let r = e.ownerDocument.defaultView?.getComputedStyle(e), i = parseFloat(r?.scrollPaddingInlineStart ?? "") || 0, a = parseFloat(r?.scrollPaddingInlineEnd ?? "") || 0, [o, s] = _(e) ? [a, i] : [i, a], c = e.getBoundingClientRect(), l = n.getBoundingClientRect();
		l.left < c.left + o ? e.scrollBy?.({
			left: l.left - c.left - o,
			behavior: "auto"
		}) : l.right > c.right - s && e.scrollBy?.({
			left: l.right - c.right + s,
			behavior: "auto"
		});
	},
	page: (e, t) => {
		let n = e.clientWidth * .8, r = !_(e), i = t === "start" === r ? -n : n;
		e.scrollBy({
			left: i,
			behavior: y(e)
		});
	}
};
function x(e, t) {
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
var S = { watchWords: (e, t, n) => {
	let r = e.ownerDocument, i = r.defaultView, a = !1, o = 0, s = () => {
		a || o || !i || (o = i.requestAnimationFrame(() => {
			o = 0, n(x(e, t));
		}));
	}, c = typeof ResizeObserver == "function" ? new ResizeObserver(s) : void 0;
	return c?.observe(e), r.fonts?.ready.then(s), n(x(e, t)), () => {
		a = !0, c?.disconnect(), o && i?.cancelAnimationFrame(o);
	};
} };
export { s as browserClipboard, r as browserClock, i as browserDayClock, g as browserFloatingCover, o as browserFocus, p as browserInlineSize, h as browserListScroll, c as browserPicker, b as browserRowScroll, a as browserScheduler, d as browserScroll, f as browserShare, u as browserThemeContainer, S as browserWordMeasure };
