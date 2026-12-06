"use client";
import { Button as e } from "../Button/Button.js";
import { sortFiles as t } from "./filterFiles.js";
import { FileTrigger as n } from "react-aria-components";
import { jsx as r } from "react/jsx-runtime";
// src/components/FileDrop/FileButton.tsx
function i({ accept: i, multiple: a = !1, maxSize: o, onFiles: s, onReject: c, variant: l = "tonal", isDisabled: u, children: d, className: f }) {
	return /* @__PURE__ */ r(n, {
		acceptedFileTypes: i,
		allowsMultiple: a,
		onSelect: (e) => t(e ? Array.from(e) : [], {
			accept: i,
			maxSize: o,
			multiple: a,
			onFiles: s,
			onReject: c
		}),
		children: /* @__PURE__ */ r(e, {
			variant: l,
			isDisabled: u,
			className: f,
			children: d
		})
	});
}
export { i as FileButton };
