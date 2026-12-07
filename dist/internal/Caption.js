"use client";
import { jsx as e, jsxs as t } from "react/jsx-runtime";
// src/internal/Caption.tsx
function n({ id: t, label: n, subtitle: i, subtitleId: a, headingLevel: o, block: s }) {
	return /* @__PURE__ */ e(r, {
		id: t,
		label: n,
		subtitle: i,
		subtitleId: a,
		headingLevel: o,
		block: s
	});
}
function r({ id: n, label: r, subtitle: i, subtitleId: a, headingLevel: o, block: s, aside: c }) {
	let l = o ? `h${o}` : null;
	return /* @__PURE__ */ t("figcaption", {
		className: `${s}__caption`,
		children: [
			e(l || "span", {
				id: n,
				className: `${s}__label`,
				children: r
			}),
			i && /* @__PURE__ */ e("span", {
				id: a,
				className: `${s}__subtitle`,
				children: i
			}),
			c
		]
	});
}
export { n as Caption, r as CaptionWithAside };
