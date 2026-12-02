import { BrowserRouter, Routes, Route } from "react-router-dom";
import Sidebar from "./components/Sidebar";
import Dashboard from "./pages/Dashboard";
import RiskMap from "./pages/RiskMap";
import Events from "./pages/Events";
import NarrativeAnalysis from "./pages/NarrativeAnalysis";
import RealityBot from "./pages/RealityBot";
import Copilot from "./pages/Copilot";
import Reports from "./pages/Reports";
import { useLiveSync } from "./hooks/useApi";

export default function App() {
  // Watches the backend's news-pull status; when a pull finishes (scheduled or manual),
  // every page's data is refetched automatically.
  useLiveSync();

  return (
    <BrowserRouter>
      <div className="flex h-screen bg-pulse-bg text-zinc-100 overflow-hidden">
        <Sidebar />
        <main className="flex-1 overflow-y-auto p-6">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/events" element={<Events />} />
            <Route path="/map" element={<RiskMap />} />
            <Route path="/narrative" element={<NarrativeAnalysis />} />
            <Route path="/reality-bot" element={<RealityBot />} />
            <Route path="/copilot" element={<Copilot />} />
            <Route path="/reports" element={<Reports />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
