// src/components/reports/CompareReportsDialog.jsx
import { useMemo, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle
} from "@/components/ui/dialog";
import { ArrowLeftRight, ArrowUp, ArrowDown, Minus, Info } from "lucide-react";
var fmtDate = (r) => r?.createdAt ? new Date(r.createdAt).toLocaleDateString() : "N/A";
var reportLabel = (r) => `${r.title} \xB7 ${fmtDate(r)}`;
var parseNum = (v) => {
  const m = String(v ?? "").match(/[-+]?[0-9]*\.?[0-9]+/);
  return m ? parseFloat(m[0]) : null;
};
var paramsOf = (report) => {
  const map = /* @__PURE__ */ new Map();
  (report?.extractedValues || []).forEach((v) => {
    if (!v.parameterName || v.value === void 0 || v.value === null) return;
    map.set(String(v.parameterName).trim(), {
      raw: v.value,
      value: parseNum(v.value),
      unit: v.unit || "",
      range: v.referenceRange || "",
      status: v.status || ""
    });
  });
  if (map.size === 0) {
    (report?.aiHighlights || []).forEach((h) => {
      if (!h.label || h.value === void 0 || h.value === null) return;
      map.set(String(h.label).trim(), {
        raw: h.value,
        value: parseNum(h.value),
        unit: h.unit || "",
        range: h.normalRange || "",
        status: h.status || ""
      });
    });
  }
  return map;
};
var isIncreaseGood = (name) => {
  const n = name.toLowerCase();
  return n.includes("hemoglobin") || n.includes("hdl") || n.includes("platelet") || n.includes("vitamin");
};
function CompareReportsDialog({ reports = [], open, onOpenChange }) {
  const [idA, setIdA] = useState("");
  const [idB, setIdB] = useState("");
  const defaultA = reports[0]?._id;
  const defaultB = reports[1]?._id;
  const selA = reports.find((r) => r._id === (idA || defaultA));
  const selB = reports.find((r) => r._id === (idB || defaultB));
  const { rows, hasData } = useMemo(() => {
    if (!selA || !selB) return { rows: [], hasData: false };
    const mapA = paramsOf(selA);
    const mapB = paramsOf(selB);
    const names = [.../* @__PURE__ */ new Set([...mapA.keys(), ...mapB.keys()])].sort((a, b) => a.localeCompare(b));
    const rows2 = names.map((name) => ({ name, a: mapA.get(name) || null, b: mapB.get(name) || null }));
    return { rows: rows2, hasData: mapA.size > 0 || mapB.size > 0 };
  }, [selA, selB]);
  const selectStyle = "w-full rounded-xl border border-border bg-card px-3 py-2 text-sm font-medium text-foreground";
  return /* @__PURE__ */ React.createElement(Dialog, { open, onOpenChange }, /* @__PURE__ */ React.createElement(DialogContent, { className: "sm:max-w-[820px] max-h-[90vh] overflow-y-auto rounded-3xl p-6" }, /* @__PURE__ */ React.createElement(DialogHeader, null, /* @__PURE__ */ React.createElement(DialogTitle, { className: "text-2xl font-bold font-display text-foreground flex items-center gap-2" }, /* @__PURE__ */ React.createElement(ArrowLeftRight, { className: "w-6 h-6 text-primary" }), " Compare Reports")), /* @__PURE__ */ React.createElement("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-3" }, /* @__PURE__ */ React.createElement("label", { className: "text-xs font-semibold text-secondary-foreground" }, "Report A", /* @__PURE__ */ React.createElement("select", { className: `${selectStyle} mt-1`, value: selA?._id || "", onChange: (e) => setIdA(e.target.value) }, reports.map((r) => /* @__PURE__ */ React.createElement("option", { key: r._id, value: r._id }, reportLabel(r))))), /* @__PURE__ */ React.createElement("label", { className: "text-xs font-semibold text-secondary-foreground" }, "Report B", /* @__PURE__ */ React.createElement("select", { className: `${selectStyle} mt-1`, value: selB?._id || "", onChange: (e) => setIdB(e.target.value) }, reports.map((r) => /* @__PURE__ */ React.createElement("option", { key: r._id, value: r._id }, reportLabel(r)))))), !hasData ? /* @__PURE__ */ React.createElement("div", { className: "bg-secondary/40 border border-dashed border-border/80 p-8 rounded-2xl text-center space-y-3 my-4" }, /* @__PURE__ */ React.createElement(Info, { className: "w-10 h-10 text-primary mx-auto opacity-80" }), /* @__PURE__ */ React.createElement("h3", { className: "text-lg font-bold text-foreground" }, "No extracted values to compare"), /* @__PURE__ */ React.createElement("p", { className: "text-sm text-secondary-foreground max-w-md mx-auto" }, "These reports don't have extracted lab values yet. Open a report and use \u201CEdit Values\u201D to enter parameters manually, or re-analyze once AI analysis is available.")) : /* @__PURE__ */ React.createElement("div", { className: "overflow-x-auto rounded-2xl border border-border/60" }, /* @__PURE__ */ React.createElement("table", { className: "w-full text-sm" }, /* @__PURE__ */ React.createElement("thead", null, /* @__PURE__ */ React.createElement("tr", { className: "bg-secondary/40 text-left" }, /* @__PURE__ */ React.createElement("th", { className: "px-4 py-3 font-bold text-foreground" }, "Parameter"), /* @__PURE__ */ React.createElement("th", { className: "px-4 py-3 font-bold text-foreground" }, selA?.title), /* @__PURE__ */ React.createElement("th", { className: "px-4 py-3 font-bold text-foreground" }, selB?.title), /* @__PURE__ */ React.createElement("th", { className: "px-4 py-3 font-bold text-foreground" }, "Change"))), /* @__PURE__ */ React.createElement("tbody", null, rows.map(({ name, a, b }) => {
    const va = a?.value ?? null;
    const vb = b?.value ?? null;
    const diff = va !== null && vb !== null ? vb - va : null;
    const pct = diff !== null && va !== 0 ? diff / Math.abs(va) * 100 : null;
    const stable = diff !== null && Math.abs(pct ?? 0) < 5;
    const up = diff !== null && diff > 0;
    const good = diff === null ? null : isIncreaseGood(name) ? up : !up;
    return /* @__PURE__ */ React.createElement("tr", { key: name, className: "border-t border-border/40" }, /* @__PURE__ */ React.createElement("td", { className: "px-4 py-2.5 font-semibold text-foreground" }, name), /* @__PURE__ */ React.createElement("td", { className: "px-4 py-2.5" }, a ? /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("span", { className: "font-semibold" }, a.raw), a.unit && /* @__PURE__ */ React.createElement("span", { className: "text-secondary-foreground" }, " ", a.unit), a.range && /* @__PURE__ */ React.createElement("div", { className: "text-[11px] text-secondary-foreground" }, "Ref: ", a.range)) : /* @__PURE__ */ React.createElement("span", { className: "text-secondary-foreground" }, "\u2014")), /* @__PURE__ */ React.createElement("td", { className: "px-4 py-2.5" }, b ? /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("span", { className: "font-semibold" }, b.raw), b.unit && /* @__PURE__ */ React.createElement("span", { className: "text-secondary-foreground" }, " ", b.unit), b.range && /* @__PURE__ */ React.createElement("div", { className: "text-[11px] text-secondary-foreground" }, "Ref: ", b.range)) : /* @__PURE__ */ React.createElement("span", { className: "text-secondary-foreground" }, "\u2014")), /* @__PURE__ */ React.createElement("td", { className: "px-4 py-2.5" }, diff === null ? /* @__PURE__ */ React.createElement("span", { className: "text-secondary-foreground" }, "\u2014") : /* @__PURE__ */ React.createElement(
      "span",
      {
        className: `inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold border ${stable ? "bg-slate-50 text-slate-600 border-slate-200" : good ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-red-50 text-red-700 border-red-200"}`
      },
      stable ? /* @__PURE__ */ React.createElement(Minus, { className: "w-3 h-3" }) : up ? /* @__PURE__ */ React.createElement(ArrowUp, { className: "w-3 h-3" }) : /* @__PURE__ */ React.createElement(ArrowDown, { className: "w-3 h-3" }),
      stable ? "Stable" : `${Math.abs(pct ?? 0).toFixed(1)}%`
    )));
  }))))));
}
export {
  CompareReportsDialog as default
};
