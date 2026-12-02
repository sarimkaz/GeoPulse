import { RefreshCw } from "lucide-react";
import { useIngestStatus, useStartRefresh } from "../hooks/useApi";

export default function RefreshButton({ compact = false }) {
  const { data: status } = useIngestStatus();
  const start = useStartRefresh();
  const running = !!status?.running || start.isPending;

  return (
    <>
      <style>{`@keyframes gp-spin { to { transform: rotate(360deg); } }`}</style>
      <button
        onClick={() => !running && start.mutate()}
        disabled={running}
        title="Pull the latest news now (also runs automatically)"
        style={{
          display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
          width: compact ? "100%" : undefined,
          padding: compact ? "8px 12px" : "8px 16px",
          borderRadius: 8, border: "1px solid #334155", background: "#1e293b",
          color: running ? "#60a5fa" : "#94a3b8", fontSize: compact ? 11 : 12,
          cursor: running ? "default" : "pointer", fontFamily: "inherit",
          fontWeight: 600, letterSpacing: 1,
        }}
      >
        <RefreshCw size={compact ? 13 : 14} style={{ animation: running ? "gp-spin 1s linear infinite" : "none" }} />
        {running ? "UPDATING…" : start.isError ? "RETRY REFRESH" : "REFRESH NOW"}
      </button>
    </>
  );
}
