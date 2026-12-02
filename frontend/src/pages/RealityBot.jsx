import { useState } from "react";
import { Search, ShieldCheck, CheckCircle2, XCircle } from "lucide-react";
import { useClaimHistory, useVerifyClaim, errorText } from "../hooks/useApi";

// Desaturated, institutional slate-accented palette
const RED = "#9e4747";
const YELLOW = "#9c7438";
const GREEN = "#357360";
const SLATE = "#64748b";

const statusColor = { False: RED, "Partially Verified": YELLOW, Verified: GREEN, Unverified: SLATE };
const reliabilityColor = (r) => (r < 35 ? RED : r < 60 ? YELLOW : GREEN);

export default function RealityBot() {
  const [input, setInput] = useState("");
  const [activeId, setActiveId] = useState(null);
  const { data: results = [] } = useClaimHistory();
  const verify = useVerifyClaim();

  const active = results.find((r) => r.id === activeId) ?? results[0];

  const submit = () => {
    const claim = input.trim();
    if (!claim || verify.isPending) return;
    verify.mutate(claim, {
      onSuccess: (r) => { setActiveId(r.id); setInput(""); },
    });
  };

  return (
    <div style={{ fontFamily: "'Inter', system-ui, sans-serif", color: "#f8fafc", padding: "0 24px 24px", minHeight: "100vh" }}>
      {/* HEADER */}
      <div style={{ padding: "20px 0", borderBottom: "1px solid #334155", marginBottom: 24 }}>
        <h1 style={{ fontSize: 24, fontWeight: 600, margin: 0, letterSpacing: "-0.5px" }}>Reality Bot Validation</h1>
        <p style={{ fontSize: 11, color: "#94a3b8", margin: "6px 0 0", letterSpacing: 1.5, fontFamily: "'IBM Plex Mono', monospace" }}>
          AI FACT CHECK · CHECKED AGAINST RECENT NEWS HEADLINES · NOT A SUBSTITUTE FOR PRIMARY SOURCES
        </p>
      </div>

      {/* SEARCH INPUT */}
      <div style={{ background: "#1e293b", border: "1px solid #334155", borderRadius: 12, padding: "24px", marginBottom: 24 }}>
        <div style={{ fontSize: 11, color: "#94a3b8", letterSpacing: 1.5, marginBottom: 12, fontWeight: 600 }}>SUBMIT CLAIM FOR VERIFICATION</div>
        <div style={{ display: "flex", gap: 12 }}>
          <div style={{ flex: 1, position: "relative" }}>
            <Search size={18} color="#64748b" style={{ position: "absolute", left: 16, top: "50%", transform: "translateY(-50%)" }} />
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && submit()}
              placeholder="Enter a geopolitical claim or news headline to verify..."
              style={{
                width: "100%", boxSizing: "border-box", background: "#0f172a", border: "1px solid #334155",
                borderRadius: 8, padding: "14px 16px 14px 44px", color: "#f8fafc", fontSize: 14, fontFamily: "inherit", outline: "none",
              }}
            />
          </div>
          <button onClick={submit} disabled={verify.isPending} style={{
            padding: "0 32px", background: "#263345", border: "1px solid #475569", borderRadius: 8, color: "#e2e8f0",
            fontSize: 12, fontFamily: "'IBM Plex Mono', monospace", cursor: verify.isPending ? "default" : "pointer",
            letterSpacing: 1.5, fontWeight: 600, display: "flex", alignItems: "center", gap: 8,
          }}>
            <ShieldCheck size={16} color="#94a3b8" /> {verify.isPending ? "VERIFYING…" : "VERIFY"}
          </button>
        </div>
        {verify.isError && <div style={{ color: "#fca5a5", fontSize: 13, marginTop: 12 }}>{errorText(verify.error)}</div>}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "380px 1fr", gap: 16 }}>
        {/* CLAIM LIST */}
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <div style={{ fontSize: 11, color: "#64748b", letterSpacing: 1.5, marginBottom: 8, fontWeight: 600 }}>RECENT VERIFICATIONS</div>
          {results.length === 0 && <div style={{ color: "#64748b", fontSize: 13 }}>No claims checked yet. Submit one above.</div>}
          {results.map((r) => (
            <div key={r.id} onClick={() => setActiveId(r.id)} style={{
              padding: "20px", background: active?.id === r.id ? "#1e293b" : "#0f172a",
              border: `1px solid ${active?.id === r.id ? "#475569" : "#334155"}`, borderRadius: 12, cursor: "pointer", transition: "all 0.2s",
            }}>
              <p style={{ margin: "0 0 16px", fontSize: 13, color: active?.id === r.id ? "#f8fafc" : "#cbd5e1", lineHeight: 1.6, fontWeight: 500 }}>"{r.claim}"</p>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{
                  fontSize: 10, fontWeight: 600, padding: "4px 10px", borderRadius: 4, background: "rgba(15, 23, 42, 0.7)",
                  border: `1px solid ${statusColor[r.status]}50`, color: statusColor[r.status], letterSpacing: 0.8, fontFamily: "'IBM Plex Mono', monospace",
                }}>{r.status.toUpperCase()}</span>
                <span style={{ fontSize: 20, fontWeight: 600, color: reliabilityColor(r.reliability), fontFamily: "'IBM Plex Mono', monospace" }}>{r.reliability}%</span>
              </div>
            </div>
          ))}
        </div>

        {/* DETAIL PANEL */}
        {active && (
          <div style={{ background: "#1e293b", border: "1px solid #334155", borderRadius: 12, padding: 32, height: "fit-content" }}>
            <div style={{ background: "#0f172a", border: "1px solid #334155", borderRadius: 8, padding: "20px", marginBottom: 24 }}>
              <div style={{ fontSize: 10, color: "#64748b", letterSpacing: 1.5, marginBottom: 10, fontWeight: 600 }}>CLAIM EVALUATED</div>
              <p style={{ margin: 0, fontSize: 16, color: "#f8fafc", lineHeight: 1.6 }}>"{active.claim}"</p>
            </div>

            <div style={{ marginBottom: 32 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 12 }}>
                <div style={{ fontSize: 11, color: "#64748b", letterSpacing: 1.5, fontWeight: 600 }}>RELIABILITY SCORE</div>
                <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                  <span style={{
                    fontSize: 10, fontWeight: 600, padding: "6px 12px", background: "rgba(15, 23, 42, 0.7)",
                    border: `1px solid ${statusColor[active.status]}55`, borderRadius: 6, color: statusColor[active.status],
                    letterSpacing: 1.2, fontFamily: "'IBM Plex Mono', monospace",
                  }}>{active.status.toUpperCase()}</span>
                  <span style={{ fontSize: 44, fontWeight: 600, color: reliabilityColor(active.reliability), fontFamily: "'IBM Plex Mono', monospace", lineHeight: 1 }}>
                    {active.reliability}%
                  </span>
                </div>
              </div>
              <div style={{ height: 5, background: "#0f172a", borderRadius: 3, overflow: "hidden" }}>
                <div style={{ height: "100%", width: `${active.reliability}%`, background: reliabilityColor(active.reliability) }} />
              </div>
            </div>

            <div style={{ background: "#0f172a", border: "1px solid #334155", borderLeft: "3px solid #64748b", borderRadius: 8, padding: "20px", marginBottom: 24 }}>
              <div style={{ fontSize: 10, color: "#94a3b8", letterSpacing: 1.5, marginBottom: 8, fontWeight: 600 }}>AI VERDICT</div>
              <p style={{ margin: 0, fontSize: 14, color: "#cbd5e1", lineHeight: 1.7 }}>{active.verdict}</p>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
              <div>
                <div style={{ fontSize: 11, color: GREEN, letterSpacing: 1.5, fontWeight: 600, marginBottom: 16 }}>SUPPORTING EVIDENCE</div>
                {active.supporting.length === 0 && <div style={{ fontSize: 13, color: "#64748b" }}>None found in recent headlines.</div>}
                {active.supporting.map((s, i) => (
                  <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: 12, padding: "12px 0", borderBottom: i < active.supporting.length - 1 ? "1px solid #334155" : "none" }}>
                    <CheckCircle2 size={15} color={GREEN} style={{ marginTop: 3, flexShrink: 0 }} />
                    <span style={{ fontSize: 13, color: "#cbd5e1", lineHeight: 1.6 }}>{s}</span>
                  </div>
                ))}
              </div>
              <div>
                <div style={{ fontSize: 11, color: RED, letterSpacing: 1.5, fontWeight: 600, marginBottom: 16 }}>CONTRADICTING EVIDENCE / LIMITS</div>
                {active.contradicting.length === 0 && <div style={{ fontSize: 13, color: "#64748b" }}>None found in recent headlines.</div>}
                {active.contradicting.map((c, i) => (
                  <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: 12, padding: "12px 0", borderBottom: i < active.contradicting.length - 1 ? "1px solid #334155" : "none" }}>
                    <XCircle size={15} color={RED} style={{ marginTop: 3, flexShrink: 0 }} />
                    <span style={{ fontSize: 13, color: "#cbd5e1", lineHeight: 1.6 }}>{c}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
