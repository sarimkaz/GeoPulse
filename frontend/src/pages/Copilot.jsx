import { useState, useRef, useEffect } from "react";
import { Terminal, Send, Sparkles, User, ShieldCheck } from "lucide-react";
import { api } from "../api/client";

const SUGGESTIONS = [
  "Summarize all Gulf developments in the last 72 hours",
  "What risks should manufacturers watch?",
  "Generate a 1-page CEO brief on current situation",
  "How exposed is the pharmaceutical supply chain?",
];

export default function Copilot() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const endRef = useRef(null);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, sending]);

  const send = async () => {
    const q = input.trim();
    if (!q || sending) return;
    const next = [...messages, { role: "user", text: q, time: "just now" }];
    setMessages(next);
    setInput("");
    setSending(true);
    try {
      const { data } = await api.post("/copilot/chat", {
        messages: next.map(({ role, text }) => ({ role, text })),
      });
      setMessages([...next, { role: "assistant", text: data.text, time: data.time }]);
    } catch {
      setMessages([...next, { role: "assistant", text: "Couldn't reach the intelligence backend. Check that the API is running.", time: "error" }]);
    } finally {
      setSending(false);
    }
  };

  // The UI renders model output as HTML for bold/bullets, so escape it first.
  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

  return (
    <div style={{ fontFamily: "'Inter', system-ui, sans-serif", color: "#f8fafc", display: "flex", flexDirection: "column", height: "calc(100vh - 48px)", padding: "0 24px 24px" }}>
      {/* HEADER */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "20px 0", borderBottom: "1px solid #334155", marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 600, margin: 0, letterSpacing: "-0.5px" }}>Strategic AI Copilot</h1>
          <p style={{ fontSize: 11, color: "#94a3b8", margin: "6px 0 0", letterSpacing: 1.5, fontFamily: "'IBM Plex Mono', monospace" }}>
            AI-POWERED · GROUNDED IN LIVE TRACKED EVENTS · BUSINESS IMPACT ANALYSIS
          </p>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 16px", background: "rgba(16, 185, 129, 0.1)", border: "1px solid rgba(16, 185, 129, 0.3)", borderRadius: 8 }}>
          <ShieldCheck size={16} color="#10b981" />
          <span style={{ fontSize: 11, color: "#10b981", letterSpacing: 1, fontWeight: 600 }}>SECURE SESSION</span>
        </div>
      </div>

      {/* MESSAGES */}
      <div style={{ flex: 1, overflowY: "auto", display: "flex", flexDirection: "column", gap: 24, marginBottom: 20, paddingRight: 8 }}>
        {messages.map((msg, i) => (
          <div key={i} style={{ display: "flex", justifyContent: msg.role === "user" ? "flex-end" : "flex-start", gap: 16 }}>
            {msg.role === "assistant" && (
              <div style={{ width: 36, height: 36, borderRadius: 8, background: "#1e293b", border: "1px solid #3b82f6", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <Sparkles size={18} color="#60a5fa" />
              </div>
            )}
            <div style={{
              maxWidth: "80%", padding: "20px 24px",
              background: msg.role === "user" ? "#1e293b" : "#0f172a",
              border: `1px solid ${msg.role === "user" ? "#3b82f6" : "#334155"}`,
              borderRadius: msg.role === "user" ? "12px 12px 4px 12px" : "12px 12px 12px 4px",
            }}>
              <div style={{ fontSize: 14, color: "#cbd5e1", lineHeight: 1.7, whiteSpace: "pre-line" }}
                dangerouslySetInnerHTML={{
                  __html: esc(msg.text)
                    .replace(/\*\*(.+?)\*\*/g, "<strong style='color:#f8fafc'>$1</strong>")
                    .replace(/•/g, "<span style='color:#3b82f6'>◆</span>")
                    .replace(/🔴/g, "<span style='color:#ef4444; font-size:10px'>■</span>")
                    .replace(/🟠/g, "<span style='color:#f97316; font-size:10px'>■</span>")
                    .replace(/🟡/g, "<span style='color:#f59e0b; font-size:10px'>■</span>")
                    .replace(/🟢/g, "<span style='color:#10b981; font-size:10px'>■</span>")
                }} />
              <div style={{ fontSize: 11, color: "#64748b", marginTop: 12, textAlign: msg.role === "user" ? "right" : "left", fontFamily: "'IBM Plex Mono', monospace" }}>
                {msg.time}
              </div>
            </div>
            {msg.role === "user" && (
              <div style={{ width: 36, height: 36, borderRadius: 8, background: "#1e293b", border: "1px solid #334155", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <User size={18} color="#94a3b8" />
              </div>
            )}
          </div>
        ))}
        {messages.length === 0 && (
          <div style={{ color: "#64748b", fontSize: 13 }}>Ask about the live events GeoPulse is tracking…</div>
        )}
        {sending && (
          <div style={{ color: "#64748b", fontSize: 13, fontFamily: "'IBM Plex Mono', monospace" }}>Analyzing…</div>
        )}
        <div ref={endRef} />
      </div>

      {/* SUGGESTIONS */}
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 16 }}>
        {SUGGESTIONS.map((s, i) => (
          <button key={i} onClick={() => setInput(s)} style={{
            padding: "8px 16px", background: "#0f172a", border: "1px solid #334155",
            borderRadius: 6, color: "#94a3b8", fontSize: 12, cursor: "pointer", fontFamily: "inherit", transition: "all 0.2s"
          }}>{s}</button>
        ))}
      </div>

      {/* INPUT */}
      <div style={{ display: "flex", gap: 16, background: "#1e293b", border: "1px solid #3b82f6", borderRadius: 12, padding: "16px 20px", boxShadow: "0 4px 20px rgba(0,0,0,0.2)" }}>
        <Terminal size={20} color="#64748b" style={{ marginTop: 2 }} />
        <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === "Enter" && send()}
          placeholder="Ask about geopolitical events, supply chain risks, and business impact..."
          style={{ flex: 1, background: "transparent", border: "none", color: "#f8fafc", fontSize: 14, fontFamily: "inherit", outline: "none" }} />
        <button onClick={send} disabled={sending} style={{ padding: "8px 24px", background: "#3b82f6", opacity: sending ? 0.6 : 1, border: "none", borderRadius: 8, color: "#fff", fontSize: 13, fontFamily: "inherit", cursor: "pointer", letterSpacing: 1, fontWeight: 600, display: "flex", alignItems: "center", gap: 8 }}>
          SEND <Send size={16} />
        </button>
      </div>
    </div>
  );
}