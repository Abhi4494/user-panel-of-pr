import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
// Tailwind + the shared library tokens. This entry owns the whole page, so loading the library's global rules is safe;
// the old panel's entry (main.tsx) never imports them.
import "@/features/price-intelligence/index.css";
import { App } from "@/features/price-intelligence/App";

/** Entry of the re-branded Price Intelligence UI (price-intelligence.html), served under /dashboard/price-intelligence. */
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
);
