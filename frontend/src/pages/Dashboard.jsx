import { useMemo } from "react";
import { Ship, Zap, TrendingUp, MapPin, AlertCircle, Activity } from "lucide-react";
import { useSummary, useRiskMap, useEvents } from "../hooks/useApi";
import RefreshButton from "../components/RefreshButton";

const REGION_NAMES = {
  "ME-01": "Middle East", "IP-04": "Indo-Pacific", "EE-02": "Eastern Europe",
  "AF-07": "Horn of Africa", "AF-03": "West Africa",
};
const regionLabel = (ev) => REGION_NAMES[ev.region_code] ?? ev.countries?.[0] ?? "Global";

const SEV = {
  Critical: { bg: "rgba(153, 27, 27, 0.1)", border: "#7f1d1d", text: "#ef4444" },
  High: { bg: "rgba(194, 65, 12, 0.1)", border: "#9a3412", text: "#f97316" },
  Medium: { bg: "rgba(180, 83, 9, 0.1)", border: "#92400e", text: "#f59e0b" },
};

const LEVELS = ["MODERATE", "ELEVATED", "HIGH", "CRITICAL"];

function CircularRisk({ value, size = 90 }) {
  const r = 38, circ = 2 * Math.PI * r, dash = (value / 100) * circ;
  return (
    <div style={{ position: "relative", width: size, height: size }}>
      <svg width={size} height={size} viewBox="0 0 90 90" style={{ transform: "rotate(-90deg)" }}>
        <circle cx="45" cy="45" r={r} fill="none" stroke="#334155" strokeWidth="2" strokeDasharray="2 4" />
        <circle cx="45" cy="45" r={r - 6} fill="none" stroke="#1e293b" strokeWidth="1" />
        <circle cx="45" cy="45" r={r} fill="none" stroke="#f8fafc" strokeWidth="3"
          strokeDasharray={`${dash} ${circ}`} strokeLinecap="butt" />
      </svg>
    </div>
  );
}

function ThreatGauge({ level }) {
  const idx = LEVELS.indexOf(level);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12, background: "#020617", border: "1px solid #334155", padding: "8px 16px", borderRadius: 4 }}>
      <div style={{ display: "flex", gap: 4 }}>
        {LEVELS.map((l, i) => (
          <div key={l} style={{
            width: 6, height: 6, background: "#f8fafc", opacity: i <= idx ? 1 : 0.15,
            boxShadow: i === idx ? "0 0 8px #f8fafc" : "none",
          }} />
        ))}
      </div>
      <div style={{ fontSize: 12, fontWeight: 600, color: "#f8fafc", letterSpacing: 3, fontFamily: "'IBM Plex Mono', monospace" }}>
        CLASS: {level ?? "—"}
      </div>
    </div>
  );
}

function PulseDot() {
  return (
    <span style={{ position: "relative", display: "inline-flex", width: 8, height: 8 }}>
      <span style={{ position: "absolute", inset: 0, borderRadius: "50%", background: "#f8fafc", opacity: 0.4, animation: "ping 2s cubic-bezier(0,0,0.2,1) infinite" }} />
      <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#f8fafc", display: "inline-block" }} />
    </span>
  );
}

const EmptyNote = ({ children }) => (
  <div style={{ color: "#64748b", fontSize: 13, padding: "8px 2px" }}>{children}</div>
);

