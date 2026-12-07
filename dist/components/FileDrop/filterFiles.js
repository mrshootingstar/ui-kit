"use client";
// src/components/FileDrop/filterFiles.ts
function e(e, t) {
	let n = t.trim().toLowerCase();
	if (n.startsWith(".")) return e.name.toLowerCase().endsWith(n);
	let r = e.type.toLowerCase();
	return n === "*/*" || n === "*" ? !0 : n.endsWith("/*") ? r.startsWith(n.slice(0, -1)) : r === n;
}
function t(t, { accept: n, maxSize: r }) {
	let i = {
		accepted: [],
		rejected: []
	};
	for (let a of t) n && n.length > 0 && !n.some((t) => e(a, t)) ? i.rejected.push({
		file: a,
		reason: "type"
	}) : r !== void 0 && a.size > r ? i.rejected.push({
		file: a,
		reason: "size"
	}) : i.accepted.push(a);
	return i;
}
function n(e, { multiple: n, onFiles: r, onReject: i, ...a }) {
	let { accepted: o, rejected: s } = t(n ? e : e.slice(0, 1), a);
	o.length > 0 && r(o), s.length > 0 && i?.(s);
}
export { t as filterFiles, n as sortFiles };
