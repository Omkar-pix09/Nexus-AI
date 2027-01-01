import React, { Suspense, lazy } from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import Shell from "./components/Shell";
import Home from "./pages/Home";
import MySkills from "./pages/MySkills";
import SimulationLab from "./pages/SimulationLab";
import EvidenceExplorer from "./pages/EvidenceExplorer";
import ResearchRoom from "./pages/ResearchRoom";
import { LoadingState } from "./components/atlas";
import "./index.css";

const KnowledgeGraph = lazy(() => import("./pages/KnowledgeGraph"));

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        <Route element={<Shell />}>
          <Route index element={<Home />} />
          <Route path="skills" element={<MySkills />} />
          <Route
            path="graph"
            element={
              <Suspense fallback={<LoadingState label="Loading Skill Atlas…" />}>
                <KnowledgeGraph />
              </Suspense>
            }
          />
          <Route path="simulate" element={<SimulationLab />} />
          <Route path="evidence" element={<EvidenceExplorer />} />
          <Route path="research" element={<ResearchRoom />} />
        </Route>
      </Routes>
    </BrowserRouter>
  </React.StrictMode>,
);
