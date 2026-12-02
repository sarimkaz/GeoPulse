import { NavLink } from "react-router-dom";
import { Globe, Activity, Map, GitMerge, ShieldCheck, Terminal, FileText, Hexagon } from "lucide-react";
import { useSummary, useIngestStatus } from "../hooks/useApi";
import RefreshButton from "./RefreshButton";

const THREAT_STYLE = {
  CRITICAL: { bg: "rgba(153, 27, 27, 0.2)", border: "#991b1b", text: "#fca5a5", dot: "#ef4444" },
  HIGH: { bg: "rgba(153, 27, 27, 0.15)", border: "#7f1d1d", text: "#fca5a5", dot: "#ef4444" },
  ELEVATED: { bg: "rgba(180, 83, 9, 0.15)", border: "#92400e", text: "#fcd34d", dot: "#f59e0b" },
  MODERATE: { bg: "rgba(13, 148, 136, 0.12)", border: "#115e59", text: "#5eead4", dot: "#14b8a6" },
};

export default function Sidebar() {
  const { data: summary, isError } = useSummary();
  const { data: status } = useIngestStatus();

  const level = summary?.threat_level;
  const ts = THREAT_STYLE[level] ?? THREAT_STYLE.MODERATE;
  const events24 = summary?.stats?.events_24h;

  const NAV = [
    { to: "/", icon: Globe, label: "Intelligence", sub: "Global Feed" },
    { to: "/events", icon: Activity, label: "Event Detection", sub: events24 != null ? `${events24} in last 24h` : "Live events" },
    { to: "/map", icon: Map, label: "Risk Map", sub: "Live layers" },
    { to: "/narrative", icon: GitMerge, label: "Narrative Intel", sub: "Bias tracking" },
    { to: "/reality-bot", icon: ShieldCheck, label: "Reality Bot", sub: "Fact-check AI" },
    { to: "/copilot", icon: Terminal, label: "Copilot", sub: "Ask anything" },
    { to: "/reports", icon: FileText, label: "Reports", sub: "Export briefs" },
  ];

  const lastSync = status?.last_finished
    ? new Date(status.last_finished).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    : "—";

  return (
    <div style={{
      width: 250, flexShrink: 0, background: "#0f172a", borderRight: "1px solid #334155",
      display: "flex", flexDirection: "column", fontFamily: "'Inter', system-ui, sans-serif",
    }}>
      <style>{`
        @keyframes pulseIndicator { 0%,100% { opacity: 1; } 50% { opacity: 0.5; } }
        .nav-link-item { transition: all 0.15s ease-in-out; }
        .nav-link-item:hover { background: #1e293b !important; }
      `}</style>

      {/* BRANDING LOGO */}
      <div style={{ padding: "24px 20px 20px", borderBottom: "1px solid #334155" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{
            width: 36, height: 36, background: "#1e293b", border: "1px solid #334155",
            borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
          }}>
            <Hexagon size={20} color="#60a5fa" strokeWidth={1.5} />
          </div>
          <div>
            <div style={{ fontSize: 15, fontWeight: 700, letterSpacing: 0.5, color: "#f8fafc" }}>GeoPulse</div>
            <div style={{ fontSize: 10, color: "#94a3b8", letterSpacing: 1.5, marginTop: 2, fontWeight: 500 }}>FOUNDRY v1.0</div>
          </div>
        </div>

        {/* THREAT BADGE (live) */}
        <div style={{
          marginTop: 16, padding: "8px 12px", background: ts.bg, border: `1px solid ${ts.border}`,
          borderRadius: 6, display: "flex", alignItems: "center", gap: 10,
        }}>
          <div style={{ width: 6, height: 6, borderRadius: "50%", background: ts.dot, animation: "pulseIndicator 2s ease infinite" }} />
          <span style={{ fontSize: 10, color: ts.text, letterSpacing: 1, fontWeight: 600 }}>
            THREAT LEVEL: {level ?? "—"}
          </span>
        </div>
      </div>

      {/* NAVIGATION MODULES */}
      <nav style={{ flex: 1, padding: "16px 12px", overflowY: "auto" }}>
        <div style={{ fontSize: 10, color: "#64748b", letterSpacing: 1.5, padding: "0 12px 10px", fontWeight: 600 }}>
          CORE MODULES
        </div>

        {NAV.map(({ to, icon: Icon, label, sub }) => (
          <NavLink key={to} to={to} style={{ textDecoration: "none" }}>
            {({ isActive }) => (
              <div className="nav-link-item" style={{
                display: "flex", alignItems: "center", gap: 14, padding: "12px 14px", borderRadius: 8, marginBottom: 4,
                background: isActive ? "#1e293b" : "transparent",
                borderLeft: isActive ? "3px solid #3b82f6" : "3px solid transparent", cursor: "pointer",
              }}>
                <Icon size={18} strokeWidth={1.5} color={isActive ? "#60a5fa" : "#64748b"} style={{ transition: "color 0.2s" }} />
                <div>
                  <div style={{ fontSize: 13, fontWeight: isActive ? 600 : 500, color: isActive ? "#f8fafc" : "#cbd5e1" }}>{label}</div>
                  <div style={{ fontSize: 11, color: isActive ? "#94a3b8" : "#64748b", marginTop: 2 }}>{sub}</div>
                </div>
              </div>
            )}
          </NavLink>
        ))}
      </nav>

      {/* SYSTEM TELEMETRY (live) */}
      <div style={{ padding: "20px", borderTop: "1px solid #334155", background: "#0b1120" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
          <div style={{
            width: 8, height: 8, borderRadius: "50%", background: isError ? "#ef4444" : "#0d9488",
            boxShadow: `0 0 8px ${isError ? "rgba(239,68,68,0.4)" : "rgba(13, 148, 136, 0.4)"}`,
          }} />
          <span style={{ fontSize: 11, color: isError ? "#fca5a5" : "#2dd4bf", letterSpacing: 0.5, fontWeight: 600 }}>
            {isError ? "API OFFLINE" : "SYSTEM ACTIVE"}
          </span>
        </div>

        <div style={{ fontSize: 11, color: "#64748b", lineHeight: 1.8, fontFamily: "'IBM Plex Mono', monospace", marginBottom: 12 }}>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span>Last Sync:</span><span style={{ color: "#94a3b8" }}>{lastSync}</span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span>Data Sources:</span><span style={{ color: "#94a3b8" }}>{summary?.stats?.data_sources ?? "—"}</span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span>Live Events:</span><span style={{ color: "#94a3b8" }}>{events24 ?? "—"}</span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span>Auto-refresh:</span><span style={{ color: "#94a3b8" }}>{status ? `${status.interval_min} min` : "—"}</span>
          </div>
        </div>

        <RefreshButton compact />
      </div>
    </div>
  );
}
