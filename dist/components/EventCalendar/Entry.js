"use client";
import { iconPath as e, iconViewBox as t } from "../../icons.js";
import { Button as n, VisuallyHidden as r } from "react-aria-components";
import { Fragment as i, jsx as a, jsxs as o } from "react/jsx-runtime";
// src/components/EventCalendar/Entry.tsx
var s = {
	scheduled: "schedule",
	"in-progress": "sync",
	done: "check",
	attention: "warning",
	draft: "edit_note",
	projected: "repeat"
};
function c({ status: n, className: r = "kit-event__glyph" }) {
	return /* @__PURE__ */ a("svg", {
		className: r,
		"data-status": n,
		viewBox: t,
		fill: "currentColor",
		"aria-hidden": "true",
		children: /* @__PURE__ */ a("path", { d: e(s[n]) })
	});
}
function l({ marks: e, max: t }) {
	if (e.length === 0) return null;
	let n = e.length > t, r = n ? e.slice(0, Math.max(0, t - 1)) : e;
	return /* @__PURE__ */ o("span", {
		className: "kit-event__marks",
		children: [r.map((e, t) => /* @__PURE__ */ a("span", {
			className: "kit-event__mark",
			children: e
		}, t)), n && /* @__PURE__ */ a("span", {
			className: "kit-event__more",
			children: `+${e.length - r.length}`
		})]
	});
}
var u = (e) => e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;
function d({ entry: e, maxMarks: t, onOpen: s, tabIndex: d, entryRef: f, onFocus: p }) {
	let m = /* @__PURE__ */ o(i, { children: [
		/* @__PURE__ */ a("span", {
			className: "kit-event__time",
			children: e.time
		}),
		/* @__PURE__ */ a("span", {
			className: "kit-event__title",
			children: e.title
		}),
		/* @__PURE__ */ a(l, {
			marks: e.marks,
			max: t
		}),
		/* @__PURE__ */ o("span", {
			className: "kit-event__status",
			children: [
				/* @__PURE__ */ a(c, { status: e.status }),
				/* @__PURE__ */ a("span", {
					className: "kit-event__status-word",
					children: e.statusLabel
				}),
				e.repeats && /* @__PURE__ */ o(i, { children: [e.status !== "projected" && /* @__PURE__ */ a(c, {
					status: "projected",
					className: "kit-event__glyph kit-event__repeats"
				}), /* @__PURE__ */ a(r, {
					elementType: "span",
					children: `, ${e.repeats}`
				})] })
			]
		})
	] }), h = {
		className: "kit-event",
		"data-status": e.status
	};
	return e.href ? /* @__PURE__ */ a("a", {
		...h,
		ref: f,
		href: e.href,
		tabIndex: d,
		onFocus: p,
		onClick: s && ((t) => {
			u(t) && (t.preventDefault(), s(e.id));
		}),
		children: m
	}) : s ? /* @__PURE__ */ a(n, {
		...h,
		ref: f,
		excludeFromTabOrder: d < 0,
		onFocus: p,
		onPress: () => s(e.id),
		children: m
	}) : /* @__PURE__ */ a("span", {
		...h,
		children: m
	});
}
export { d as DefaultEntry, c as StatusGlyph };
