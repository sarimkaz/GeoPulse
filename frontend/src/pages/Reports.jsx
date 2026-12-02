import { useState } from "react";
import { Briefcase, AlertTriangle, Ship, Zap, Copy, Download, FileText, RefreshCw } from "lucide-react";
import { useReports, useGenerateReport, downloadReportPdf, errorText } from "../hooks/useApi";

const REPORT_TYPES = [
  { id: "ceo", label: "CEO Brief", icon: <Briefcase size={24} />, desc: "1-page executive summary", tag: "EXECUTIVE" },
  { id: "risk", label: "Risk Assessment", icon: <AlertTriangle size={24} />, desc: "Full threat analysis", tag: "STRATEGIC" },
  { id: "supply", label: "Supply Chain", icon: <Ship size={24} />, desc: "Trade route disruption", tag: "OPERATIONAL" },
  { id: "energy", label: "Energy Impact", icon: <Zap size={24} />, desc: "Oil & gas exposure", tag: "SECTOR" },
];

const btn = { display: "flex", alignItems: "center", gap: 6, padding: "8px 16px", borderRadius: 6, fontSize: 11, cursor: "pointer", fontWeight: 600, letterSpacing: 1, fontFamily: "inherit" };

export default function Reports() {
  const [selType, setSelType] = useState("ceo");
  const [copied, setCopied] = useState(false);
  const [pdfError, setPdfError] = useState(null);
  const { data: reports = [] } = useReports();
  const gen = useGenerateReport();

  // newest report of the selected type (list is newest-first)
  const current = reports.find((r) => r.type === selType);
  const label = REPORT_TYPES.find((r) => r.id === selType)?.label.toUpperCase();

  const copy = async () => {
    if (!current) return;
    await navigator.clipboard.writeText(current.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const exportPdf = async () => {
    if (!current) return;
    setPdfError(null);
    try { await downloadReportPdf(current); } catch (e) { setPdfError(errorText(e)); }
  };

  const body = gen.isPending && gen.variables === selType
    ? "Generating report from live event data… this can take 20–40 seconds."
    : current?.content ?? "No report generated yet for this type. Click GENERATE.";

  return (
    <div style={{ fontFamily: "'Inter', system-ui, sans-serif", color: "#f8fafc", padding: "0 24px 24px" }}>
      {/* HEADER */}
      <div style={{ padding: "20px 0", borderBottom: "1px solid #334155", marginBottom: 24 }}>
        <h1 style={{ fontSize: 24, fontWeight: 600, margin: 0, letterSpacing: "-0.5px" }}>Automated Intelligence Reports</h1>
        <p style={{ fontSize: 11, color: "#94a3b8", margin: "6px 0 0", letterSpacing: 1.5, fontFamily: "'IBM Plex Mono', monospace" }}>
          AI-GENERATED · BUILT FROM LIVE TRACKED EVENTS · PDF EXPORT
        </p>
      </div>

      {/* REPORT TYPE SELECTOR */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 16, marginBottom: 24 }}>
        {REPORT_TYPES.map((r) => (
          <div key={r.id} onClick={() => setSelType(r.id)} style={{
            padding: "20px", background: selType === r.id ? "#1e293b" : "#0f172a",
            border: `1px solid ${selType === r.id ? "#3b82f6" : "#334155"}`, borderRadius: 12, cursor: "pointer", transition: "all 0.2s",
          }}>
            <div style={{ color: selType === r.id ? "#60a5fa" : "#64748b", marginBottom: 12 }}>{r.icon}</div>
            <div style={{ fontSize: 14, fontWeight: 600, color: selType === r.id ? "#f8fafc" : "#94a3b8", marginBottom: 6 }}>{r.label}</div>
            <div style={{ fontSize: 12, color: "#64748b", marginBottom: 16 }}>{r.desc}</div>
            <span style={{ fontSize: 10, padding: "4px 10px", background: selType === r.id ? "rgba(59,130,246,0.1)" : "#1e293b", border: `1px solid ${selType === r.id ? "#3b82f6" : "#334155"}`, borderRadius: 4, color: selType === r.id ? "#60a5fa" : "#64748b", letterSpacing: 1.5, fontWeight: 600 }}>
              {r.tag}
            </span>
          </div>
        ))}
      </div>

      {/* REPORT VIEWER */}
      <div style={{ background: "#0f172a", border: "1px solid #334155", borderRadius: 12, overflow: "hidden", boxShadow: "0 4px 20px rgba(0,0,0,0.2)" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 24px", borderBottom: "1px solid #334155", background: "#1e293b" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <FileText size={18} color="#94a3b8" />
            <span style={{ fontSize: 11, color: "#94a3b8", letterSpacing: 1.5, fontWeight: 600, fontFamily: "'IBM Plex Mono', monospace" }}>
              {label} · {current ? `GENERATED ${new Date(current.created_at).toLocaleString()}` : "NOT GENERATED YET"}
            </span>
          </div>
          <div style={{ display: "flex", gap: 12 }}>
            <button onClick={() => gen.mutate(selType)} disabled={gen.isPending} style={{ ...btn, background: "#0f172a", border: "1px solid #334155", color: "#cbd5e1" }}>
              <RefreshCw size={14} /> {gen.isPending ? "GENERATING…" : current ? "REGENERATE" : "GENERATE"}
            </button>
            <button onClick={copy} disabled={!current} style={{ ...btn, background: "#0f172a", border: "1px solid #334155", color: "#cbd5e1", opacity: current ? 1 : 0.5 }}>
              <Copy size={14} /> {copied ? "COPIED" : "COPY"}
            </button>
            <button onClick={exportPdf} disabled={!current} style={{ ...btn, background: "#3b82f6", border: "none", color: "#fff", opacity: current ? 1 : 0.5 }}>
              <Download size={14} /> EXPORT PDF
            </button>
          </div>
        </div>
        {(gen.isError || pdfError) && (
          <div style={{ padding: "10px 24px", color: "#fca5a5", fontSize: 12, borderBottom: "1px solid #334155" }}>
            {gen.isError ? errorText(gen.error) : pdfError}
          </div>
        )}
        <pre style={{ margin: 0, padding: "32px 40px", fontSize: 13, lineHeight: 1.8, color: "#cbd5e1", overflowX: "auto", whiteSpace: "pre-wrap", maxHeight: "500px", overflowY: "auto", fontFamily: "'IBM Plex Mono', monospace" }}>
          {body}
        </pre>
      </div>
    </div>
  );
}
