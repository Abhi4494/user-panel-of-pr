import React from "react";
import { createRoot } from "react-dom/client";
// Self-hosted Inter for the preview (consumers self-host their own per brand kit).
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import { Showcase } from "./Showcase";

createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <Showcase />
  </React.StrictMode>
);
