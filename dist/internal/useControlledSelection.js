"use client";
import { useLayoutEffect as e, useRef as t } from "react";
// src/internal/useControlledSelection.ts
function n(n, { selection: r, onSelectionChange: i, focusOnSelect: a }, o) {
	let s = t(!1), c = r?.start, l = r?.end;
	return e(() => {
		let e = n.current, t = !s.current;
		if (s.current = !0, !e || c === void 0 || l === void 0) return;
		a && !t && o.focus.moveTo(e);
		let r = o.selection.read(e);
		(r.start !== c || r.end !== l) && o.selection.select(e, {
			start: c,
			end: l
		});
	}, [c, l]), (e) => i?.(o.selection.read(e.currentTarget));
}
export { n as useControlledSelection };
