import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./styles/index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <main className="min-h-screen flex items-center justify-center p-6">
      <p className="text-sm text-[#65716D]">Eventra initializing...</p>
    </main>
  </StrictMode>,
);
