import { useEffect, useRef } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../api/client";

const get = (url, params) => api.get(url, { params }).then((r) => r.data);

export function errorText(err) {
  const d = err?.response?.data?.detail;
  if (typeof d === "string") return d;
  if (Array.isArray(d)) return d.map((x) => x.msg).join("; ");
  if (err?.code === "ECONNABORTED") return "The request timed out. Try again.";
  if (err?.code === "ERR_NETWORK") return "Can't reach the API. Is the backend running on port 8000?";
  return err?.message ?? "Something went wrong";
}

/* ---------- events & dashboard ---------- */
export const useEvents = (params = {}) =>
  useQuery({ queryKey: ["events", params], queryFn: () => get("/events", params) });

export const useEventStats = () =>
  useQuery({ queryKey: ["event-stats"], queryFn: () => get("/events/stats") });

export const useSummary = () =>
  useQuery({ queryKey: ["summary"], queryFn: () => get("/intelligence/summary") });

export const useRiskMap = () =>
  useQuery({ queryKey: ["risk-map"], queryFn: () => get("/intelligence/risk-map") });

/* ---------- narrative ---------- */
export const useNarratives = () =>
  useQuery({ queryKey: ["narratives"], queryFn: () => get("/narrative") });

export const useAnalyzeNarrative = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (eventId) => api.post(`/narrative/${eventId}`).then((r) => r.data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["narratives"] }),
  });
};

/* ---------- reality bot ---------- */
export const useClaimHistory = () =>
  useQuery({ queryKey: ["claims"], queryFn: () => get("/reality-bot/history") });

export const useVerifyClaim = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (claim) => api.post("/reality-bot/verify", { claim }).then((r) => r.data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["claims"] }),
  });
};

/* ---------- reports ---------- */
export const useReports = () =>
  useQuery({ queryKey: ["reports"], queryFn: () => get("/reports", { limit: 20 }) });

export const useGenerateReport = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (type) => api.post("/reports/generate", { type }).then((r) => r.data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["reports"] }),
  });
};

export async function downloadReportPdf(report) {
  const res = await api.get(`/reports/${report.id}/pdf`, { responseType: "blob" });
  const url = URL.createObjectURL(res.data);
  const a = document.createElement("a");
  a.href = url;
  a.download = `geopulse-${report.type}-${report.id}.pdf`;
  a.click();
  URL.revokeObjectURL(url);
}

/* ---------- news pull status + refresh ---------- */
export const useIngestStatus = () =>
  useQuery({
    queryKey: ["ingest-status"],
    queryFn: () => get("/events/ingest-status"),
    // poll fast while a pull is running, slowly otherwise
    refetchInterval: (query) => (query.state.data?.running ? 3000 : 30000),
  });

export const useStartRefresh = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => api.post("/events/refresh").then((r) => r.data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["ingest-status"] }),
  });
};

// Mount once (App.jsx). When the backend finishes a pull -- the 15-min scheduled one
// or a manual one -- refetch everything except the status query itself.
export function useLiveSync() {
  const qc = useQueryClient();
  const { data } = useIngestStatus();
  const seen = useRef(undefined);

  useEffect(() => {
    if (!data) return;
    if (seen.current === undefined) {
      seen.current = data.last_finished;
      return;
    }
    if (data.last_finished !== seen.current) {
      seen.current = data.last_finished;
      qc.invalidateQueries({ predicate: (q) => q.queryKey[0] !== "ingest-status" });
    }
  }, [data, qc]);
}
