"use client";
import { cx as e } from "../../internal/cx.js";
import { Button as t } from "../Button/Button.js";
import { filterFiles as n } from "./filterFiles.js";
import { DropZone as r, FileTrigger as i, isFileDropItem as a } from "react-aria-components";
import { jsx as o, jsxs as s } from "react/jsx-runtime";
// src/components/FileDrop/FileDrop.tsx
function c({ accept: c, multiple: l = !1, maxSize: u, onFiles: d, onReject: f, label: p, buttonLabel: m, dropLabel: h, children: g, className: _, ref: v }) {
	let y = (e) => {
		let { accepted: t, rejected: r } = n(l ? e : e.slice(0, 1), {
			accept: c,
			maxSize: u
		});
		t.length > 0 && d(t), r.length > 0 && f?.(r);
	};
	return /* @__PURE__ */ s(r, {
		ref: v,
		"aria-label": p,
		getDropOperation: () => "copy",
		onDrop: async (e) => {
			y(await Promise.all(e.items.filter(a).map((e) => e.getFile())));
		},
		className: e("kit-file-drop", _),
		children: [
			/* @__PURE__ */ o("div", {
				className: "kit-file-drop__action",
				children: /* @__PURE__ */ o(i, {
					acceptedFileTypes: c,
					allowsMultiple: l,
					onSelect: (e) => y(e ? Array.from(e) : []),
					children: /* @__PURE__ */ o(t, {
						variant: "tonal",
						children: m
					})
				})
			}),
			g,
			/* @__PURE__ */ o("div", {
				className: "kit-file-drop__overlay",
				"aria-hidden": "true",
				children: /* @__PURE__ */ o("span", {
					className: "kit-file-drop__label",
					children: h ?? p
				})
			})
		]
	});
}
export { c as FileDrop };