export default function Dashboard() {
  const { data: summary, isError, isLoading } = useSummary();
  const { data: riskMap } = useRiskMap();
  const { data: recent = [] } = useEvents({ hours: 72, limit: 200 });

  const scores = summary?.risk_scores;
  const latest = useMemo(() => summary?.latest_events ?? [], [summary]);

  const RISKS = [
    { label: "Trade Risk", value: scores?.trade?.score ?? 0, icon: <Ship size={20} strokeWidth={1.5} color="#94a3b8" />, desc: "Supply chain pressure" },
    { label: "Energy Risk", value: scores?.energy?.score ?? 0, icon: <Zap size={20} strokeWidth={1.5} color="#94a3b8" />, desc: "Oil & gas disruption" },
    { label: "Economic Risk", value: scores?.economic?.score ?? 0, icon: <TrendingUp size={20} strokeWidth={1.5} color="#94a3b8" />, desc: "Inflation / currency" },
  ];

  const developments = latest.slice(0, 6).map((e) => e.summary || e.title);
  const ticker = latest.length
    ? latest.map((e) => `${e.severity.toUpperCase()}: ${e.title}`)
    : ["Waiting for the first news pull…"];

  const hotspots = useMemo(() => {
    const best = {};
    Object.values(riskMap ?? {}).flat().forEach((row) => {
      if (!best[row.code] || row.risk > best[row.code].risk) best[row.code] = { name: row.name, code: row.code, risk: row.risk };
    });
    return Object.values(best)
      .map((r) => ({ ...r, events: recent.filter((e) => e.region_code === r.code).length }))
      .sort((a, b) => b.risk - a.risk)
      .slice(0, 5);
  }, [riskMap, recent]);

  return (
    <div style={{ fontFamily: "'Inter', system-ui, sans-serif", color: "#f8fafc", minHeight: "100vh", background: "#0f172a", padding: "0 24px 24px" }}>
      <style>{`
        @keyframes ping { 75%,100%{transform:scale(2);opacity:0} }
        @keyframes ticker { 0%{transform:translateX(0)} 100%{transform:translateX(-50%)} }
        .erow:hover { background: #1e293b !important; }
        .rcard:hover { transform: translateY(-2px); border-color: #475569 !important; }
      `}</style>

      {/* HEADER */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "20px 0", borderBottom: "1px solid #334155", marginBottom: 24 }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
            <PulseDot />
            <span style={{ fontSize: 11, color: "#94a3b8", letterSpacing: 2, fontWeight: 600, fontFamily: "'IBM Plex Mono', monospace" }}>
              LIVE TELEMETRY · {new Date().toUTCString().slice(0, 25)} UTC
            </span>
          </div>
          <h1 style={{ fontSize: 24, fontWeight: 600, margin: 0, letterSpacing: "-0.5px" }}>Global Intelligence Feed</h1>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div>
            <div style={{ fontSize: 10, color: "#94a3b8", letterSpacing: 2, marginBottom: 8, fontWeight: 600 }}>CURRENT POSTURE</div>
            <ThreatGauge level={summary?.threat_level} />
          </div>
          <RefreshButton />
          <div style={{ padding: "12px 20px", border: "1px solid #334155", borderRadius: 4, color: isError ? "#fca5a5" : "#f8fafc", fontSize: 11, letterSpacing: 2, fontWeight: 600, display: "flex", alignItems: "center", gap: 10 }}>
            <Activity size={16} strokeWidth={2} color={isError ? "#fca5a5" : "#f8fafc"} />
            {isError ? "API OFFLINE" : "SYSTEM ACTIVE"}
          </div>
        </div>
      </div>

      {isError && (
        <div style={{ marginBottom: 16, padding: 14, border: "1px solid #7f1d1d", background: "rgba(153,27,27,0.12)", color: "#fca5a5", borderRadius: 6, fontSize: 13 }}>
          Can't reach the API. Make sure the backend is running (uvicorn main:app --reload).
        </div>
      )}

      {/* RISK CARDS */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16, marginBottom: 24 }}>
        {RISKS.map(({ label, value, icon, desc }) => (
          <div key={label} style={{ background: "#1e293b", border: "1px solid #334155", borderRadius: 8, padding: "24px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <div style={{ fontSize: 11, color: "#94a3b8", letterSpacing: 1.5, marginBottom: 12, fontWeight: 600 }}>{label.toUpperCase()}</div>
              <div style={{ fontSize: 46, fontWeight: 500, color: "#f8fafc", lineHeight: 1, fontFamily: "'IBM Plex Mono', monospace" }}>{value}</div>
              <div style={{ fontSize: 12, color: "#64748b", marginTop: 8 }}>{desc}</div>
            </div>
            <div style={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <CircularRisk value={value} />
              <div style={{ position: "absolute" }}>{icon}</div>
            </div>
          </div>
        ))}
      </div>

      {/* MAIN GRID */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 360px", gap: 16, marginBottom: 24 }}>
        {/* KEY DEVELOPMENTS */}
        <div style={{ background: "#1e293b", border: "1px solid #334155", borderRadius: 8, padding: 24 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{ width: 4, height: 16, background: "#f8fafc", borderRadius: 2 }} />
              <span style={{ fontSize: 12, fontWeight: 600, letterSpacing: 1.5, color: "#f8fafc" }}>KEY DEVELOPMENTS</span>
            </div>
            <span style={{ fontSize: 11, color: "#94a3b8", fontWeight: 500, fontFamily: "'IBM Plex Mono', monospace" }}>
              {summary?.stats?.data_sources ?? 0} SOURCES
            </span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {isLoading && <EmptyNote>Loading…</EmptyNote>}
            {!isLoading && developments.length === 0 && (
              <EmptyNote>No developments yet. The first news pull takes 1–2 minutes. Use REFRESH NOW.</EmptyNote>
            )}
            {developments.map((dev, i) => (
              <div key={i} className="erow" style={{ display: "flex", gap: 16, padding: "16px", background: "#0f172a", border: "1px solid #334155", borderRadius: 6, transition: "background 0.2s" }}>
                <div style={{ color: "#94a3b8", fontWeight: 600, fontSize: 12, fontFamily: "'IBM Plex Mono', monospace", paddingTop: 2 }}>
                  {String(i + 1).padStart(2, "0")}
                </div>
                <p style={{ margin: 0, fontSize: 13, lineHeight: 1.6, color: "#cbd5e1" }}>{dev}</p>
              </div>
            ))}
          </div>
        </div>

        {/* ACTIVE EVENTS */}
        <div style={{ background: "#1e293b", border: "1px solid #334155", borderRadius: 8, padding: 24 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
            <AlertCircle size={16} color="#94a3b8" strokeWidth={2} />
            <span style={{ fontSize: 12, fontWeight: 600, letterSpacing: 1.5, color: "#f8fafc" }}>ACTIVE EVENTS</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {!isLoading && latest.length === 0 && <EmptyNote>No events in the last 24h.</EmptyNote>}
            {latest.slice(0, 6).map((ev) => {
              const s = SEV[ev.severity] ?? SEV.Medium;
              return (
                <div key={ev.id} className="erow" style={{ padding: "14px", background: s.bg, border: `1px solid ${s.border}`, borderRadius: 6, transition: "all 0.2s" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                    <span style={{ fontSize: 10, fontWeight: 700, color: s.text, letterSpacing: 0.5 }}>{ev.severity.toUpperCase()}</span>
                    <span style={{ fontSize: 11, color: "#94a3b8", fontFamily: "'IBM Plex Mono', monospace" }}>{ev.time}</span>
                  </div>
                  <div style={{ fontSize: 13, fontWeight: 500, color: "#f8fafc", marginBottom: 6 }}>{ev.type}</div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ fontSize: 11, color: "#94a3b8", display: "flex", alignItems: "center", gap: 4 }}>
                      <MapPin size={12} /> {regionLabel(ev)}
                    </span>
                    <span style={{ fontSize: 11, color: "#64748b", fontFamily: "'IBM Plex Mono', monospace" }}>CONF: {ev.confidence}%</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* REGION HOTSPOTS */}
      <div style={{ marginBottom: 24 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
          <div style={{ width: 4, height: 16, background: "#475569", borderRadius: 2 }} />
          <span style={{ fontSize: 12, fontWeight: 600, letterSpacing: 1.5, color: "#f8fafc" }}>REGION HOTSPOTS</span>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 16 }}>
          {hotspots.map((r) => (
            <div key={r.code} className="rcard" style={{ background: "#1e293b", border: "1px solid #334155", borderRadius: 8, padding: "20px", transition: "all 0.2s" }}>
              <div style={{ marginBottom: 12 }}><MapPin size={20} color="#64748b" strokeWidth={1.5} /></div>
              <div style={{ fontSize: 13, color: "#cbd5e1", marginBottom: 12, fontWeight: 500 }}>{r.name}</div>
              <div style={{ fontSize: 32, fontWeight: 500, color: "#f8fafc", fontFamily: "'IBM Plex Mono', monospace", marginBottom: 12 }}>{r.risk}</div>
              <div style={{ height: 2, background: "#334155", borderRadius: 2, marginBottom: 12 }}>
                <div style={{ height: 2, width: `${r.risk}%`, background: "#f8fafc", borderRadius: 2 }} />
              </div>
              <div style={{ fontSize: 11, color: "#64748b" }}>{r.events} events (72h)</div>
            </div>
          ))}
        </div>
      </div>

      {/* TICKER TAPE */}
      <div style={{ background: "#1e293b", border: "1px solid #334155", borderRadius: 6, overflow: "hidden", display: "flex", alignItems: "center" }}>
        <div style={{ background: "#f8fafc", color: "#0f172a", padding: "10px 16px", fontSize: 11, fontWeight: 700, letterSpacing: 1.5, flexShrink: 0 }}>
          RAW FEED
        </div>
        <div style={{ overflow: "hidden", flex: 1 }}>
          <div style={{ display: "flex", gap: 80, animation: "ticker 40s linear infinite", whiteSpace: "nowrap", padding: "10px 0" }}>
            {[...ticker, ...ticker].map((t, i) => (
              <span key={i} style={{ fontSize: 12, color: "#cbd5e1", fontFamily: "'IBM Plex Mono', monospace", flexShrink: 0 }}>
                <span style={{ color: "#475569", marginRight: 8 }}>/</span>{t}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
