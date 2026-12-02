import { useState } from "react";
import { GitMerge, AlertTriangle, ChevronRight } from "lucide-react";
import { useNarratives, useEvents, useAnalyzeNarrative, errorText } from "../hooks/useApi";

// Low-saturation, muted tones to avoid harshness on dark slate
const RED = "#9e4747";
const RED_TEXT = "#c9a5a5";
const YELLOW = "#9c7438";
const GREEN = "#357360";
const BLUE = "#4a6fa5";
const PURPLE = "#6b5b95";

// Perspective labels are written by the model, so match on words
const getColor = (source) => {
  if (/\b(US|USA|EU|NATO|Western|European|American|UK|British)\b/.test(source)) return BLUE;
  if (/\b(Russia|Russian|RT)\b/.test(source)) return RED;
  if (/\b(Iran|Iranian|Al Jazeera|Gulf|Middle East)\b/.test(source)) return YELLOW;
  if (/\b(China|Chinese)\b/.test(source)) return PURPLE;
  return GREEN;
};

export default function NarrativeAnalysis() {
  const { data: analyses = [], isLoading, isError } = useNarratives();
  const { data: events = [] } = useEvents({ limit: 30 });
  const analyze = useAnalyzeNarrative();
  const [selId, setSelId] = useState(null);

  const sel = analyses.find((a) => a.id === selId) ?? analyses[0];
  const analyzedIds = new Set(analyses.map((a) => a.id));
  const candidates = events.filter((e) => !analyzedIds.has(e.id)).slice(0, 5);

  const divergenceColor = (d) => (d > 70 ? RED : YELLOW);

  return (
    <div style={{ fontFamily: "'Inter', system-ui, sans-serif", color: "#f8fafc", padding: "0 24px 24px" }}>
      {/* HEADER */}
      <div style={{ padding: "20px 0", borderBottom: "1px solid #334155", marginBottom: 24 }}>
        <h1 style={{ fontSize: 24, fontWeight: 600, margin: 0, letterSpacing: "-0.5px" }}>Narrative Intelligence</h1>
        <p style={{ fontSize: 11, color: "#94a3b8", margin: "6px 0 0", letterSpacing: 1.5, fontFamily: "'IBM Plex Mono', monospace" }}>
          TRACKING MEDIA FRAMING · BIAS ANALYSIS · BASED ON SAMPLED HEADLINES (AI-ESTIMATED)
        </p>
      </div>

      {isLoading && <div style={{ color: "#94a3b8", marginBottom: 16 }}>Loading analyses…</div>}
      {isError && <div style={{ color: "#fca5a5", marginBottom: 16 }}>Can't reach the API. Is the backend running?</div>}

      {/* EVENT SELECTOR */}
      <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 24 }}>
        {analyses.map((a) => (
          <div key={a.id} onClick={() => setSelId(a.id)} style={{
            padding: "16px 24px", background: sel?.id === a.id ? "#1e293b" : "#0f172a",
            border: `1px solid ${sel?.id === a.id ? "#475569" : "#334155"}`, borderRadius: 12, cursor: "pointer",
            display: "flex", alignItems: "center", justifyContent: "space-between", transition: "all 0.2s",
          }}>
            <span style={{ fontSize: 14, fontWeight: 500, color: sel?.id === a.id ? "#f8fafc" : "#94a3b8" }}>{a.event}</span>
            <div style={{ display: "flex", alignItems: "center", gap: 16, flexShrink: 0, marginLeft: 16 }}>
              <span style={{ fontSize: 10, color: "#64748b", letterSpacing: 1.5, fontWeight: 600 }}>DIVERGENCE SCORE</span>
              <span style={{ fontSize: 24, fontWeight: 600, color: divergenceColor(a.divergence), fontFamily: "'IBM Plex Mono', monospace" }}>
                {a.divergence}%
              </span>
            </div>
          </div>
        ))}
        {!isLoading && analyses.length === 0 && (
          <div style={{ color: "#94a3b8", fontSize: 14, padding: "8px 2px" }}>
            No narrative analyses yet. They're generated automatically for the top events after each news pull. You can also analyze one below.
          </div>
        )}
      </div>

      {/* ANALYZE ANOTHER EVENT */}
      {candidates.length > 0 && (
        <div style={{ background: "#1e293b", border: "1px solid #334155", borderRadius: 12, padding: 24, marginBottom: 24 }}>
          <div style={{ fontSize: 11, color: "#94a3b8", letterSpacing: 1.5, fontWeight: 600, marginBottom: 14 }}>ANALYZE AN EVENT</div>
          {candidates.map((e) => {
            const busy = analyze.isPending && analyze.variables === e.id;
            return (
              <div key={e.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, padding: "10px 0", borderBottom: "1px solid #334155" }}>
                <span style={{ fontSize: 13, color: "#cbd5e1" }}>{e.title}</span>
                <button disabled={analyze.isPending} onClick={() => analyze.mutate(e.id, { onSuccess: (r) => setSelId(r.id) })} style={{
                  padding: "6px 16px", background: "#263345", border: "1px solid #475569", borderRadius: 6, color: "#e2e8f0",
                  fontSize: 11, fontFamily: "'IBM Plex Mono', monospace", letterSpacing: 1.2, fontWeight: 600,
                  cursor: analyze.isPending ? "default" : "pointer", flexShrink: 0,
                }}>{busy ? "ANALYZING…" : "ANALYZE"}</button>
              </div>
            );
          })}
          {analyze.isError && <div style={{ color: "#fca5a5", fontSize: 12, marginTop: 10 }}>{errorText(analyze.error)}</div>}
        </div>
      )}

      {sel && (
        <>
          {/* DIVERGENCE METER */}
          <div style={{ background: "#1e293b", border: "1px solid #334155", borderRadius: 12, padding: 32, marginBottom: 24 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <GitMerge size={20} color="#94a3b8" />
                <div style={{ fontSize: 12, color: "#94a3b8", letterSpacing: 2, fontWeight: 600 }}>GLOBAL NARRATIVE DIVERGENCE</div>
              </div>
              <div style={{ fontSize: 48, fontWeight: 600, color: divergenceColor(sel.divergence), fontFamily: "'IBM Plex Mono', monospace", lineHeight: 1 }}>
                {sel.divergence}%
              </div>
            </div>
            <div style={{ height: 6, background: "#0f172a", borderRadius: 3, marginBottom: 12, position: "relative", overflow: "hidden" }}>
              <div style={{ height: "100%", background: `linear-gradient(90deg, ${GREEN}, ${YELLOW}, ${RED})`, width: `${sel.divergence}%` }} />
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, color: "#64748b", fontWeight: 600, fontFamily: "'IBM Plex Mono', monospace" }}>
              <span>CONSENSUS</span><span>MODERATE</span><span>HIGH DIVERGENCE</span><span>PROPAGANDA</span>
            </div>
          </div>

          {/* NARRATIVE COMPARISON */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 16, marginBottom: 24 }}>
            {Object.entries(sel.narratives).map(([source, narrative]) => {
              const color = getColor(source);
              return (
                <div key={source} style={{ background: "#0f172a", border: `1px solid ${color}33`, borderRadius: 12, padding: 24, position: "relative", overflow: "hidden" }}>
                  <div style={{ position: "absolute", top: 0, left: 0, bottom: 0, width: 4, background: color }} />
                  <div style={{ fontSize: 11, fontWeight: 600, color, letterSpacing: 1.5, marginBottom: 16 }}>{source.toUpperCase()}</div>
                  <p style={{ fontSize: 13, color: "#cbd5e1", lineHeight: 1.7, margin: 0 }}>{narrative}</p>
                </div>
              );
            })}
          </div>

          {/* FRAMING DIFFERENCES + PROPAGANDA */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            <div style={{ background: "#1e293b", border: "1px solid #334155", borderRadius: 12, padding: 24 }}>
              <div style={{ fontSize: 11, color: "#94a3b8", letterSpacing: 1.5, fontWeight: 600, marginBottom: 20 }}>KEY FRAMING DIFFERENCES</div>
              {sel.framing.map((f, i) => (
                <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: 12, padding: "12px 0", borderBottom: i < sel.framing.length - 1 ? "1px solid #334155" : "none" }}>
                  <ChevronRight size={16} color="#64748b" style={{ marginTop: 2 }} />
                  <span style={{ fontSize: 13, color: "#cbd5e1", lineHeight: 1.6 }}>{f}</span>
                </div>
              ))}
            </div>
            <div style={{ background: "rgba(127, 29, 29, 0.1)", border: "1px solid rgba(158, 71, 71, 0.3)", borderRadius: 12, padding: 24 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
                <AlertTriangle size={16} color={RED} />
                <div style={{ fontSize: 11, color: RED_TEXT, letterSpacing: 1.5, fontWeight: 600 }}>DETECTED PROPAGANDA INDICATORS</div>
              </div>
              {sel.propaganda.length === 0 && (
                <div style={{ fontSize: 13, color: "#94a3b8" }}>No propaganda indicators evident in the sampled headlines.</div>
              )}
              {sel.propaganda.map((p, i) => (
                <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: 12, padding: "12px 0", borderBottom: i < sel.propaganda.length - 1 ? "1px solid rgba(158, 71, 71, 0.16)" : "none" }}>
                  <span style={{ color: RED, fontWeight: 600 }}>!</span>
                  <span style={{ fontSize: 13, color: RED_TEXT, lineHeight: 1.6 }}>{p}</span>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
