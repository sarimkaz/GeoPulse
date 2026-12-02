import { MapContainer, TileLayer, Circle, Tooltip, LayerGroup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { useState } from "react";
import { useRiskMap } from "../hooks/useApi";

const LAYERS = ["Conflict", "Sanctions", "Trade", "Energy", "Cyber"];

// Muted, high-contrast tactical palette
const SEV_PALETTE = {
  Critical: { stroke: "#c84b4b", fill: "#992b2b", text: "#e06c6c" },
  High: { stroke: "#c47635", fill: "#924d18", text: "#d99254" },
  Moderate: { stroke: "#9e8c46", fill: "#6e6028", text: "#bfb06b" },
};

export default function RiskMap() {
  const [activeLayer, setActiveLayer] = useState("Conflict");
  const { data: layerData, isLoading, isError } = useRiskMap();
  const theaters = layerData?.[activeLayer] ?? [];

  return (
    <div
      style={{
        fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
        background: "#090d14",
        color: "#e2e8f0",
        padding: "24px",
        minHeight: "100vh",
      }}
    >
      {/* Top Telemetry Header */}
      <div
        style={{
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "space-between",
          paddingBottom: "16px",
          borderBottom: "1px solid #1e2633",
          marginBottom: "20px",
          flexWrap: "wrap",
          gap: "16px",
        }}
      >
        <div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              fontSize: "10px",
              fontFamily: "'IBM Plex Mono', monospace",
              color: "#64748b",
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              marginBottom: "6px",
            }}
          >
            <span
              style={{
                width: "6px",
                height: "6px",
                background: "#c84b4b",
                display: "inline-block",
              }}
            />
            GLOBAL THREAT MONITOR // VECTOR: {activeLayer.toUpperCase()} // MODEL-ESTIMATED INDEX
          </div>
          <h1
            style={{
              fontSize: "20px",
              fontWeight: 500,
              margin: 0,
              letterSpacing: "-0.02em",
              color: "#f1f5f9",
            }}
          >
            Regional Theater Risk Assessment
          </h1>
        </div>

        {/* Segmented Control Bar */}
        <div
          style={{
            display: "flex",
            background: "#0f141e",
            border: "1px solid #1e2633",
            borderRadius: "3px",
            padding: "2px",
          }}
        >
          {LAYERS.map((l) => {
            const isActive = activeLayer === l;
            return (
              <button
                key={l}
                onClick={() => setActiveLayer(l)}
                style={{
                  padding: "6px 14px",
                  borderRadius: "2px",
                  border: "none",
                  background: isActive ? "#1e293b" : "transparent",
                  color: isActive ? "#f8fafc" : "#64748b",
                  fontSize: "11px",
                  fontFamily: "'IBM Plex Mono', monospace",
                  letterSpacing: "0.06em",
                  textTransform: "uppercase",
                  cursor: "pointer",
                  fontWeight: isActive ? 600 : 400,
                  transition: "all 0.15s ease",
                }}
              >
                {l}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tactical Map Viewport */}
      <div
        style={{
          height: "460px",
          background: "#070a10",
          border: "1px solid #1e2633",
          borderRadius: "3px",
          overflow: "hidden",
          position: "relative",
          marginBottom: "20px",
        }}
      >
        <MapContainer
          center={[24, 46]}
          zoom={3}
          scrollWheelZoom={false}
          style={{ height: "100%", width: "100%", background: "#070a10", zIndex: 1 }}
        >
          <TileLayer
            url={`https://{s}.basemaps.cartocdn.com/dark_nolabels/{z}/{x}/{y}{r}.png?key=${import.meta.env.VITE_CARTO_KEY}`}
            attribution='© <a href="https://carto.com/">CARTO</a> © OpenStreetMap'
          />

          {theaters.map((h) => {
            const palette = SEV_PALETTE[h.severity];
            return (
              <LayerGroup key={h.code}>
                {/* Outer dashed perimeter ring */}
                <Circle
                  center={[h.lat, h.lng]}
                  radius={h.radius}
                  pathOptions={{
                    color: palette.stroke,
                    weight: 1,
                    opacity: 0.45,
                    dashArray: "4 6",
                    fillColor: palette.fill,
                    fillOpacity: 0.08,
                  }}
                />
                {/* Mid operational zone */}
                <Circle
                  center={[h.lat, h.lng]}
                  radius={h.radius * 0.42}
                  pathOptions={{
                    color: palette.stroke,
                    weight: 1,
                    opacity: 0.65,
                    fillColor: palette.fill,
                    fillOpacity: 0.18,
                  }}
                />
                {/* Sharp epicenter marker */}
                <Circle
                  center={[h.lat, h.lng]}
                  radius={h.radius * 0.07}
                  pathOptions={{
                    color: "#f8fafc",
                    weight: 1,
                    fillColor: palette.stroke,
                    fillOpacity: 0.95,
                  }}
                >
                  <Tooltip direction="top" opacity={1}>
                    <div
                      style={{
                        fontFamily: "'IBM Plex Mono', monospace",
                        padding: "6px 8px",
                        background: "#090d14",
                        border: "1px solid #2d3748",
                        borderLeft: `3px solid ${palette.stroke}`,
                        borderRadius: "2px",
                        color: "#e2e8f0",
                        minWidth: "160px",
                      }}
                    >
                      <div style={{ fontSize: "9px", color: "#64748b", marginBottom: "2px" }}>
                        SECTOR {h.code} // {h.severity.toUpperCase()}
                      </div>
                      <div style={{ fontSize: "12px", fontWeight: 600, color: "#f8fafc", marginBottom: "4px" }}>
                        {h.name}
                      </div>
                      <div style={{ fontSize: "11px", color: palette.text }}>
                        INDEX: {h.risk}/100 ({h.delta})
                      </div>
                    </div>
                  </Tooltip>
                </Circle>
              </LayerGroup>
            );
          })}
        </MapContainer>

        {(isLoading || isError) && (
          <div style={{ position: "absolute", top: 16, right: 16, zIndex: 1000, background: "rgba(9, 13, 20, 0.92)", border: "1px solid #1e2633", borderRadius: 2, padding: "8px 12px", fontSize: 11, fontFamily: "'IBM Plex Mono', monospace", color: isError ? "#e06c6c" : "#94a3b8" }}>
            {isError ? "API OFFLINE: showing no data" : "LOADING RISK LAYERS…"}
          </div>
        )}

        {/* Minimalist Legend Overlay */}
        <div
          style={{
            position: "absolute",
            bottom: "16px",
            left: "16px",
            background: "rgba(9, 13, 20, 0.92)",
            border: "1px solid #1e2633",
            borderRadius: "2px",
            padding: "10px 14px",
            zIndex: 1000,
          }}
        >
          <div
            style={{
              fontSize: "9px",
              fontFamily: "'IBM Plex Mono', monospace",
              color: "#64748b",
              letterSpacing: "0.12em",
              marginBottom: "8px",
            }}
          >
            THREAT CLASSIFICATION
          </div>
          <div style={{ display: "flex", gap: "16px" }}>
            {Object.entries(SEV_PALETTE).map(([level, palette]) => (
              <div key={level} style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                <span
                  style={{
                    width: "8px",
                    height: "8px",
                    border: `1px solid ${palette.stroke}`,
                    background: `${palette.fill}66`,
                    display: "inline-block",
                  }}
                />
                <span
                  style={{
                    fontSize: "10px",
                    fontFamily: "'IBM Plex Mono', monospace",
                    color: "#94a3b8",
                    textTransform: "uppercase",
                  }}
                >
                  {level}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tactical Telemetry Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "12px" }}>
        {theaters.slice(0, 4).map((h) => {
          const palette = SEV_PALETTE[h.severity];
          return (
            <div
              key={h.code}
              style={{
                background: "#0f141e",
                border: "1px solid #1e2633",
                borderTop: `2px solid ${palette.stroke}`,
                borderRadius: "2px",
                padding: "16px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: "10px",
                  fontFamily: "'IBM Plex Mono', monospace",
                  fontSize: "10px",
                }}
              >
                <span style={{ color: "#64748b" }}>{h.code}</span>
                <span style={{ color: palette.text, letterSpacing: "0.08em", textTransform: "uppercase" }}>
                  [{h.severity}]
                </span>
              </div>

              <div style={{ fontSize: "13px", color: "#cbd5e1", fontWeight: 500, marginBottom: "14px" }}>
                {h.name}
              </div>

              <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", marginBottom: "10px" }}>
                <div
                  style={{
                    fontSize: "28px",
                    fontWeight: 500,
                    color: "#f8fafc",
                    fontFamily: "'IBM Plex Mono', monospace",
                    letterSpacing: "-0.03em",
                  }}
                >
                  {h.risk}
                  <span style={{ fontSize: "12px", color: "#475569", marginLeft: "2px" }}>/100</span>
                </div>
                <span
                  style={{
                    fontSize: "11px",
                    fontFamily: "'IBM Plex Mono', monospace",
                    color: h.delta.startsWith("+") ? palette.text : "#64748b",
                  }}
                >
                  {h.delta} 24H
                </span>
              </div>

              {/* Segmented Linear Gauge */}
              <div style={{ height: "2px", background: "#1e2633", width: "100%" }}>
                <div
                  style={{
                    height: "2px",
                    width: `${h.risk}%`,
                    background: palette.stroke,
                    transition: "width 0.3s ease",
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}