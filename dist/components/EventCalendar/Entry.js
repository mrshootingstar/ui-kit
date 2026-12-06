"use client";
import { iconPath as e, iconViewBox as t } from "../../icons.js";
import { Button as n } from "react-aria-components";
import { Fragment as r, jsx as i, jsxs as a } from "react/jsx-runtime";
// src/components/EventCalendar/Entry.tsx
var o = {
	scheduled: "schedule",
	"in-progress": "sync",
	done: "check",
	attention: "warning",
	draft: "edit_note",
	projected: "repeat"
};
function s({ status: n, className: r = "kit-event__glyph" }) {
	return /* @__PURE__ */ i("svg", {
		className: r,
		"data-status": n,
		viewBox: t,
		fill: "currentColor",
		"aria-hidden": "true",
		children: /* @__PURE__ */ i("path", { d: e(o[n]) })
	});
}
function c({ marks: e, max: t }) {
	if (e.length === 0) return null;
	let n = e.length > t, r = n ? e.slice(0, Math.max(0, t - 1)) : e;
	return /* @__PURE__ */ a("span", {
		className: "kit-event__marks",
		children: [r.map((e, t) => /* @__PURE__ */ i("span", {
			className: "kit-event__mark",
			children: e
		}, t)), n && /* @__PURE__ */ i("span", {
			className: "kit-event__more",
			children: `+${e.length - r.length}`
		})]
	});
}
var l = (e) => e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;
function u({ entry: e, maxMarks: t, onOpen: o, tabIndex: u, entryRef: d, onFocus: f }) {
	let p = /* @__PURE__ */ a(r, { children: [
		/* @__PURE__ */ i("span", {
			className: "kit-event__time",
			children: e.time
		}),
		/* @__PURE__ */ i("span", {
			className: "kit-event__title",
			children: e.title
		}),
		/* @__PURE__ */ i(c, {
			marks: e.marks,
			max: t
		}),
		/* @__PURE__ */ a("span", {
			className: "kit-event__status",
			children: [/* @__PURE__ */ i(s, { status: e.status }), /* @__PURE__ */ i("span", {
				className: "kit-event__status-word",
				children: e.statusLabel
			})]
		})
	] }), m = {
		className: "kit-event",
		"data-status": e.status
	};
	return e.href ? /* @__PURE__ */ i("a", {
		...m,
		ref: d,
		href: e.href,
		tabIndex: u,
		onFocus: f,
		onClick: o && ((t) => {
			l(t) && (t.preventDefault(), o(e.id));
		}),
		children: p
	}) : o ? /* @__PURE__ */ i(n, {
		...m,
		ref: d,
		excludeFromTabOrder: u < 0,
		onFocus: f,
		onPress: () => o(e.id),
		children: p
	}) : /* @__PURE__ */ i("span", {
		...m,
		children: p
	});
}
export { u as DefaultEntry, s as StatusGlyph };
