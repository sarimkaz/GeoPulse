import { useState } from "react";
import { Zap, Crosshair, ShieldAlert, Ship, Terminal, Anchor, Globe, CheckCircle2, ExternalLink } from "lucide-react";
import { useEvents, useEventStats } from "../hooks/useApi";
import RefreshButton from "../components/RefreshButton";

const SEV_STYLE = {
  Critical: { bg: "rgba(153, 27, 27, 0.15)", border: "#7f1d1d", text: "#fca5a5" },
  High: { bg: "rgba(194, 65, 12, 0.15)", border: "#9a3412", text: "#fdba74" },
  Medium: { bg: "rgba(180, 83, 9, 0.15)", border: "#92400e", text: "#fcd34d" },
};

const TYPE_ICON = {
  "Energy Disruption": <Zap size={16} />, "Military Action": <Crosshair size={16} />, "Sanctions": <ShieldAlert size={16} />,
  "Trade Restriction": <Ship size={16} />, "Cyber Attack": <Terminal size={16} />, "Port Closure": <Anchor size={16} />,
};

const Note = ({ color = "#94a3b8", children }) => (
  <div style={{ color, padding: 24, fontSize: 14 }}>{children}</div>
);

export default function Events() {
  const { data: events = [], isLoading, isError } = useEvents({ limit: 50 });
  const { data: stats } = useEventStats();
  const [selectedId, setSelectedId] = useState(null);
  const [filter, setFilter] = useState("All");

  const filtered = filter === "All" ? events : events.filter((e) => e.type === filter || e.severity === filter);
  const selected = filtered.find((e) => e.id === selectedId) ?? filtered[0];

  return (
    <div style={{ fontFamily: "'Inter', system-ui, sans-serif", color: "#f8fafc", padding: "0 24px 24px" }}>
      {/* HEADER */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "20px 0", borderBottom: "1px solid #334155", marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 600, margin: 0, letterSpacing: "-0.5px" }}>Event Detection Engine</h1>
          <p style={{ fontSize: 11, color: "#94a3b8", margin: "6px 0 0", letterSpacing: 1.5, fontFamily: "'IBM Plex Mono', monospace" }}>
            {`AI-CLASSIFIED · ${stats?.total ?? 0} EVENTS IN LAST 24H · SOURCE: GDELT NEWS`}
          </p>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          {["All", "Critical", "High", "Medium"].map((f) => (
            <button key={f} onClick={() => setFilter(f)} style={{
              padding: "8px 16px", borderRadius: 8,
              border: `1px solid ${filter === f ? "#3b82f6" : "#334155"}`,
              background: filter === f ? "rgba(59,130,246,0.1)" : "#1e293b",
              color: filter === f ? "#60a5fa" : "#94a3b8", fontSize: 12, cursor: "pointer", fontFamily: "inherit", fontWeight: 600,
            }}>{f}</button>
          ))}
          <RefreshButton />
        </div>
      </div>

      {/* STATS ROW */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 16, marginBottom: 24 }}>
        {[
          { label: "CRITICAL EVENTS", value: stats?.critical ?? "–", color: "#f916169c" },
          { label: "HIGH SEVERITY", value: stats?.high ?? "–", color: "#ffffff" },
          { label: "AVG CONFIDENCE", value: stats ? `${stats.avg_confidence}%` : "–", color: "#f9f9f9" },
          { label: "COUNTRIES AFFECTED", value: stats?.countries_affected ?? "–", color: "#f7f7f7" },
        ].map((s) => (
          <div key={s.label} style={{ background: "#1e293b", border: "1px solid #334155", borderRadius: 12, padding: "20px" }}>
            <div style={{ fontSize: 10, color: "#94a3b8", letterSpacing: 1.5, marginBottom: 8, fontWeight: 600 }}>{s.label}</div>
            <div style={{ fontSize: 36, fontWeight: 600, color: s.color, fontFamily: "'IBM Plex Mono', monospace" }}>{s.value}</div>
          </div>
        ))}
      </div>

      {isLoading && <Note>Loading events…</Note>}
      {isError && <Note color="#fca5a5">Can't reach the API. Is the backend running on port 8000?</Note>}
      {!isLoading && !isError && events.length === 0 && (
        <Note>No events yet. The first news pull takes 1–2 minutes. Click REFRESH NOW.</Note>
      )}

      {/* SPLIT LAYOUT */}
      <div style={{ display: "grid", gridTemplateColumns: "380px 1fr", gap: 16 }}>
        {/* EVENT LIST */}
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {filtered.map((ev) => {
            const s = SEV_STYLE[ev.severity] ?? SEV_STYLE.Medium;
            const isSelected = selected?.id === ev.id;
            return (
              <div key={ev.id} onClick={() => setSelectedId(ev.id)} style={{
                padding: "16px", background: isSelected ? "#1e293b" : "#0f172a",
                border: `1px solid ${isSelected ? "#3b82f6" : "#334155"}`,
                borderRadius: 12, cursor: "pointer", transition: "all 0.2s",
              }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10, alignItems: "center" }}>
                  <span style={{ color: "#94a3b8" }}>{TYPE_ICON[ev.type]}</span>
                  <span style={{ fontSize: 10, color: s.text, fontWeight: 600, letterSpacing: 1, padding: "2px 8px", background: s.bg, border: `1px solid ${s.border}`, borderRadius: 4 }}>
                    {ev.severity.toUpperCase()}
                  </span>
                </div>
                <div style={{ fontSize: 13, color: isSelected ? "#f8fafc" : "#cbd5e1", lineHeight: 1.5, marginBottom: 12, fontWeight: 500 }}>{ev.title}</div>
                <div style={{ display: "flex", justifyContent: "space-between", fontFamily: "'IBM Plex Mono', monospace" }}>
                  <span style={{ fontSize: 11, color: "#64748b" }}>{ev.type}</span>
                  <span style={{ fontSize: 11, color: "#64748b" }}>{ev.time}</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* EVENT DETAIL */}
        {selected && (() => {
          const s = SEV_STYLE[selected.severity] ?? SEV_STYLE.Medium;
          return (
            <div style={{ background: "#1e293b", border: "1px solid #334155", borderRadius: 12, padding: 32, height: "fit-content" }}>
              <div style={{ display: "flex", alignItems: "flex-start", gap: 16, marginBottom: 24 }}>
                <div style={{ background: "#0f172a", border: "1px solid #334155", padding: "12px", borderRadius: 8, color: "#60a5fa" }}>
                  {TYPE_ICON[selected.type]}
                </div>
                <div>
                  <div style={{ fontSize: 11, color: s.text, fontWeight: 600, letterSpacing: 1.5, marginBottom: 8 }}>
                    {selected.severity.toUpperCase()} · {selected.type.toUpperCase()}
                  </div>
                  <h2 style={{ fontSize: 18, fontWeight: 600, margin: 0, lineHeight: 1.4, color: "#f8fafc" }}>{selected.title}</h2>
                </div>
              </div>

              {/* AI CLASSIFICATION BADGE */}
              <div style={{ background: "#0f172a", border: "1px solid #334155", borderRadius: 8, padding: "16px 20px", marginBottom: 24, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <div style={{ fontSize: 10, color: "#64748b", letterSpacing: 1.5, marginBottom: 6, fontWeight: 600 }}>AI CLASSIFICATION</div>
                  <div style={{ fontSize: 14, color: "#f8fafc", fontWeight: 500, marginBottom: 2 }}>{selected.type}</div>
                  <div style={{ fontSize: 12, color: "#94a3b8" }}>Severity Level: {selected.severity}</div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontSize: 10, color: "#64748b", letterSpacing: 1.5, marginBottom: 6, fontWeight: 600 }}>CONFIDENCE</div>
                  <div style={{ fontSize: 32, fontWeight: 600, color: "#10b981", fontFamily: "'IBM Plex Mono', monospace" }}>{selected.confidence}%</div>
                </div>
              </div>

              {/* SUMMARY */}
              <div style={{ marginBottom: 24 }}>
                <div style={{ fontSize: 10, color: "#64748b", letterSpacing: 1.5, marginBottom: 12, fontWeight: 600 }}>INTELLIGENCE SUMMARY</div>
                <p style={{ fontSize: 14, color: "#cbd5e1", lineHeight: 1.7, margin: 0 }}>{selected.summary}</p>
              </div>

              {/* COUNTRIES */}
              <div style={{ marginBottom: 24 }}>
                <div style={{ fontSize: 10, color: "#64748b", letterSpacing: 1.5, marginBottom: 12, fontWeight: 600 }}>COUNTRIES INVOLVED</div>
                <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                  {selected.countries.map((c) => (
                    <div key={c} style={{ display: "flex", alignItems: "center", gap: 6, padding: "6px 14px", background: "#0f172a", border: "1px solid #334155", borderRadius: 20, fontSize: 12, color: "#e2e8f0", fontWeight: 500 }}>
                      <Globe size={14} color="#64748b" /> {c}
                    </div>
                  ))}
                </div>
              </div>

              {/* SIGNALS */}
              <div style={{ marginBottom: 24 }}>
                <div style={{ fontSize: 10, color: "#64748b", letterSpacing: 1.5, marginBottom: 12, fontWeight: 600 }}>DETECTION SIGNALS</div>
                {selected.signals.map((sig, i) => (
                  <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 0", borderBottom: i < selected.signals.length - 1 ? "1px solid #334155" : "none" }}>
                    <CheckCircle2 size={16} color="#10b981" />
                    <span style={{ fontSize: 13, color: "#94a3b8" }}>{sig}</span>
                  </div>
                ))}
              </div>

              {/* SOURCES */}
              {selected.sources?.length > 0 && (
                <div>
                  <div style={{ fontSize: 10, color: "#64748b", letterSpacing: 1.5, marginBottom: 12, fontWeight: 600 }}>SOURCE ARTICLES</div>
                  {selected.sources.slice(0, 5).map((src, i) => (
                    <a key={i} href={src.url} target="_blank" rel="noreferrer" style={{ display: "flex", alignItems: "flex-start", gap: 10, padding: "8px 0", textDecoration: "none", borderBottom: i < Math.min(selected.sources.length, 5) - 1 ? "1px solid #334155" : "none" }}>
                      <ExternalLink size={14} color="#64748b" style={{ marginTop: 3, flexShrink: 0 }} />
                      <span style={{ fontSize: 12, color: "#94a3b8", lineHeight: 1.5 }}>
                        <span style={{ color: "#60a5fa" }}>{src.domain}</span> — {src.title}
                      </span>
                    </a>
                  ))}
                </div>
              )}
            </div>
          );
        })()}
      </div>
    </div>
  );
}
